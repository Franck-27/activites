/**
 * Rendu Canvas (1280 x 840) : HUD de 28 px + grille 16 x 10 de cases de 80 px + bande de terre de 12 px.
 *
 * Ce module ne calcule aucune règle : il affiche la grille et rejoue le journal
 * d'actions renvoyé par le moteur Python (évenements).
 */

export const CASE = 80;
export const COLONNES = 16;
export const LIGNES = 10;
export const HUD = 28;
/** Bande de terre sous la rangée 9 (dessinée avec le décor, hors grille). */
export const BANDE_SOL = 12;
/** Hauteur (en pixels de l'image 960 x 600) de la surface où le héros marche, par décor. */
export const LIGNE_MARCHE = {
  foret_sapins: 498, chemin_glace: 490, atelier: 482, village_neige: 497,
  grotte_glace: 544, nuit_hiver: 488, riviere_gelee: 556, mine_terre: 540, mine_mousse: 540, mine_ardoise: 540, mine_ocre: 540, mine_pierre: 540,
};
export const LIGNE_MARCHE_DEFAUT = 498;
export const LARGEUR = COLONNES * CASE;
export const HAUTEUR = HUD + LIGNES * CASE + BANDE_SOL;
/** Le héros est dessiné plus grand qu'une case : ses pieds restent sur la case, sa tête dépasse. */
export const ECHELLE_HERO = 2;
/** Effets visuels (secousse, flash, poussière) : désactivés si l'élève réduit les animations. */
const REDUIT = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RACINE_ASSETS = "./assets";

const FOND_PAR_DECOR = {
  foret_sapins: "backgrounds/foret_sapins/foret_sapins.png",
  chemin_glace: "backgrounds/chemin_glace/chemin_glace.png",
  atelier: "backgrounds/atelier/atelier.png",
  village_neige: "backgrounds/village_neige/village_neige.png",
  grotte_glace: "backgrounds/grotte_glace/grotte_glace.png",
  nuit_hiver: "backgrounds/nuit_hiver/nuit_hiver.png",
  riviere_gelee: "backgrounds/riviere_gelee/riviere_gelee.png",
  mine_terre: "backgrounds/mine_terre/mine_terre.png",
  mine_mousse: "backgrounds/mine_mousse/mine_mousse.png",
  mine_ardoise: "backgrounds/mine_ardoise/mine_ardoise.png",
  mine_ocre: "backgrounds/mine_ocre/mine_ocre.png",
  mine_pierre: "backgrounds/mine_pierre/mine_pierre.png",
};

const TUILES = {
  G: "sprites/mine/G_sol.png",
  F: "sprites/obstacles/flocon_01.png",
  M: "sprites/mine/gemini/roche_solide.png",
  "|": "sprites/obstacles/glace_mur_01.png",
  B: "sprites/mine/gemini/pont.png",
  D: "sprites/mine/D_buisson.png",
  N: "sprites/mine/N_neige.png",
  X: "sprites/mine/gemini/caisse_bois.png",
  C: "sprites/mine/gemini/pancarte.png",
  Y: "sprites/mine/gemini/cle.png",
  A: "sprites/mine/gemini/cadenas.png",
  Q: "sprites/mine/gemini/pot.png",
  K: "sprites/mine/gemini/caisse_bois.png",
  Z: "sprites/mine/gemini/dynamite.png",
  O: "sprites/mine/gemini/rocher.png",
  R: "sprites/faune/rival.png", // 200 x 200, dessiné à l'échelle 1 px = 1 cm, pieds sur le bas de la case
  W: "sprites/mine/gemini/planche.png",
};

