// Tests du générateur Blocs -> Python pour les niveaux « mine » (copie de test).
import { test } from "node:test";
import assert from "node:assert/strict";
import { blocsVersPython } from "../../js/blocs/generator.js";

function bloc(type, { champs = {}, entrees = {}, suivant = null } = {}) {
  return {
    type,
    getFieldValue: (nom) => champs[nom],
    getInputTargetBlock: (nom) => entrees[nom] ?? null,
    getNextBlock: () => suivant,
  };
}
function suite(...blocs) {
  const copies = blocs.map((b) => ({ ...b }));
  copies.forEach((c, i) => { c.getNextBlock = () => copies[i + 1] ?? null; });
  return copies[0];
}
const programme = (...blocs) => blocsVersPython([bloc("evenement_quand_clique", { suivant: suite(...blocs) })]);
const nombre = (n) => bloc("valeur_nombre", { champs: { N: n } });
const avancer = () => bloc("lutin_avancer");
const ouvrir = () => bloc("lutin_ouvrir");
const coup = () => bloc("lutin_coup");
const tourner = () => bloc("lutin_tourner");
const tirer = (d) => bloc("lutin_tirer", { entrees: { DISTANCE: nombre(d) } });
const sauterA = (h) => bloc("lutin_sauter", { entrees: { HAUTEUR: h } });

test("niveau 8 (rochers et dynamite) : tirer(3), tourner, tirer(3), ouvrir", () => {
  assert.equal(
    programme(tirer(3), tourner(), tirer(3), ouvrir()),
    "tirer(3)\ntourner()\ntirer(3)\nouvrir()",
  );
});

test("frapper, avancer et tourner sont traduits en appels de fonctions", () => {
  assert.equal(programme(coup(), avancer(), tourner()), "coup()\navancer()\ntourner()");
});

test("lire_nombre() est une valeur qui se range dans une variable, puis sert de hauteur à sauter", () => {
  const lire = bloc("valeur_lire_nombre");
  assert.equal(
    programme(bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: lire } }), sauterA(bloc("valeur_variable", { champs: { VAR: "h" } }))),
    "h = lire_nombre()\nsauter(h)",
  );
});
