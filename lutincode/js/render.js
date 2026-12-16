/**
 * Rendu Canvas (960 x 640) : HUD de 28 px + grille 16 x 10 de cases de 60 px + bande de terre de 12 px.
 *
 * Ce module ne calcule aucune règle : il affiche la grille et rejoue le journal
 * d'actions renvoyé par le moteur Python (évenements).
 */

export const CASE = 60;
export const COLONNES = 16;
export const LIGNES = 10;
export const HUD = 28;
/** Bande de terre sous la rangée 9 (dessinée avec le décor, hors grille). */
export const BANDE_SOL = 12;
/** Hauteur (en pixels de l'image 960 x 600) de la surface où le lutin marche, par décor. */
export const LIGNE_MARCHE = { foret_sapins: 530, chemin_glace: 530, atelier: 540, village_neige: 525 };
export const LIGNE_MARCHE_DEFAUT = 530;
export const LARGEUR = 960;
export const HAUTEUR = 640;

const RACINE_ASSETS = "./assets";

const FOND_PAR_DECOR = {
  foret_sapins: "backgrounds/foret_sapins/foret_sapins.png",
  chemin_glace: "backgrounds/chemin_glace/chemin_glace.png",
  atelier: "backgrounds/atelier/atelier.png",
  village_neige: "backgrounds/village_neige/village_neige.png",
};

const TUILES = {
  G: "sprites/obstacles/sol_neige_01.png",
  F: "sprites/obstacles/flocon_01.png",
  M: "sprites/obstacles/glace_mur_01.png",
  "|": "sprites/obstacles/glace_mur_01.png",
  B: "sprites/obstacles/buche_01.png",
  D: "sprites/obstacles/guirlande_01.png",
  N: "sprites/obstacles/bloc_neige_01.png",
  X: "sprites/obstacles/caisse_bois_01.png",
  C: "sprites/obstacles/carte_01.png",
};

const SPRITES_LUTIN = [
  "idle_01", "idle_02", "marche_01", "marche_02", "marche_03",
  "saut_montee", "saut_descente", "victoire_01",
];

/** Charge une image ; renvoie null si elle n'est pas disponible (repli en dessin simple). */
function chargerImage(chemin) {
  return new Promise((resoudre) => {
    const img = new Image();
    img.onload = () => resoudre(img);
    img.onerror = () => resoudre(null);
    img.src = chemin;
  });
}

/** Charge tous les sprites du jeu. Renvoie un objet { cle: Image | null }. */
export async function chargerSprites() {
  const chemins = {};
  for (const [cle, chemin] of Object.entries(FOND_PAR_DECOR)) chemins[`fond_${cle}`] = `${RACINE_ASSETS}/${chemin}`;
  for (const [cle, chemin] of Object.entries(TUILES)) chemins[`tuile_${cle}`] = `${RACINE_ASSETS}/${chemin}`;
  chemins.coffre_ferme = `${RACINE_ASSETS}/sprites/coffre/coffre_ferme.png`;
  chemins.coffre_ouvert = `${RACINE_ASSETS}/sprites/coffre/coffre_ouvert.png`;
  chemins.panneau = `${RACINE_ASSETS}/sprites/obstacles/panneau_01.png`; // à créer (voir docs/brief-assets.md)
  chemins.sol_atelier = `${RACINE_ASSETS}/sprites/obstacles/sol_atelier_01.png`; // à créer (voir docs/brief-assets.md)
  for (const skin of ["m", "f"]) {
    for (const s of SPRITES_LUTIN) {
      chemins[`lutin_${skin}_${s}`] = `${RACINE_ASSETS}/sprites/lutin_${skin}/lutin_${skin}_${s}.png`;
    }
  }
  const entrees = await Promise.all(
    Object.entries(chemins).map(async ([cle, chemin]) => [cle, await chargerImage(chemin)])
  );
  return Object.fromEntries(entrees);
}

/** Dessin de secours d'une case quand l'image manque. */
const COULEURS_SECOURS = {
  G: "#e8f4ff", F: "#cfe8ff", M: "#9ad0f0", "|": "#9ad0f0", B: "#8b5a2b",
  D: "#d62828", N: "#cfe8ff", X: "#c9a66b", C: "#f4e3a1", T: "#b07d3a", P: "#ffd166",
};

