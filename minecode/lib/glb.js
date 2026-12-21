/**
 * Lecteur GLB minimal pour Mine Code (sans GLTFLoader).
 *
 * Gère ce dont ont besoin les modèles Kenney : hiérarchie de nœuds (matrice ou TRS),
 * maillages triangulés, normales, UV, textures externes ou embarquées, matériaux
 * PBR simples et KHR_materials_unlit. Les skins et animations ne sont pas gérés ici.
 */
import * as THREE from "../vendor/three/three.module.min.js";

const MAGIC_GLTF = 0x46546c67;
const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;

const NB_COMPOSANTES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

/** Découpe un fichier GLB en son JSON et son tampon binaire. */
export function lireGlb(tampon) {
  const vue = new DataView(tampon);
  if (vue.getUint32(0, true) !== MAGIC_GLTF) throw new Error("Fichier GLB invalide.");
  const longueur = vue.getUint32(8, true);
  let decalage = 12;
  let json = null;
  let bin = null;
  while (decalage < longueur) {
    const taille = vue.getUint32(decalage, true);
    const type = vue.getUint32(decalage + 4, true);
    const donnees = tampon.slice(decalage + 8, decalage + 8 + taille);
    if (type === CHUNK_JSON) json = JSON.parse(new TextDecoder().decode(donnees));
    else if (type === CHUNK_BIN) bin = donnees;
    decalage += 8 + taille;
  }
  if (!json) throw new Error("GLB sans bloc JSON.");
  return { json, bin: bin ?? new ArrayBuffer(0) };
}

/** Lit un accesseur et renvoie un tableau typé (Float32Array, ou type d'origine pour les indices). */
function lireAccesseur(json, bin, index, pourIndices = false) {
  const acc = json.accessors[index];
  const vue = json.bufferViews[acc.bufferView];
  const n = NB_COMPOSANTES[acc.type];
  const lire = {
    5120: (o, d) => d.getInt8(o),
    5121: (o, d) => d.getUint8(o),
    5122: (o, d) => d.getInt16(o, true),
    5123: (o, d) => d.getUint16(o, true),
    5125: (o, d) => d.getUint32(o, true),
    5126: (o, d) => d.getFloat32(o, true),
  }[acc.componentType];
  const taille = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[acc.componentType];
  const pas = vue.byteStride ?? n * taille;
  const base = (vue.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const dv = new DataView(bin);

  if (pourIndices) {
    const TypeIndex = acc.componentType === 5125 ? Uint32Array : Uint16Array;
    const sortie = new TypeIndex(acc.count);
    for (let i = 0; i < acc.count; i++) sortie[i] = lire(base + i * pas, dv);
    return sortie;
  }
  const sortie = new Float32Array(acc.count * n);
  let echelle = 1;
  if (acc.normalized) echelle = { 5120: 1 / 127, 5121: 1 / 255, 5122: 1 / 32767, 5123: 1 / 65535 }[acc.componentType] ?? 1;
  for (let i = 0; i < acc.count; i++) {
    for (let c = 0; c < n; c++) {
      sortie[i * n + c] = lire(base + i * pas + c * taille, dv) * echelle;
    }
  }
  return sortie;
}

/**
 * Coordonnées de texture par projection « boîte » : pour chaque sommet, l'axe dominant de la
 * normale donne le plan de projection (X, Y ou Z). Les coordonnées sont ramenées dans [0, 1]
 * à partir de l'emprise du maillage. Convient aux formes à faces planes (caisses, coffres).
 * @param {Float32Array} positions  tableau xyz xyz...
 * @param {Float32Array} normales   tableau xyz xyz...
 * @returns {Float32Array} tableau uv uv...
 */
export function projectionBoite(positions, normales) {
  const n = positions.length / 3;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) {
      min[c] = Math.min(min[c], positions[i * 3 + c]);
      max[c] = Math.max(max[c], positions[i * 3 + c]);
    }
  }
  const etendue = max.map((v, c) => Math.max(v - min[c], 1e-6));
  const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const nx = Math.abs(normales[i * 3]);
    const ny = Math.abs(normales[i * 3 + 1]);
    const nz = Math.abs(normales[i * 3 + 2]);
    const x = (positions[i * 3] - min[0]) / etendue[0];
    const y = (positions[i * 3 + 1] - min[1]) / etendue[1];
    const z = (positions[i * 3 + 2] - min[2]) / etendue[2];
    let u;
    let v;
    if (nx >= ny && nx >= nz) { u = z; v = y; }   // faces +X / -X
    else if (ny >= nz) { u = x; v = z; }           // faces +Y / -Y (dessus, dessous)
    else { u = x; v = y; }                         // faces +Z / -Z
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  return uv;
}

/** Charge un GLB depuis une URL et renvoie un THREE.Group prêt à être ajouté à une scène. */
export async function chargerGlb(url) {
  const reponse = await fetch(url);
  if (!reponse.ok) throw new Error(`Modèle introuvable : ${url}`);
  const { json, bin } = lireGlb(await reponse.arrayBuffer());
  return construireModele(json, bin, new URL(url, location.href));
}