const SPRITES_HERO = [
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
  chemins.rat = `${RACINE_ASSETS}/sprites/faune/rat52.png`;
  chemins.chauve_souris = `${RACINE_ASSETS}/sprites/faune/chauve_souris.png`;
  chemins.coffre_ferme = `${RACINE_ASSETS}/sprites/mine/gemini/coffre_pieces.png`;
  chemins.coffre_ouvert = `${RACINE_ASSETS}/sprites/mine/gemini/coffre_pieces.png`;
  chemins.panneau = `${RACINE_ASSETS}/sprites/obstacles/panneau_01.png`; // à créer (voir docs/brief-assets.md)
  chemins.sol_atelier = `${RACINE_ASSETS}/sprites/obstacles/sol_atelier_01.png`; // à créer (voir docs/brief-assets.md)
  for (const skin of ["m", "f"]) {
    for (const s of SPRITES_HERO) {
      chemins[`hero_${skin}_${s}`] = `${RACINE_ASSETS}/sprites/hero_${skin}/hero_${skin}_${s}.png`;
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

/** Bruit déterministe entre 0 et 1 : un trou garde le même dessin à chaque image. */
function bruit(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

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
    this.effets = { secousse: null, flash: null, poussiere: [] };
  }

  /** Initialise la scène à partir de la grille résolue par Python. */
  setNiveau({ grille, pancartes = [], dangers = [], titre, decor, skin }) {
    this.grille = grille.map((l) => l.split(""));
    this.pancartes = new Map(pancartes.map(([x, y, texte]) => [`${x},${y}`, texte]));
    this.dangers = new Map(dangers.map(([x, valeur]) => [x, valeur]));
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
    ctx.clearRect(0, 0, LARGEUR, HAUTEUR);
    ctx.save();
    const [dx, dy] = this._decalageSecousse(maintenant);
    ctx.translate(dx, dy);
    this._dessinerScene(maintenant);
    this._dessinerPoussiere(maintenant);
    this._dessinerFlash(maintenant);
    ctx.restore();
  }

  /** Secoue l'image (force en pixels, durée en ms). Sans effet si l'élève réduit les animations. */
  secouer(force, duree, maintenant = performance.now()) {
    if (REDUIT) return;
    this.effets.secousse = { force, debut: maintenant, fin: maintenant + duree };
  }

  /** Éclair blanc qui s'estompe (explosion). */
  flasher(duree, maintenant = performance.now()) {
    if (REDUIT) return;
    this.effets.flash = { debut: maintenant, fin: maintenant + duree };
  }

  /** Petit nuage de poussière à l'atterrissage, aux coordonnées de pixels données. */
  poussiere(px, py, maintenant = performance.now()) {
    if (REDUIT) return;
    this.effets.poussiere.push({ x: px, y: py, debut: maintenant, fin: maintenant + 280 });
  }

  _decalageSecousse(maintenant) {
    const s = this.effets.secousse;
    if (!s) return [0, 0];
    if (maintenant >= s.fin) {
      this.effets.secousse = null;
      return [0, 0];
    }
    const k = s.force * (1 - (maintenant - s.debut) / (s.fin - s.debut));
    return [(Math.random() * 2 - 1) * k, (Math.random() * 2 - 1) * k];
  }

  _dessinerPoussiere(maintenant) {
    const { ctx } = this;
    this.effets.poussiere = this.effets.poussiere.filter((p) => maintenant < p.fin);
    ctx.fillStyle = "#d8c8a8";
    for (const p of this.effets.poussiere) {
      const t = (maintenant - p.debut) / (p.fin - p.debut);
      ctx.globalAlpha = 0.5 * (1 - t);
      for (const [ox, oy] of [[-18, 0], [-6, -4], [6, -4], [18, 0]]) {
        ctx.beginPath();
        ctx.arc(p.x + ox * (1 + t), p.y + oy * t - 2 * t, 5 + 8 * t, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  _dessinerFlash(maintenant) {
    const f = this.effets.flash;
    if (!f) return;
    if (maintenant >= f.fin) {
      this.effets.flash = null;
      return;
    }
    const alpha = 0.6 * (1 - (maintenant - f.debut) / (f.fin - f.debut));
    this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    this.ctx.fillRect(0, 0, LARGEUR, HAUTEUR);
  }

  _dessinerScene(maintenant) {
    const { ctx } = this;
    ctx.imageSmoothingEnabled = false;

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
    this._dessinerTrous();
    this._dessinerDangers();
    if (this.afficherGrille) this._dessinerQuadrillage();
    this._dessinerHero(maintenant);
  }

  /**
   * Le décor est étiré pour que sa ligne de marche (hauteur dans l'image, voir LIGNE_MARCHE)
   * tombe exactement sur le bas de la rangée 9. La bande du bas de l'image sert de terre.
   */
  _dessinerDecor(fond) {
    const { ctx } = this;
    const ligne = LIGNE_MARCHE[this.decor] ?? LIGNE_MARCHE_DEFAUT;
    const bas = HUD + LIGNES * CASE;
    // Largeur de l'image source (960 px), et non LARGEUR : sinon le décor ne couvre qu'une partie du canevas.
    ctx.drawImage(fond, 0, 0, fond.width, ligne, 0, HUD, LARGEUR, LIGNES * CASE);
    ctx.drawImage(fond, 0, fond.height - BANDE_SOL, fond.width, BANDE_SOL, 0, bas, LARGEUR, BANDE_SOL);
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
    if (c === "." || c === "V") return; // le vide est dessiné par _dessinerTrous
    if (c === "P") {
      const img = this.sprites[this.coffreOuvert ? "coffre_ouvert" : "coffre_ferme"];
      this._image(img, px, py, CASE, () => this._rectangle(px, py, "P", "🎁"));
      return;
    }
    if (c === "T") {
      this._image(this.sprites.panneau, px, py, CASE, () => this._panneau(px, py));
      return;
    }
    if (c === "D") {
      this._image(this.sprites.tuile_D, px, py, CASE, () => this._rectangle(px, py, c));
      return;
    }
    const cle = TUILES[c] ? `tuile_${c}` : null;
    if (!cle) return;
    const img = this.sprites[cle];
    if (c === "R" && img) {
      // Le rival fait 1,80 m : il déborde de sa case vers le haut, ses pieds restent sur le bas de la case.
      this.ctx.drawImage(img, px + CASE / 2 - img.width / 2, py + CASE - img.height, img.width, img.height);
      return;
    }
    this._image(img, px, py, CASE, () => this._rectangle(px, py, c));
  }

  /** Pancarte : le panneau du décor, avec le nombre écrit dessus. */
  _pancarte(px, py, texte) {
    this._image(this.sprites.panneau, px, py, CASE, () => this._panneau(px, py));
    const { ctx } = this;
    ctx.fillStyle = "#2b1b0e";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texte, px + CASE / 2, py + CASE * 0.37);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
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

  /** Dessine tous les trous (cases V) par-dessus le sol et le décor. */
  _dessinerTrous() {
    for (let y = 0; y < LIGNES; y++) {
      for (let x = 0; x < COLONNES; x++) {
        if (this.grille[y][x] === "V") this._trou(x, y);
      }
    }
  }

  /** Une case est « du sol » si ce n'est pas un trou : la rangée du bas est toujours le sol. */
  _estSol(x, y) {
    return x >= 0 && x < COLONNES && y >= 0 && y < LIGNES && this.grille[y][x] !== "V";
  }

  /**
   * Un trou taillé dans le sol : fond qui s'assombrit avec la profondeur, parois de terre
   * stratifiées et irrégulières là où le sol continue, stalactites sous une lèvre de neige,
   * et bande de terre coupée jusqu'au bas du canevas.
   */
  _trou(x, y) {
    const { ctx } = this;
    const { px, py } = this._quadrillage(x, y);
    const fin = HUD + LIGNES * CASE + BANDE_SOL; // jusqu'au bas du canevas
    ctx.save();

    // Fond : un reflet de glace en haut, puis l'obscurité.
    const fond = ctx.createLinearGradient(0, py, 0, fin);
    fond.addColorStop(0, "#3d6588");
    fond.addColorStop(0.12, "#1d3550");
    fond.addColorStop(0.45, "#0d1a2b");
    fond.addColorStop(1, "#02040a");
    ctx.fillStyle = fond;
    ctx.fillRect(px, py, CASE, fin - py);

    // Reflets de glace dans le fond, à position fixe.
    ctx.strokeStyle = "rgba(180, 220, 245, 0.2)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const sx = px + 14 + bruit(x * 13 + i) * (CASE - 30);
      const sy = py + 22 + bruit(x * 7 + i * 3) * 30;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 8, sy + 12);
      ctx.stroke();
    }

    // Stalactites de glace accrochées à la lèvre.
    for (let i = 0; i < 3; i++) {
      const ix = px + 12 + i * 18 + bruit(x * 5 + i) * 6;
      const longueur = 6 + bruit(x * 9 + i) * 10;
      ctx.fillStyle = "#cfeaf8";
      ctx.beginPath();
      ctx.moveTo(ix, py + 5);
      ctx.lineTo(ix + 4, py + 5);
      ctx.lineTo(ix + 2, py + 5 + longueur);
      ctx.closePath();
      ctx.fill();
    }

    // Parois : là où le sol continue à gauche ou à droite.
    if (this._estSol(x - 1, y)) this._paroi(px, py, fin, 1);
    if (this._estSol(x + 1, y)) this._paroi(px + CASE, py, fin, -1);

    // Lèvre de neige irrégulière au bord supérieur, avec son ombre dessous.
    ctx.fillStyle = "#e6f5fd";
    ctx.fillRect(px, py, CASE, 3);
    for (let i = 0; i < 10; i++) {
      const hauteur = 1 + bruit(x * 17 + i * 5) * 4;
      ctx.fillRect(px + i * 6 + bruit(x + i) * 2, py + 3, 4, hauteur);
    }
    ctx.fillStyle = "rgba(10, 25, 45, 0.45)";
    ctx.fillRect(px, py + 6, CASE, 2);

    ctx.restore();
  }

  /**
   * Paroi du trou : une bande de terre et de glace, avec un bord irrégulier et des strates.
   * sens = 1 pour une paroi à gauche du trou (bord droit du sol), -1 pour une paroi à droite.
   */
  _paroi(px0, py, fin, sens) {
    const { ctx } = this;
    const bord = sens === 1 ? px0 : px0 - 10;
    for (let yy = py; yy < fin; yy += 4) {
      const t = (yy - py) / (fin - py);
      const strate = Math.floor((yy - py) / 12) % 2 === 0;
      let couleur;
      if (t < 0.12) couleur = "#9cc3dc";
      else if (t < 0.4) couleur = strate ? "#4f6a8c" : "#42597a";
      else if (t < 0.75) couleur = strate ? "#2e4260" : "#283a55";
      else couleur = "#0a0f1a";
      const largeur = 8 + Math.round(bruit(yy * 0.37 + px0) * 4);
      ctx.fillStyle = couleur;
      ctx.fillRect(sens === 1 ? bord + 10 - largeur : bord, yy, largeur, 4);
    }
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

  /**
   * Dangers des planches : un rat sur la planche (« bas », il faut sauter) ou une chauve-souris
   * en vol au-dessus (« haut », il faut ramper). Pour l'instant visibles en permanence.
   */
  _dessinerDangers() {
    for (const [x, valeur] of this.dangers) {
      const px = x * CASE;
      const planche = HUD + (LIGNES - 1) * CASE; // haut de la rangée 9
      if (valeur === "bas" && this.sprites.rat) {
        const img = this.sprites.rat;
        this.ctx.drawImage(img, px + CASE / 2 - img.width / 2, planche + CASE - img.height, img.width, img.height);
      }
      if (valeur === "haut" && this.sprites.chauve_souris) {
        const img = this.sprites.chauve_souris;
        this.ctx.drawImage(img, px + CASE / 2 - img.width / 2, planche - 40 - img.height, img.width, img.height);
      }
    }
  }

  _dessinerHero(maintenant) {
    const { x, y, decalageX, decalageY } = this.pose;
    let sprite = this.pose.sprite;
    if (sprite === "idle") sprite = Math.floor(maintenant / 400) % 2 ? "idle_02" : "idle_01";
    if (sprite === "marche") sprite = ["marche_01", "marche_02", "marche_03"][Math.floor(maintenant / 90) % 3];
    const img = this.sprites[`hero_${this.skin}_${sprite}`];
    const taille = CASE * ECHELLE_HERO;
    const px = (x + decalageX) * CASE + CASE / 2 - taille / 2;
    const py = HUD + (y + decalageY + 1) * CASE - taille; // pieds alignés sur le bas de la case
    this._image(img, px, py, taille, () => {
      this.ctx.fillStyle = "#2a9d8f";
      this.ctx.beginPath();
      this.ctx.arc(px + taille / 2, py + taille / 2, taille / 2 - 6, 0, Math.PI * 2);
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
  couper: { duree: 220, sprite: "idle" },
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

    if (evt.type === "couper") {
      // Un buisson est coupé du sol vers le haut : toute la colonne disparaît.
      const cx = evt.cible_x;
      for (let cy = evt.cible_y; cy >= 0 && scene.grille[cy][cx] === "D"; cy--) {
        scene.grille[cy][cx] = ".";
      }
    } else if (evt.type === "explosion") {
      // La dynamite explose : la case et les rochers voisins disparaissent.
      const { cible_x: cx, cible_y: cy } = evt;
      for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx;
        if (x >= 0 && x < COLONNES && (scene.grille[cy][x] === "O" || scene.grille[cy][x] === "Z")) {
          scene.grille[cy][x] = ".";
        }
      }
      scene.secouer(10, duree);
      scene.flasher(duree);
      await image(duree).catch(() => {});
    } else if (evt.type === "ouvrir") {
      scene.coffreOuvert = true;
      scene.gagne = true;
      scene.setPose({ x: evt.x, y: evt.y, sprite: "victoire_01" });
    } else if (evt.type === "collision") {
      // Le héros s'approche de l'obstacle puis recule : il ne traverse pas.
      const dx = Math.sign(evt.cible_x - precedent.x) * 0.3;
      const dy = Math.sign(evt.cible_y - precedent.y) * 0.3;
      await image(duree / 2).catch(() => {});
      scene.setPose({ x: precedent.x, y: precedent.y, sprite: "idle_01", decalageX: dx, decalageY: dy });
      scene.secouer(4, 200);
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
      // Atterrissage après une chute : un nuage de poussière au pied du héros.
      if (arrivee.y > depart.y) scene.poussiere((arrivee.x + 0.5) * CASE, HUD + (arrivee.y + 1) * CASE);
    }

    if (evt.type !== "collision") precedent = { x: evt.x, y: evt.y };
    apresChaque(evt);
  }
  scene.setPose({ sprite: "idle_01" });
}
