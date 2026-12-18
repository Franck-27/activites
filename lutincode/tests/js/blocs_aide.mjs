// Outils communs aux tests Blocs : faux blocs avec l'interface minimale du générateur.
import { blocsVersPython, EVENEMENT_DEPART } from "../../js/blocs/generator.js";

export function bloc(type, { champs = {}, entrees = {} } = {}) {
  return {
    type,
    getFieldValue: (nom) => champs[nom],
    getInputTargetBlock: (nom) => entrees[nom] ?? null,
    getNextBlock: () => null,
  };
}

/** Chaîne de blocs reliés dans l'ordre ; renvoie le premier. */
export function suite(...blocs) {
  const copies = blocs.map((b) => ({ ...b }));
  copies.forEach((c, i) => { c.getNextBlock = () => copies[i + 1] ?? null; });
  return copies[0] ?? null;
}

/** Programme complet : un chapeau « quand ▶ est cliqué » suivi des blocs donnés. */
export function programme(...blocs) {
  const chapeau = bloc(EVENEMENT_DEPART);
  chapeau.getNextBlock = () => suite(...blocs);
  return blocsVersPython([chapeau]);
}

export const nombre = (n) => bloc("valeur_nombre", { champs: { N: n } });
export const variable = (nom) => bloc("valeur_variable", { champs: { VAR: nom } });
export const avancer = () => bloc("lutin_avancer");
export const ouvrir = () => bloc("lutin_ouvrir");
export const coup = () => bloc("lutin_coup");
export const couper = () => bloc("lutin_couper");
export const tourner = () => bloc("lutin_tourner");
export const grandSaut = () => bloc("lutin_sauter_haut");
export const sauter = (h) => bloc("lutin_sauter", h ? { entrees: { HAUTEUR: h } } : {});
export const tirer = (d) => bloc("lutin_tirer", { entrees: { DISTANCE: nombre(d) } });
export const attendre = () => bloc("lutin_attendre");
export const mesurer = () => bloc("valeur_mesurer_hauteur");
export const lireNombre = () => bloc("valeur_lire_nombre");
export const detecter = () => bloc("valeur_detecter_obstacle");
export const mettre = (nom, valeur) => bloc("variable_mettre", { champs: { VAR: nom }, entrees: { VALEUR: valeur } });
export const ajouter = (nom, valeur) => bloc("variable_ajouter", { champs: { VAR: nom }, entrees: { VALEUR: valeur } });
export const repeter = (n, ...corps) => bloc("controle_repeter", { champs: { N: n }, entrees: { DO: suite(...corps) } });
export const tantQueNon = (cond, ...corps) => bloc("controle_jusqu_a", {
  entrees: { CONDITION: bloc("operateur_non", { entrees: { BOOL: cond } }), DO: suite(...corps) },
});
export const siSinon = (cond, faire, sinon) => bloc("controle_si_sinon", {
  entrees: { CONDITION: cond, DO: suite(...faire), ELSE: suite(...sinon) },
});
export const egal = (a, b) => bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: a, B: b } });