function construireModele(json, bin, urlBase) {
  const chargeurTexture = new THREE.TextureLoader();
  const textures = new Map();
  const materiaux = new Map();

  const texture = (indice) => {
    if (textures.has(indice)) return textures.get(indice);
    const t = json.textures[indice];
    const image = json.images[t.source];
    let src;
    if (image.uri) {
      src = image.uri.startsWith("data:") ? image.uri : new URL(image.uri, urlBase).href;
    } else {
      const vueImage = json.bufferViews[image.bufferView];
      const octets = bin.slice(vueImage.byteOffset ?? 0, (vueImage.byteOffset ?? 0) + vueImage.byteLength);
      src = URL.createObjectURL(new Blob([octets], { type: image.mimeType }));
    }
    const tex = chargeurTexture.load(src);
    tex.flipY = false; // convention glTF : origine des UV en haut à gauche
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.set(indice, tex);
    return tex;
  };

  const materiau = (indice) => {
    if (indice === undefined) return new THREE.MeshStandardMaterial({ color: 0xcccccc });
    if (materiaux.has(indice)) return materiaux.get(indice);
    const def = json.materials[indice];
    const pbr = def.pbrMetallicRoughness ?? {};
    const base = pbr.baseColorFactor ?? [1, 1, 1, 1];
    const params = {
      color: new THREE.Color(base[0], base[1], base[2]),
      opacity: base[3],
      transparent: base[3] < 1,
      side: def.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    };
    if (pbr.baseColorTexture) params.map = texture(pbr.baseColorTexture.index);
    const mat = def.extensions?.KHR_materials_unlit
      ? new THREE.MeshBasicMaterial(params)
      : new THREE.MeshStandardMaterial({
          ...params,
          roughness: pbr.roughnessFactor ?? 1,
          metalness: pbr.metallicFactor ?? 0,
        });
    materiaux.set(indice, mat);
    return mat;
  };

  const geometrie = (primitive) => {
    const geo = new THREE.BufferGeometry();
    const att = primitive.attributes;
    if (att.POSITION !== undefined) geo.setAttribute("position", new THREE.BufferAttribute(lireAccesseur(json, bin, att.POSITION), 3));
    if (att.NORMAL !== undefined) geo.setAttribute("normal", new THREE.BufferAttribute(lireAccesseur(json, bin, att.NORMAL), 3));
    if (att.TEXCOORD_0 !== undefined) {
      geo.setAttribute("uv", new THREE.BufferAttribute(lireAccesseur(json, bin, att.TEXCOORD_0), 2));
    } else if (att.NORMAL !== undefined) {
      // Pas d'UV dans le fichier (ex. accessoires générés) : projection « boîte » depuis les normales.
      geo.setAttribute("uv", new THREE.BufferAttribute(projectionBoite(geo.attributes.position.array, geo.attributes.normal.array), 2));
    }
    if (primitive.indices !== undefined) geo.setIndex(new THREE.BufferAttribute(lireAccesseur(json, bin, primitive.indices, true), 1));
    if (att.NORMAL === undefined) geo.computeVertexNormals();
    return geo;
  };

  const groupes = new Map(); // indice de nœud glTF -> THREE.Group (pour les animations)

  const construireNoeud = (indice) => {
    const noeud = json.nodes[indice];
    const groupe = new THREE.Group();
    groupe.name = noeud.name ?? "";
    groupes.set(indice, groupe);
    if (noeud.matrix) {
      groupe.matrix.fromArray(noeud.matrix);
      groupe.matrix.decompose(groupe.position, groupe.quaternion, groupe.scale);
    } else {
      if (noeud.translation) groupe.position.fromArray(noeud.translation);
      if (noeud.rotation) groupe.quaternion.fromArray(noeud.rotation);
      if (noeud.scale) groupe.scale.fromArray(noeud.scale);
    }
    if (noeud.mesh !== undefined) {
      for (const primitive of json.meshes[noeud.mesh].primitives) {
        if (primitive.mode !== undefined && primitive.mode !== 4) continue; // triangles seulement
        const maille = new THREE.Mesh(geometrie(primitive), materiau(primitive.material));
        maille.castShadow = true;
        maille.receiveShadow = true;
        groupe.add(maille);
      }
    }
    for (const enfant of noeud.children ?? []) groupe.add(construireNoeud(enfant));
    return groupe;
  };

  const racine = new THREE.Group();
  const scene = json.scenes?.[json.scene ?? 0];
  for (const indice of scene?.nodes ?? []) racine.add(construireNoeud(indice));
  racine.animations = (json.animations ?? []).map((a, i) => construireClip(a, i, json, bin, groupes));
  return racine;
}

/**
 * Construit un THREE.AnimationClip à partir d'une animation glTF.
 * Les pistes visent les groupes par leur uuid. Interpolation linéaire pour tous les canaux
 * (les interpolations STEP sont ramenées à linéaire).
 */
function construireClip(animation, indice, json, bin, groupes) {
  const pistes = [];
  for (const canal of animation.channels) {
    const cible = groupes.get(canal.target.node);
    if (!cible) continue;
    const echantillon = animation.samplers[canal.sampler];
    const temps = lireAccesseur(json, bin, echantillon.input);
    const valeurs = lireAccesseur(json, bin, echantillon.output);
    const chemin = canal.target.path;
    if (chemin === "rotation") {
      pistes.push(new THREE.QuaternionKeyframeTrack(`${cible.uuid}.quaternion`, temps, valeurs));
    } else if (chemin === "translation") {
      pistes.push(new THREE.VectorKeyframeTrack(`${cible.uuid}.position`, temps, valeurs));
    } else if (chemin === "scale") {
      pistes.push(new THREE.VectorKeyframeTrack(`${cible.uuid}.scale`, temps, valeurs));
    }
  }
  const duree = pistes.reduce((max, p) => Math.max(max, p.times[p.times.length - 1] ?? 0), 0);
  return new THREE.AnimationClip(animation.name || `animation-${indice}`, duree, pistes);
}
