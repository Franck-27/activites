/**
 * Rendu 3D de Mine Code avec Three.js (prototype de la branche three-version).
 *
 * Caméra orthographique : pas de perspective, donc la grille reste lisible.
 * Les modèles viennent du catalogue `ressources.js` et sont chargés avec `glb.js`.
 * Si le personnage ne charge pas, un personnage de substitution fait de formes simples
 * reste affiché.
 *
 * Interface volontairement proche de `Scene` (js/render.js) : chargerModeles(),
 * setNiveau(), setPose(), dessiner().
 */
import * as THREE from "../vendor/three/three.module.min.js";
import { chargerGlb } from "./glb.js";
import {
  DOSSIERS,
  ECHELLE_BLOC,
  MODELES_CASES,
  PERSONNAGE,
  PETITS_MODELES,
  TEINTES_CASES,
} from "./ressources.js";

export class Scene3D {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{colonnes?: number, lignes?: number}} [options]
   */
  constructor(canvas, { colonnes = 16, lignes = 10 } = {}) {
    this.canvas = canvas;
    this.colonnes = colonnes;
    this.lignes = lignes;
    this.gabarits = new Map();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2a3b46);
    this.renderer.toneMappingExposure = 1.15;

    // Vue orthographique, légèrement inclinée vers le bas pour donner du relief.
    const hauteurVue = lignes + 1.6;
    const aspect = canvas.width / canvas.height;
    this.camera = new THREE.OrthographicCamera(
      (-hauteurVue * aspect) / 2,
      (hauteurVue * aspect) / 2,
      hauteurVue / 2,
      -hauteurVue / 2,
      0.1,
      100
    );
    this.camera.position.set(colonnes / 2 - 0.5, lignes / 2 - 0.5 + 2.5, 22);
    this.camera.lookAt(colonnes / 2 - 0.5, lignes / 2 - 0.5, 0);

    this._eclairer();
    this.groupeNiveau = new THREE.Group();
    this.scene.add(this.groupeNiveau);
    this.pose = { x: 0, y: lignes - 1 };
    this.hero = this._creerHero();
    this.scene.add(this.hero);
  }

  _eclairer() {
    const ambiante = new THREE.HemisphereLight(0xcfe3ff, 0x5a4330, 1.6);
    this.scene.add(ambiante);

    const soleil = new THREE.DirectionalLight(0xffe2b0, 2.8);
    soleil.position.set(4, 8, 14);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(2048, 2048);
    const s = soleil.shadow.camera;
    s.left = -12;
    s.right = 12;
    s.top = 12;
    s.bottom = -12;
    s.near = 1;
    s.far = 40;
    this.scene.add(soleil);

    // Lampe du casque du héros : lumière chaude et courte portée, qui suit le héros.
    this.lampe = new THREE.PointLight(0xffc27a, 3, 6, 1.5);
    this.lampe.castShadow = false;
    this.scene.add(this.lampe);
  }

  /** Personnage de substitution (formes simples), utilisé si le modèle Kenney ne charge pas. */
  _creerHero() {
    const groupe = new THREE.Group();
    const tissu = new THREE.MeshStandardMaterial({ color: 0x2c5d8f, roughness: 0.9 });
    const peau = new THREE.MeshStandardMaterial({ color: 0xf2c6a0, roughness: 0.7 });
    const casque = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.4, metalness: 0.2 });
    const cheveux = new THREE.MeshStandardMaterial({ color: 0xa8432a, roughness: 0.8 });
    const botte = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.8 });

    const corps = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.3), tissu);
    corps.position.set(0, 0.45, 0);
    const tete = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), peau);
    tete.position.set(0, 1.0, 0);
    const chevelure = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), cheveux);
    chevelure.position.set(0, 1.05, -0.02);
    const casquette = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), casque);
    casquette.position.set(0, 1.12, 0);

    for (const x of [-0.1, 0.1]) {
      const jambe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.2), botte);
      jambe.position.set(x, 0.12, 0);
      jambe.castShadow = true;
      groupe.add(jambe);
    }
    for (const m of [corps, tete, chevelure, casquette]) {
      m.castShadow = true;
      groupe.add(m);
    }
    this.substitut = groupe;
    const enveloppe = new THREE.Group();
    enveloppe.add(groupe);
    return enveloppe;
  }

  /**
   * Charge les modèles 3D (blocs et personnage). À appeler avant setNiveau().
   * Si le personnage ne charge pas, le personnage de substitution reste affiché.
   */
  async chargerModeles({ dossierBlocs = DOSSIERS.blocs, heros = PERSONNAGE } = {}) {
    const noms = [...new Set(Object.values(MODELES_CASES))];
    const charges = await Promise.all(noms.map((nom) => chargerGlb(`${dossierBlocs}${nom}.glb`)));
    this.modeles = new Map(noms.map((nom, i) => [nom, charges[i]]));

    try {
      const modele = await chargerGlb(heros);
      this._installerHero(modele);
    } catch (erreur) {
      console.warn("Personnage 3D non chargé, substitut conservé :", erreur);
    }
  }

  /** Remplace le personnage de substitution par le modèle, mis à l'échelle et posé au sol. */
  _installerHero(modele) {
    const boite = new THREE.Box3().setFromObject(modele);
    const taille = boite.getSize(new THREE.Vector3());
    const hauteurCible = 0.95;
    const echelle = hauteurCible / Math.max(taille.y, 0.0001);
    const centre = boite.getCenter(new THREE.Vector3());
    modele.scale.setScalar(echelle);
    modele.position.set(-centre.x * echelle, -boite.min.y * echelle, -centre.z * echelle);
    modele.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.substitut.visible = false;
    this.hero.add(modele);
    this.heroModele = modele;

    // Animations du modèle : « idle » en boucle, « walk » joué à chaque déplacement.
    this.mixer = new THREE.AnimationMixer(modele);
    this.mixer.addEventListener("finished", () => this.jouer("idle"));
    this.jouer("idle");
  }

  /** Lance une animation du personnage par son nom (ex. « idle », « walk »). */
  jouer(nom, { unefois = false } = {}) {
    if (!this.mixer) return;
    const clip = this.heroModele.animations.find((c) => c.name === nom);
    if (!clip) return;
    const action = this.mixer.clipAction(clip);
    this.mixer.stopAllAction();
    action.reset();
    action.setLoop(unefois ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    action.clampWhenFinished = unefois;
    action.play();
  }

  /** Position monde d'une case (x, y) de la grille, la ligne 0 étant en haut. */
  _monde(x, y) {
    return { x, y: this.lignes - 1 - y };
  }

  /** Gabarit d'un bloc : modèle teinté si besoin, préparé une fois par lettre. */
  _gabarit(lettre) {
    if (this.gabarits.has(lettre)) return this.gabarits.get(lettre);
    const nom = MODELES_CASES[lettre] ?? "block-grass";
    const gabarit = this.modeles.get(nom).clone(true);
    if (TEINTES_CASES[lettre] !== undefined) {
      const teinte = new THREE.Color(TEINTES_CASES[lettre]);
      gabarit.traverse((o) => {
        if (o.isMesh) {
          o.material = o.material.clone();
          o.material.color.multiply(teinte);
        }
      });
    }
    const echelle = PETITS_MODELES.has(nom) ? 1 : ECHELLE_BLOC;
    gabarit.scale.setScalar(echelle);
    this.gabarits.set(lettre, gabarit);
    return gabarit;
  }

  /** Initialise le niveau à partir des lignes de la carte (« S » = départ, « . » = vide). */
  setNiveau({ map }) {
    this.groupeNiveau.clear();

    let depart = { x: 0, y: this.lignes - 1 };
    map.forEach((ligne, y) => {
      [...ligne].forEach((c, x) => {
        if (c === "S") {
          depart = { x, y };
          return;
        }
        if (c === "." || c === " ") return;
        const { x: mx, y: my } = this._monde(x, y);
        const bloc = this._gabarit(c).clone(true);
        bloc.position.set(mx, my - 0.5, 0);
        this.groupeNiveau.add(bloc);
      });
    });

    // Sol et mur de fond pour recevoir les ombres.
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(this.colonnes + 4, 6), new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 1 }));
    sol.position.set(this.colonnes / 2 - 0.5, -0.5 - 3, -0.6);
    sol.receiveShadow = true;
    this.groupeNiveau.add(sol);
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(this.colonnes + 4, this.lignes + 4), new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: 1 }));
    fond.position.set(this.colonnes / 2 - 0.5, this.lignes / 2 - 0.5, -0.9);
    fond.receiveShadow = true;
    this.groupeNiveau.add(fond);

    this.pose = null; // pas de marche au chargement du niveau
    this.setPose({ x: depart.x, y: depart.y });
  }

  setPose({ x, y }) {
    const avant = this.pose;
    this.pose = { x, y };
    const { x: mx, y: my } = this._monde(x, y);
    this.hero.position.set(mx, my - 0.5, 0.2);
    this.lampe.position.set(mx, my + 0.6, 1.2);
    if (avant && (avant.x !== x || avant.y !== y)) this.jouer("walk", { unefois: true });
  }

  /** Dessine la scène. Le paramètre `maintenant` est accepté pour rester compatible avec Scene. */
  dessiner(maintenant = performance.now()) {
    const t = maintenant / 1000;
    const dt = this._dernier === undefined ? 0 : Math.min(t - this._dernier, 0.1);
    this._dernier = t;
    this.lampe.intensity = 3 + 0.3 * Math.sin(t * 3);
    if (this.mixer) this.mixer.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