export class Scene {
  constructor(canvas, sprites) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.sprites = sprites;
    this.grille = [];
    this.titre = "";
    this.decor = "foret_sapins";
    this.skin = "m";
    this.afficherGrille = true;
    this.coffreOuvert = false;
    this.pose = { x: 0, y: LIGNES - 1, sprite: "idle_01", decalageX: 0, decalageY: 0 };
    this.depart = { x: 0, y: LIGNES - 1 };
    this.gagne = false;
  }

  /** Initialise la scène à partir de la grille résolue par Python. */
  setNiveau({ grille, pancartes = [], titre, decor, skin }) {
    this.grille = grille.map((l) => l.split(""));
    this.pancartes = new Map(pancartes.map(([x, y, texte]) => [`${x},${y}`, texte]));
    this.titre = titre || "";
    this.decor = decor || "foret_sapins";
    this.skin = skin || "m";
    this.coffreOuvert = false;
    this.gagne = false;
    for (let y = 0; y < LIGNES; y++) {
      for (let x = 0; x < COLONNES; x++) {
        if (this.grille[y][x] === "S") {
          this.depart = { x, y };
          this.grille[y][x] = ".";
        }
      }
    }
    this.pose = { x: this.depart.x, y: this.depart.y, sprite: "idle_01", decalageX: 0, decalageY: 0 };
  }

  dessiner(maintenant = performance.now()) {
    const { ctx } = this;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, LARGEUR, HAUTEUR);

    const fond = this.sprites[`fond_${this.decor}`];
    if (fond) this._dessinerDecor(fond);
    else {
      ctx.fillStyle = "#1d3557";
      ctx.fillRect(0, HUD, LARGEUR, LIGNES * CASE);
    }

    this._dessinerHud();
    if (this.grille.length === 0) return; // aucun niveau chargé encore

    for (let y = 0; y < LIGNES; y++) {
      for (let x = 0; x < COLONNES; x++) {
        // La rangée du bas est le sol (solide pour le moteur) : on la dessine même si la case est vide.
        // Avec un décor, le sol est déjà dans l'image : on ne dessine pas de tuile par-dessus.
        if (!fond && y === LIGNES - 1 && this.grille[y][x] === ".") this._sol(x, y);
        this._dessinerCase(this.grille[y][x], x, y);
      }
    }
    if (this.afficherGrille) this._dessinerQuadrillage();
    this._dessinerLutin(maintenant);
  }

  /**
   * Le décor est étiré pour que sa ligne de marche (hauteur dans l'image, voir LIGNE_MARCHE)
   * tombe exactement sur le bas de la rangée 9. La bande du bas de l'image sert de terre.
   */
  _dessinerDecor(fond) {
    const { ctx } = this;
    const ligne = LIGNE_MARCHE[this.decor] ?? LIGNE_MARCHE_DEFAUT;
    const bas = HUD + LIGNES * CASE;
    ctx.drawImage(fond, 0, 0, LARGEUR, ligne, 0, HUD, LARGEUR, LIGNES * CASE);
    ctx.drawImage(fond, 0, fond.height - BANDE_SOL, LARGEUR, BANDE_SOL, 0, bas, LARGEUR, BANDE_SOL);
  }

  _dessinerHud() {
    const { ctx } = this;
    ctx.fillStyle = "rgba(10, 25, 47, 0.85)";
    ctx.fillRect(0, 0, LARGEUR, HUD);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(this.titre, 16, HUD / 2);
  }

  _quadrillage(x, y) {
    return { px: x * CASE, py: HUD + y * CASE };
  }

  _dessinerCase(c, x, y) {
    const { px, py } = this._quadrillage(x, y);
    if (c === ".") return;
    if (c === "P") {
      const img = this.sprites[this.coffreOuvert ? "coffre_ouvert" : "coffre_ferme"];
      this._image(img, px, py, CASE, () => this._rectangle(px, py, "P", "🎁"));
      return;
    }
    if (c === "C") {
      this._pancarte(px, py, this.pancartes.get(`${x},${y}`) ?? "");
      return;
    }
    if (c === "T") {
      this._image(this.sprites.panneau, px, py, CASE, () => this._panneau(px, py));
      return;
    }
    if (c === "D") {
      this._ruban(px, py, this.grille[y - 1]?.[x] !== "D");
      return;
    }
    const cle = TUILES[c] ? `tuile_${c}` : null;
    if (!cle) return;
    const img = this.sprites[cle];
    this._image(img, px, py, CASE, () => this._rectangle(px, py, c));
  }

  /** Pancarte : le panneau du décor, avec le nombre écrit dessus. */
  _pancarte(px, py, texte) {
    this._image(this.sprites.panneau, px, py, CASE, () => this._panneau(px, py));
    const { ctx } = this;
    ctx.fillStyle = "#2b1b0e";
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texte, px + CASE / 2, py + CASE * 0.42);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }

  /** Ruban de Noël (deux cases de haut) : ruban rouge bordé d'or, nœud papillon au sommet. */
  _ruban(px, py, auSommet) {
    const { ctx } = this;
    const cx = px + CASE / 2;
    const largeur = 14;
    // Ruban rouge, reflet clair à gauche, liserés dorés en haut et en bas.
    ctx.fillStyle = "#b5162b";
    ctx.fillRect(cx - largeur / 2, py, largeur, CASE);
    ctx.fillStyle = "#e63946";
    ctx.fillRect(cx - largeur / 2, py, 4, CASE);
    ctx.fillStyle = "#f4c95d";
    ctx.fillRect(cx - largeur / 2, py + 2, largeur, 2);
    ctx.fillRect(cx - largeur / 2, py + CASE - 4, largeur, 2);
    if (auSommet) {
      // Nœud papillon au sommet de la colonne.
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.moveTo(cx, py + 16);
      ctx.lineTo(cx - 17, py + 5);
      ctx.lineTo(cx - 17, py + 27);
      ctx.closePath();
      ctx.moveTo(cx, py + 16);
      ctx.lineTo(cx + 17, py + 5);
      ctx.lineTo(cx + 17, py + 27);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f4c95d";
      ctx.beginPath();
      ctx.arc(cx, py + 16, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _sol(x, y) {
    const { px, py } = this._quadrillage(x, y);
    // Le sol suit le décor : planches dans l'atelier, neige ailleurs.
    const img = this.decor === "atelier" && this.sprites.sol_atelier ? this.sprites.sol_atelier : this.sprites.tuile_G;
    this._image(img, px, py, CASE, () => this._rectangle(px, py, "G"));
  }

  _image(img, px, py, taille, secours) {
    if (img) this.ctx.drawImage(img, px, py, taille, taille);
    else secours();
  }

  _rectangle(px, py, c, texte = "") {
    const { ctx } = this;
    ctx.fillStyle = COULEURS_SECOURS[c] || "#888";
    ctx.fillRect(px + 4, py + 4, CASE - 8, CASE - 8);
    if (texte) {
      ctx.font = "28px system-ui";
      ctx.textAlign = "center";
      ctx.fillText(texte, px + CASE / 2, py + CASE / 2);
      ctx.textAlign = "left";
    }
  }

  _panneau(px, py) {
    const { ctx } = this;
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(px + 26, py + 30, 8, 26);
    ctx.fillStyle = "#e0b070";
    ctx.fillRect(px + 10, py + 8, 40, 26);
    ctx.fillStyle = "#3b2412";
    ctx.font = "bold 16px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("?", px + 30, py + 22);
    ctx.textAlign = "left";
  }

  _dessinerQuadrillage() {
    const { ctx } = this;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLONNES; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CASE + 0.5, HUD);
      ctx.lineTo(x * CASE + 0.5, HUD + LIGNES * CASE);
      ctx.stroke();
    }
    for (let y = 0; y <= LIGNES; y++) {
      ctx.beginPath();
      ctx.moveTo(0, HUD + y * CASE + 0.5);
      ctx.lineTo(COLONNES * CASE, HUD + y * CASE + 0.5);
      ctx.stroke();
    }
  }

  _dessinerLutin(maintenant) {
    const { x, y, decalageX, decalageY } = this.pose;
    let sprite = this.pose.sprite;
    if (sprite === "idle") sprite = Math.floor(maintenant / 400) % 2 ? "idle_02" : "idle_01";
    if (sprite === "marche") sprite = ["marche_01", "marche_02", "marche_03"][Math.floor(maintenant / 90) % 3];
    const img = this.sprites[`lutin_${this.skin}_${sprite}`];
    const px = (x + decalageX) * CASE;
    const py = HUD + (y + decalageY) * CASE;
    this._image(img, px, py, CASE, () => {
      this.ctx.fillStyle = "#2a9d8f";
      this.ctx.beginPath();
      this.ctx.arc(px + CASE / 2, py + CASE / 2, CASE / 2 - 6, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  /** Pose courante (utilisée par l'animation). */
  setPose(partiel) {
    Object.assign(this.pose, partiel);
  }
}

const ANIMATIONS = {
  avancer: { duree: 260, sprite: "marche" },
  reculer: { duree: 260, sprite: "marche" },
  sauter: { duree: 240, sprite: "saut_montee" },
  descendre: { duree: 240, sprite: "saut_descente" },
  attendre: { duree: 200, sprite: "idle" },
  denouer: { duree: 220, sprite: "idle" },
  ouvrir: { duree: 700, sprite: "victoire_01" },
  collision: { duree: 420, sprite: "idle" },
};

/** Attend une frame d'animation. */
function image(ms) {
  return new Promise((resoudre) => {
    const debut = performance.now();
    const boucle = (t) => {
      if (t - debut >= ms) return resoudre();
      requestAnimationFrame(boucle);
    };
    requestAnimationFrame(boucle);
  });
}

/**
 * Rejoue le journal d'actions du moteur sur la scène.
 * `apresChaque(evt)` est appelé après chaque action (pour afficher la console, etc.).
 * `ralenti` multiplie les durées (1 = normal).
 */
export async function jouerEvenements(scene, evenements, { ralenti = 1, apresChaque = () => {} } = {}) {
  let precedent = { ...scene.depart };
  for (const evt of evenements) {
    const anim = ANIMATIONS[evt.type] || { duree: 150, sprite: "idle" };
    const duree = anim.duree * ralenti;

    if (evt.type === "denouer") {
      // Un ruban est dénoué du sol vers le haut : toute la colonne disparaît.
      const cx = evt.cible_x;
      for (let cy = evt.cible_y; cy >= 0 && scene.grille[cy][cx] === "D"; cy--) {
        scene.grille[cy][cx] = ".";
      }
    } else if (evt.type === "ouvrir") {
      scene.coffreOuvert = true;
      scene.gagne = true;
      scene.setPose({ x: evt.x, y: evt.y, sprite: "victoire_01" });
    } else if (evt.type === "collision") {
      // Le lutin s'approche de l'obstacle puis recule : il ne traverse pas.
      const dx = Math.sign(evt.cible_x - precedent.x) * 0.3;
      const dy = Math.sign(evt.cible_y - precedent.y) * 0.3;
      await image(duree / 2).catch(() => {});
      scene.setPose({ x: precedent.x, y: precedent.y, sprite: "idle_01", decalageX: dx, decalageY: dy });
      await image(duree / 2);
      scene.setPose({ decalageX: 0, decalageY: 0 });
    } else {
      const depart = { ...precedent };
      const arrivee = { x: evt.x, y: evt.y };
      const debut = performance.now();
      await new Promise((resoudre) => {
        const boucle = (t) => {
          const p = Math.min(1, (t - debut) / duree);
          scene.setPose({
            x: depart.x + (arrivee.x - depart.x) * p,
            y: depart.y + (arrivee.y - depart.y) * p,
            sprite: anim.sprite,
          });
          if (p < 1) requestAnimationFrame(boucle);
          else resoudre();
        };
        requestAnimationFrame(boucle);
      });
      scene.setPose({ x: arrivee.x, y: arrivee.y, sprite: "idle_01" });
    }

    if (evt.type !== "collision") precedent = { x: evt.x, y: evt.y };
    apresChaque(evt);
  }
  scene.setPose({ sprite: "idle_01" });
}
