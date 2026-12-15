/**
 * Mode Blocs : espace Blockly (fourni dans le dépôt, CDN en secours) et définition des blocs du jeu.
 *
 * Les blocs produisent du Python via js/blocs/generator.js : c'est ce Python
 * qui est exécuté par Pyodide, exactement comme en mode Python.
 */

import { blocsVersPython } from "./generator.js";

const BLOCKLY_VERSION = "11.2.2";
// Blockly est fourni dans le dépôt (lutincode/vendor/blockly/) : le jeu n'a pas besoin de site externe.
// Le CDN ne sert qu'en secours si ce fichier est absent.
const BLOCKLY_LOCAL = new URL("../../vendor/blockly/blockly.min.js", import.meta.url).href;
const BLOCKLY_CDN = `https://cdn.jsdelivr.net/npm/blockly@${BLOCKLY_VERSION}/blockly.min.js`;

const COULEUR = {
  lutin: "#2a9d8f",
  controle: "#f4a261",
  variable: "#7b61ff",
  valeur: "#e76f51",
  affichage: "#4cc9f0",
};

const DEFINITIONS = [
  // --- Actions du lutin ---
  { type: "lutin_avancer", message0: "avancer", previousStatement: null, nextStatement: null, colour: COULEUR.lutin, tooltip: "Avance d'une case vers la droite." },
  { type: "lutin_reculer", message0: "reculer", previousStatement: null, nextStatement: null, colour: COULEUR.lutin, tooltip: "Recule d'une case vers la gauche." },
  {
    type: "lutin_sauter",
    message0: "sauter de %1 cases",
    args0: [{ type: "input_value", name: "HAUTEUR", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.lutin,
    tooltip: "Saut vertical. Sans nombre, le lutin saute d'une case.",
  },
  {
    type: "lutin_descendre",
    message0: "descendre de %1 cases",
    args0: [{ type: "input_value", name: "HAUTEUR", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.lutin,
    tooltip: "Descend verticalement. Sans nombre, une case.",
  },
  { type: "lutin_detruire", message0: "détruire la guirlande", previousStatement: null, nextStatement: null, colour: COULEUR.lutin, tooltip: "Détruit la guirlande juste devant." },
  { type: "lutin_ouvrir", message0: "ouvrir le coffre", previousStatement: null, nextStatement: null, colour: COULEUR.lutin, tooltip: "Ouvre le coffre à côté du lutin." },
  { type: "lutin_attendre", message0: "attendre", previousStatement: null, nextStatement: null, colour: COULEUR.lutin, tooltip: "Une pause d'une image." },

  // --- Contrôle ---
  {
    type: "controle_repeter",
    message0: "répéter %1 fois %2",
    args0: [
      { type: "field_number", name: "N", value: 3, min: 0, max: 50, precision: 1 },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Répète les blocs à l'intérieur un nombre de fois donné.",
  },
  {
    type: "controle_repeter_avec",
    message0: "répéter avec %1 de %2 à %3 (exclu) %4",
    args0: [
      { type: "field_input", name: "VAR", text: "i" },
      { type: "field_number", name: "DEBUT", value: 1, min: 0, max: 50, precision: 1 },
      { type: "field_number", name: "FIN", value: 5, min: 0, max: 50, precision: 1 },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Compte i de la première valeur jusqu'à la seconde (non comprise).",
  },
  {
    type: "controle_tant_que",
    message0: "tant que %1 %2",
    args0: [
      { type: "input_value", name: "CONDITION", check: null },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Répète tant que la condition est vraie.",
  },
  {
    type: "controle_si",
    message0: "si %1 alors %2",
    args0: [
      { type: "input_value", name: "CONDITION", check: null },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Fait les blocs à l'intérieur seulement si la condition est vraie.",
  },
  {
    type: "controle_si_sinon",
    message0: "si %1 alors %2 sinon %3",
    args0: [
      { type: "input_value", name: "CONDITION", check: null },
      { type: "input_statement", name: "DO" },
      { type: "input_statement", name: "ELSE" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Choisit entre deux séries de blocs.",
  },

  // --- Variables ---
  {
    type: "variable_mettre",
    message0: "mettre %1 à %2",
    args0: [
      { type: "field_input", name: "VAR", text: "n" },
      { type: "input_value", name: "VALEUR", check: null },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.variable,
    tooltip: "Range une valeur dans une variable.",
  },
  { type: "valeur_variable", message0: "%1", args0: [{ type: "field_input", name: "VAR", text: "n" }], output: null, colour: COULEUR.variable, tooltip: "Lit le contenu d'une variable." },
  { type: "valeur_lire_carte", message0: "lire la pancarte", output: null, colour: COULEUR.variable, tooltip: "Renvoie la hauteur n de la pile de paquets." },
  { type: "valeur_lire_panneau", message0: "lire le panneau", output: null, colour: COULEUR.variable, tooltip: "Renvoie \"haut\" ou \"bas\"." },

  // --- Valeurs et conditions ---
  { type: "valeur_nombre", message0: "%1", args0: [{ type: "field_number", name: "N", value: 1, precision: 1 }], output: null, colour: COULEUR.valeur, tooltip: "Un nombre." },
  { type: "valeur_texte", message0: "\"%1\"", args0: [{ type: "field_input", name: "T", text: "haut" }], output: null, colour: COULEUR.valeur, tooltip: "Un texte." },
  {
    type: "valeur_plus",
    message0: "%1 + %2",
    args0: [
      { type: "input_value", name: "A", check: null },
      { type: "input_value", name: "B", check: null },
    ],
    output: null, colour: COULEUR.valeur, tooltip: "Addition.",
  },
  {
    type: "valeur_comparer",
    message0: "%1 %2 %3",
    args0: [
      { type: "input_value", name: "A", check: null },
      {
        type: "field_dropdown",
        name: "OP",
        options: [["=", "=="], ["≠", "!="], ["<", "<"], ["≤", "<="], [">", ">"], ["≥", ">="]],
      },
      { type: "input_value", name: "B", check: null },
    ],
    output: null, colour: COULEUR.valeur, tooltip: "Compare deux valeurs.",
  },
  { type: "valeur_devant_guirlande", message0: "guirlande devant ?", output: null, colour: COULEUR.valeur, tooltip: "Vrai si une guirlande bloque le passage." },
  { type: "valeur_mesurer_hauteur", message0: "hauteur devant", output: null, colour: COULEUR.variable, tooltip: "0 si la case devant est libre, 1 pour un bloc, 2 pour deux blocs empilés." },

  // --- Affichage ---
  {
    type: "lutin_afficher",
    message0: "afficher %1",
    args0: [{ type: "input_value", name: "MESSAGE", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.affichage,
    tooltip: "Écrit un message dans la console.",
  },
];

const BOITE_A_OUTILS = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category", name: "Lutin", colour: COULEUR.lutin,
      contents: ["lutin_avancer", "lutin_reculer", "lutin_sauter", "lutin_descendre", "lutin_detruire", "lutin_ouvrir", "lutin_attendre"].map((type) => ({ kind: "block", type })),
    },
    {
      kind: "category", name: "Répéter et si", colour: COULEUR.controle,
      contents: ["controle_repeter", "controle_repeter_avec", "controle_tant_que", "controle_si", "controle_si_sinon"].map((type) => ({ kind: "block", type })),
    },
    {
      kind: "category", name: "Variables", colour: COULEUR.variable,
      contents: ["variable_mettre", "valeur_variable", "valeur_lire_carte", "valeur_lire_panneau", "valeur_mesurer_hauteur"].map((type) => ({ kind: "block", type })),
    },
    {
      kind: "category", name: "Valeurs", colour: COULEUR.valeur,
      contents: ["valeur_nombre", "valeur_texte", "valeur_plus", "valeur_comparer", "valeur_devant_guirlande"].map((type) => ({ kind: "block", type })),
    },
    {
      kind: "category", name: "Afficher", colour: COULEUR.affichage,
      contents: [{ kind: "block", type: "lutin_afficher" }],
    },
  ],
};

let blocklyPromesse = null;

function chargerScript(url) {
  return new Promise((resoudre, rejeter) => {
    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.onload = () => resoudre();
    script.onerror = () => rejeter(new Error(`Impossible de charger ${url}`));
    document.head.appendChild(script);
  });
}

/** Charge Blockly une seule fois. Lève une erreur explicite si le réseau bloque. */
export function chargerBlockly() {
  if (!blocklyPromesse) {
    blocklyPromesse = (async () => {
      if (!window.Blockly) {
        try {
          await chargerScript(BLOCKLY_LOCAL);
        } catch (errLocal) {
          await chargerScript(BLOCKLY_CDN);
        }
      }
      if (!window.Blockly || !window.Blockly.defineBlocksWithJsonArray) {
        throw new Error("Blockly n'a pas pu être initialisé.");
      }
      window.Blockly.defineBlocksWithJsonArray(DEFINITIONS);
      return window.Blockly;
    })().catch((err) => {
      blocklyPromesse = null;
      throw new Error(
        "Impossible de charger l'éditeur de blocs. Vérifie ta connexion internet, puis réessaie. " +
          `(${err.message})`
      );
    });
  }
  return blocklyPromesse;
}

/**
 * Crée l'éditeur de blocs dans `conteneur`.
 * `surChangement(code)` reçoit le Python généré à chaque modification.
 */
export async function creerEditeurBlocs(conteneur, { surChangement = () => {} } = {}) {
  const Blockly = await chargerBlockly();
  const espace = Blockly.inject(conteneur, {
    // Images et sons de Blockly (zoom, corbeille) : pris dans le dépôt, pas sur un site externe.
    media: new URL("../../vendor/blockly/media/", import.meta.url).href,
    toolbox: BOITE_A_OUTILS,
    trashcan: true,
    grid: { spacing: 20, length: 3, snap: true },
    zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 1.6, minScale: 0.5 },
    move: { scrollbars: true, drag: true, wheel: true },
  });

  const codeCourant = () => blocsVersPython(espace.getTopBlocks(true));
  espace.addChangeListener((evt) => {
    if (evt.isUiEvent) return;
    surChangement(codeCourant());
  });

  return {
    code: codeCourant,
    sauvegarder() {
      return JSON.stringify(Blockly.serialization.workspaces.save(espace));
    },
    charger(json) {
      espace.clear();
      Blockly.serialization.workspaces.load(JSON.parse(json), espace);
      surChangement(codeCourant());
    },
    vider() {
      espace.clear();
      surChangement("");
    },
    redimensionner() {
      Blockly.svgResize(espace);
    },
  };
}
