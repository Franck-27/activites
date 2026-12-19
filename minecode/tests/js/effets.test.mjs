// Tests de la bibliothèque d'effets (lib/effets.js). Lancer avec : npm run test:effets
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effets, decalageSecousse, positionParticule } from "../../lib/effets.js";

// Contexte factice : enregistre seulement les appels, sans dessiner.
function ctxFactice() {
  const appels = [];
  const noop = (nom) => (...args) => appels.push([nom, ...args]);
  return {
    appels,
    canvas: { width: 1280, height: 840 },
    save: noop("save"),
    restore: noop("restore"),
    beginPath: noop("beginPath"),
    arc: noop("arc"),
    fill: noop("fill"),
    stroke: noop("stroke"),
    fillRect: noop("fillRect"),
  };
}

test("secousse : nulle sans secousse et après la fin", () => {
  assert.deepEqual(decalageSecousse(null, 100), [0, 0]);
  const s = { force: 10, debut: 0, fin: 200 };
  assert.deepEqual(decalageSecousse(s, 200), [0, 0]);
  assert.deepEqual(decalageSecousse(s, 500), [0, 0]);
});

test("secousse : amplitude bornée par la force et qui s'amortit", () => {
  const s = { force: 10, debut: 0, fin: 200 };
  const max = () => 1; // aléatoire = 1 donne le décalage maximal
  assert.deepEqual(decalageSecousse(s, 0, max), [10, 10]);
  assert.deepEqual(decalageSecousse(s, 100, max), [5, 5]);
  const [dx, dy] = decalageSecousse(s, 50);
  assert.ok(Math.abs(dx) <= 10 && Math.abs(dy) <= 10);
});

test("particule : position avec vitesse et gravité, puis disparition", () => {
  const p = { x: 0, y: 0, vx: 100, vy: -50, gravite: 0, debut: 0, duree: 1000 };
  assert.deepEqual(positionParticule(p, 0), { x: 0, y: 0, t: 0 });
  const mi = positionParticule(p, 500);
  assert.ok(Math.abs(mi.x - 50) < 1e-9 && Math.abs(mi.y + 25) < 1e-9);
  assert.equal(positionParticule(p, 1000), null);

  const lourde = { ...p, vy: 0, gravite: 200 };
  const chute = positionParticule(lourde, 500); // 0,5 × 200 × 0,5² = 25
  assert.ok(Math.abs(chute.y - 25) < 1e-9);
});

test("effets : désactivés si réduit", () => {
  const fx = new Effets(ctxFactice(), { reduit: true });
  fx.secouer(10, 300, 0);
  fx.flasher(200, {}, 0);
  fx.anneau(10, 10, 50, 300, {}, 0);
  fx.poussiere(10, 10, 0);
  fx.etincelles(10, 10, 0);
  fx.fumee(10, 10, 0);
  assert.equal(fx.secousse, null);
  assert.equal(fx.flashs.length + fx.anneaux.length + fx.particules.length, 0);
  assert.deepEqual(fx.decalage(10), [0, 0]);
});

test("émission : nombre de particules selon le preset et type inconnu refusé", () => {
  const fx = new Effets(ctxFactice(), { reduit: false, aleatoire: () => 0.5 });
  fx.poussiere(10, 10, 0);
  assert.equal(fx.particules.length, 6);
  fx.etincelles(10, 10, 0);
  assert.equal(fx.particules.length, 16);
  assert.throws(() => fx.emettre("inconnu", 0, 0));
});

test("dessin : les effets finis sont retirés, les autres restent", () => {
  const ctx = ctxFactice();
  const fx = new Effets(ctx, { reduit: false, aleatoire: () => 0.5 });
  fx.flasher(100, {}, 0);
  fx.anneau(10, 10, 50, 100, {}, 0);
  fx.poussiere(10, 10, 0);
  fx.dessiner(50);
  assert.equal(fx.flashs.length, 1);
  assert.equal(fx.anneaux.length, 1);
  assert.equal(fx.particules.length, 6);
  fx.dessiner(2000);
  assert.equal(fx.flashs.length, 0);
  assert.equal(fx.anneaux.length, 0);
  assert.equal(fx.particules.length, 0);
});

test("vider : supprime tous les effets en cours", () => {
  const fx = new Effets(ctxFactice(), { reduit: false, aleatoire: () => 0.5 });
  fx.secouer(5, 100, 0);
  fx.flasher(100, {}, 0);
  fx.fumee(0, 0, 0);
  fx.vider();
  assert.equal(fx.secousse, null);
  assert.equal(fx.flashs.length + fx.anneaux.length + fx.particules.length, 0);
});
