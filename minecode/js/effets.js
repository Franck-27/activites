/**
 * Bibliothèque d'effets visuels pour canvas 2D.
 *
 * Sans dépendance, réutilisable dans d'autres jeux : on crée une instance
 * avec le contexte du canvas, on déclenche des effets, puis on appelle
 * `dessiner(maintenant)` à chaque image.
 *
 *   const fx = new Effets(ctx, { largeur, hauteur });
 *   fx.secouer(8, 300);              // secousse de l'écran
 *   fx.flasher(250);                 // éclair blanc
 *   fx.poussiere(x, y);              // nuage de poussière
 *   fx.etincelles(x, y);             // étincelles
 *   fx.fumee(x, y);                  // fumée qui monte
 *   fx.anneau(x, y, 60, 350);        // onde de choc
 *   ... dans la boucle d'affichage :
 *   const [dx, dy] = fx.decalage(maintenant);
 *   ctx.save(); ctx.translate(dx, dy); ...dessin du jeu...; fx.dessiner(maintenant); ctx.restore();
 *
 * Les durées sont en millisecondes. `maintenant` vient de performance.now().
 * Si l'utilisateur a demandé moins d'animations (prefers-reduced-motion),
 * aucun effet n'est créé.
 */

/** Vrai si le système demande de réduire les animations. */
export function animationsReduites() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * Décalage de secousse à l'instant `maintenant` : [dx, dy] en pixels.
 * La force diminue linéairement jusqu'à 0 à la fin de la secousse.
 */
export function decalageSecousse(secousse, maintenant, aleatoire = Math.random) {
  if (!secousse || maintenant >= secousse.fin) return [0, 0];
  const restant = 1 - (maintenant - secousse.debut) / (secousse.fin - secousse.debut);
  const k = secousse.force * restant;
  return [(aleatoire() * 2 - 1) * k, (aleatoire() * 2 - 1) * k];
}

/**
 * Position d'une particule à l'instant `maintenant`, avec vitesse et gravité.
 * Retourne null quand la particule a fini sa vie.
 * `t` va de 0 (naissance) à 1 (disparition).
 */
export function positionParticule(p, maintenant) {
  const t = (maintenant - p.debut) / p.duree;
  if (t >= 1) return null;
  const s = (maintenant - p.debut) / 1000;
  return {
    x: p.x + p.vx * s,
    y: p.y + p.vy * s + 0.5 * p.gravite * s * s,
    t,
  };
}

/** Options de chaque type d'émission de particules. */
const PRESETS = {
  poussiere: { nombre: 6, vitesse: 40, angles: [-Math.PI, 0], duree: 280, gravite: 0, couleurs: ["#d8c8a8", "#c4b08a"], taille: [5, 9] },
  etincelles: { nombre: 10, vitesse: 120, angles: [-Math.PI, 0], duree: 400, gravite: 300, couleurs: ["#ffd23f", "#ff9f1c"], taille: [2, 2] },
  fumee: { nombre: 5, vitesse: 20, angles: [-Math.PI * 0.75, -Math.PI * 0.25], duree: 900, gravite: -10, couleurs: ["#8a8f98", "#6b7079"], taille: [5, 11] },
};

