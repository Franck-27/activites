/**
 * Rendu 3D de Mine Code avec Three.js (prototype de la branche three-version).
 *
 * Caméra orthographique : pas de perspective, donc la grille reste lisible.
 * Chaque case pleine devient un bloc éclairé et ombré. Le héros est pour l'instant
 * un personnage de substitution fait de formes simples, en attendant un modèle 3D.
 *
 * Interface volontairement proche de `Scene` (render.js) : setNiveau(), dessiner().
 */
import * as THREE from "../vendor/three/three.module.min.js";

/** Couleur de base de chaque type de case pleine (lettres du moteur Python). */
const COULEURS = {
  G: 0x6b5a45, // terre
  F: 0x5c4b3a, // terre foncée
  M: 0x7a7f86, // pierre
  B: 0x4a4a52, // roche sombre
  "|": 0x3d3d44, // mur
  D: 0x8a6a3e, // terre à casser
  O: 0x8e8478, // rocher
  Z: 0xc0392b, // dynamite
  Q: 0x9a8f7a, // rocher friable
  K: 0xd4a017, // clé
  A: 0x6b8e4e, // bloc spécial
  N: 0x5a5a62, // bloc spécial
  X: 0x7d6e5c, // bloc spécial
};

export class Scene3D {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{colonnes?: number, lignes?: number}} [options]
   */
  constructor(canvas, { colonnes = 16, lignes = 10 } = {}) {
    this.canvas = canvas;
    this.colonnes = colonnes;
    this.lignes = lignes;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1d2a33);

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
    const ambiante = new THREE.HemisphereLight(0xcfe3ff, 0x3a2a1a, 0.9);
    this.scene.add(ambiante);

    const soleil = new THREE.DirectionalLight(0xffe2b0, 2.2);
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

    // Lampe du casque du héros : lumière chaude et courte portée.
    this.lampe = new THREE.PointLight(0xffc27a, 3, 6, 1.5);
    this.lampe.castShadow = false;
    this.scene.add(this.lampe);
  }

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
    const lampe = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe6a0, emissiveIntensity: 2 }));
    lampe.position.set(0, 1.16, 0.22);

    for (const x of [-0.1, 0.1]) {
      const jambe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.2), botte);
      jambe.position.set(x, 0.12, 0);
      jambe.castShadow = true;
      groupe.add(jambe);
    }
    for (const m of [corps, tete, chevelure, casquette, lampe]) {
      m.castShadow = true;
      groupe.add(m);
    }
    groupe.userData.lampe = lampe;
    return groupe;
  }

  /** Position monde d'une case (x, y) de la grille, la ligne 0 étant en haut. */
  _monde(x, y) {
    return { x, y: this.lignes - 1 - y };
  }

  /** Initialise le niveau à partir des lignes de la carte (« S » = départ, « . » = vide). */
  setNiveau({ map }) {
    this.groupeNiveau.clear();
    const geometrie = new THREE.BoxGeometry(0.98, 0.98, 0.9);
    const materiaux = new Map();
    const materiau = (lettre) => {
      if (!materiaux.has(lettre)) {
        materiaux.set(
          lettre,
          new THREE.MeshStandardMaterial({ color: COULEURS[lettre] ?? 0x888888, roughness: 0.85, metalness: 0.02 })
        );
      }
      return materiaux.get(lettre);
    };

    let depart = { x: 0, y: this.lignes - 1 };
    map.forEach((ligne, y) => {
      [...ligne].forEach((c, x) => {
        if (c === "S") {
          depart = { x, y };
          return;
        }
        if (c === "." || c === " ") return;
        const { x: mx, y: my } = this._monde(x, y);
        const bloc = new THREE.Mesh(geometrie, materiau(c));
        bloc.position.set(mx, my, 0);
        bloc.castShadow = true;
        bloc.receiveShadow = true;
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

    this.setPose({ x: depart.x, y: depart.y });
  }

  setPose({ x, y }) {
    this.pose = { x, y };
    const { x: mx, y: my } = this._monde(x, y);
    this.hero.position.set(mx, my - 0.5, 0.2);
  }

  /** Dessine la scène. Le paramètre `maintenant` est accepté pour rester compatible avec Scene. */
  dessiner(maintenant = performance.now()) {
    const t = maintenant / 1000;
    this.hero.userData.lampe.material.emissiveIntensity = 2 + 0.2 * Math.sin(t * 3);
    this.renderer.render(this.scene, this.camera);
  }
}
