// Tests du catalogue de ressources (lib/ressources.js) et du lecteur GLB (lib/glb.js).
// Lancer avec : npm run test:lib

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as r from "../../lib/ressources.js";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const existe = (chemin) => existsSync(join(racine, chemin));

test("chaque lettre de la carte a un modèle", () => {
  for (const lettre of ["G", "F", "A", "M", "B", "|", "D", "N", "X", "Q", "O", "Z", "K"]) {
    assert.ok(r.MODELES_CASES[lettre], `pas de modèle pour ${lettre}`);
  }
});

test("chaque modèle du catalogue existe en GLB", () => {
  const noms = new Set(Object.values(r.MODELES_CASES));
  for (const nom of noms) {
    assert.ok(existe(join(r.DOSSIERS.blocs, `${nom}.glb`)), `fichier manquant : ${nom}.glb`);
  }
  assert.ok(existe(r.PERSONNAGE), `personnage manquant : ${r.PERSONNAGE}`);
});

test("les petits modèles font partie des modèles connus", () => {
  const noms = new Set(Object.values(r.MODELES_CASES));
  for (const nom of r.PETITS_MODELES) assert.ok(noms.has(nom), `petit modèle inconnu : ${nom}`);
});

test("chaque teinte correspond à une case connue", () => {
  for (const lettre of Object.keys(r.TEINTES_CASES)) {
    assert.ok(r.MODELES_CASES[lettre], `teinte sans modèle : ${lettre}`);
  }
});

test("les textures référencées par les GLB existent", () => {
  for (const dossier of [r.DOSSIERS.blocs, dirname(r.PERSONNAGE) + "/"]) {
    assert.ok(existe(join(dossier, "Textures", "colormap.png")) || existe(join(dossier, "Textures", "texture-a.png")), `texture absente dans ${dossier}`);
  }
});

test("chaque ressource a une licence et un fichier de licence", () => {
  for (const l of r.LICENCES) {
    assert.ok(l.licence, `licence absente pour ${l.ressource}`);
    assert.ok(existe(l.fichier), `fichier de licence manquant : ${l.fichier}`);
  }
});

test("le lecteur GLB lit un modèle Kenney", async () => {
  const { lireGlb } = await import("../../lib/glb.js");
  const octets = readFileSync(join(racine, r.DOSSIERS.blocs, "block-grass.glb"));
  const tampon = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength);
  const { json } = lireGlb(tampon);
  assert.equal(json.asset.version, "2.0");
  assert.ok(json.meshes.length >= 1);
});

test("projection boîte : UV dans [0, 1] et axe correct par face", async () => {
  const { projectionBoite } = await import("../../lib/glb.js");
  // Face du dessus (normale +Y) d'un cube de 2 unités centré à l'origine, puis face avant (+Z).
  const positions = new Float32Array([
    -1, 1, -1,  1, 1, -1,  1, 1, 1,  -1, 1, 1,   // dessus
    -1, -1, 1,  1, -1, 1,                        // avant (deux sommets)
  ]);
  const normales = new Float32Array([
    0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
    0, 0, 1,  0, 0, 1,
  ]);
  const uv = projectionBoite(positions, normales);
  for (const v of uv) assert.ok(v >= 0 && v <= 1, `uv hors [0,1] : ${v}`);
  // Dessus (sommets 0 à 3) : u suit x, v suit z.
  assert.deepEqual([uv[0], uv[1]], [0, 0]);  // (-1,1,-1)
  assert.deepEqual([uv[2], uv[3]], [1, 0]);  // (1,1,-1)
  assert.deepEqual([uv[4], uv[5]], [1, 1]);  // (1,1,1)
  assert.deepEqual([uv[6], uv[7]], [0, 1]);  // (-1,1,1)
  // Avant (sommets 4 et 5, normale +Z) : u suit x, v suit y.
  assert.deepEqual([uv[8], uv[9]], [0, 0]);  // (-1,-1,1)
  assert.deepEqual([uv[10], uv[11]], [1, 0]); // (1,-1,1)
});