export class Effets {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} [options]
   * @param {number} [options.largeur] largeur de la zone pour le flash (défaut : canvas)
   * @param {number} [options.hauteur] hauteur de la zone pour le flash (défaut : canvas)
   * @param {boolean} [options.reduit] désactive tous les effets (défaut : préférence système)
   * @param {() => number} [options.aleatoire] générateur aléatoire (utile pour les tests)
   */
  constructor(ctx, { largeur, hauteur, reduit = animationsReduites(), aleatoire = Math.random } = {}) {
    this.ctx = ctx;
    this.largeur = largeur ?? ctx.canvas.width;
    this.hauteur = hauteur ?? ctx.canvas.height;
    this.reduit = reduit;
    this.aleatoire = aleatoire;
    this.secousse = null;
    this.flashs = [];
    this.particules = [];
    this.anneaux = [];
  }

  /** Secoue l'image : force en pixels, durée en ms. */
  secouer(force, duree, maintenant = performance.now()) {
    if (this.reduit) return;
    this.secousse = { force, debut: maintenant, fin: maintenant + duree };
  }

  /** Éclair de couleur qui s'estompe sur toute la zone. */
  flasher(duree, { couleur = "255, 255, 255", intensite = 0.6 } = {}, maintenant = performance.now()) {
    if (this.reduit) return;
    this.flashs.push({ couleur, intensite, debut: maintenant, fin: maintenant + duree });
  }

  /** Onde de choc : un cercle qui s'élargit jusqu'à `rayon` et s'efface. */
  anneau(x, y, rayon, duree, { couleur = "#ffffff", epaisseur = 3 } = {}, maintenant = performance.now()) {
    if (this.reduit) return;
    this.anneaux.push({ x, y, rayon, couleur, epaisseur, debut: maintenant, fin: maintenant + duree });
  }

  /** Émet des particules autour de (x, y) selon un preset (poussiere, etincelles, fumee). */
  emettre(type, x, y, options = {}, maintenant = performance.now()) {
    if (this.reduit) return;
    const preset = { ...PRESETS[type], ...options };
    if (!preset.couleurs) throw new Error(`Type d'émission inconnu : ${type}`);
    const [a0, a1] = preset.angles;
    for (let i = 0; i < preset.nombre; i++) {
      const angle = a0 + (a1 - a0) * this.aleatoire();
      const vitesse = preset.vitesse * (0.6 + 0.4 * this.aleatoire());
      this.particules.push({
        x,
        y,
        vx: Math.cos(angle) * vitesse,
        vy: Math.sin(angle) * vitesse,
        gravite: preset.gravite,
        couleur: preset.couleurs[i % preset.couleurs.length],
        taille: preset.taille,
        debut: maintenant,
        duree: preset.duree * (0.8 + 0.4 * this.aleatoire()),
      });
    }
  }

  poussiere(x, y, maintenant = performance.now()) {
    this.emettre("poussiere", x, y, {}, maintenant);
  }

  etincelles(x, y, maintenant = performance.now()) {
    this.emettre("etincelles", x, y, {}, maintenant);
  }

  fumee(x, y, maintenant = performance.now()) {
    this.emettre("fumee", x, y, {}, maintenant);
  }

  /** Décalage à appliquer à tout le dessin de la frame (voir l'exemple en tête de fichier). */
  decalage(maintenant = performance.now()) {
    if (this.secousse && maintenant >= this.secousse.fin) this.secousse = null;
    return decalageSecousse(this.secousse, maintenant, this.aleatoire);
  }

  /** Dessine les effets en cours et supprime ceux qui sont finis. */
  dessiner(maintenant = performance.now()) {
    const { ctx } = this;
    this.flashs = this.flashs.filter((f) => maintenant < f.fin);
    this.anneaux = this.anneaux.filter((a) => maintenant < a.fin);
    this.particules = this.particules.filter((p) => maintenant < p.debut + p.duree);
    if (!this.flashs.length && !this.anneaux.length && !this.particules.length) return;

    ctx.save();
    for (const f of this.flashs) {
      const t = (maintenant - f.debut) / (f.fin - f.debut);
      ctx.fillStyle = `rgba(${f.couleur}, ${f.intensite * (1 - t)})`;
      ctx.fillRect(0, 0, this.largeur, this.hauteur);
    }
    for (const a of this.anneaux) {
      const t = (maintenant - a.debut) / (a.fin - a.debut);
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = a.couleur;
      ctx.lineWidth = a.epaisseur;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.rayon * t, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of this.particules) {
      const pos = positionParticule(p, maintenant);
      if (!pos) continue;
      const [t0, t1] = p.taille;
      ctx.globalAlpha = 0.6 * (1 - pos.t);
      ctx.fillStyle = p.couleur;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, t0 + (t1 - t0) * pos.t, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Supprime tous les effets en cours. */
  vider() {
    this.secousse = null;
    this.flashs = [];
    this.anneaux = [];
    this.particules = [];
  }
}
