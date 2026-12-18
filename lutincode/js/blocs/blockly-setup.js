/**
 * Mode Blocs : espace Blockly (fourni dans le dépôt, CDN en secours) et définition des blocs du jeu.
 *
 * Le rendu et le vocabulaire suivent Scratch : blocs en forme de puzzle, chapeau « quand ▶ est cliqué »,
 * conditions en hexagone, valeurs rondes, catégories et couleurs de Scratch 3.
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

// Couleurs des catégories Scratch 3 (français).
const COULEUR = {
  evenements: "#FFBF00",
  mouvement: "#4C97FF",
  apparence: "#9966FF",
  controle: "#FFAB19",
  capteurs: "#5CB1D6",
  operateurs: "#59C059",
  variables: "#FF8C1A",
};

const EVENEMENT_DEPART = "evenement_quand_clique";

const DEFINITIONS = [
  // --- Événements : le chapeau qui lance le programme ---
  {
    type: EVENEMENT_DEPART,
    message0: "quand ▶ est cliqué",
    hat: "cap",
    nextStatement: null,
    colour: COULEUR.evenements,
    tooltip: "Le programme commence ici. Seuls les blocs attachés à ce chapeau sont exécutés.",
  },

  // --- Mouvement : les actions du lutin ---
  { type: "lutin_avancer", message0: "avancer", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Avance d'une case vers la droite." },
  { type: "lutin_reculer", message0: "reculer", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Recule d'une case vers la gauche." },
  { type: "lutin_sauter_haut", message0: "grand saut", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Saut de 3 cases de haut, sans avancer." },
  {
    type: "lutin_sauter",
    message0: "sauter de %1 cases",
    args0: [{ type: "input_value", name: "HAUTEUR", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.mouvement,
    tooltip: "Saut vertical. Sans nombre, le lutin saute d'une case.",
  },
  {
    type: "lutin_descendre",
    message0: "descendre de %1 cases",
    args0: [{ type: "input_value", name: "HAUTEUR", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.mouvement,
    tooltip: "Descend verticalement. Sans nombre, une case.",
  },
  { type: "lutin_couper", message0: "couper le buisson", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Coupe le buisson juste devant." },
  { type: "lutin_coup", message0: "frapper (coup)", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Frappe ce qui est juste devant : un pot disparaît." },
  { type: "lutin_droite", message0: "aller à droite", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Se déplace d'une case vers la droite, sans changer de sens." },
  { type: "lutin_gauche", message0: "aller à gauche", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Se déplace d'une case vers la gauche, sans changer de sens." },
  { type: "lutin_tourner", message0: "tourner (changer de sens de tir)", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Change le sens de tir : droite, puis gauche, puis droite..." },
  {
    type: "lutin_tirer",
    message0: "tirer à %1 cases",
    args0: [{ type: "input_value", name: "DISTANCE", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.mouvement,
    tooltip: "Tire à cette distance, dans le sens courant. Touche un rocher ou fait exploser un bâton de dynamite.",
  },
  { type: "lutin_ouvrir", message0: "ouvrir le coffre", previousStatement: null, nextStatement: null, colour: COULEUR.mouvement, tooltip: "Ouvre le coffre à côté du lutin." },

  // --- Apparence : dire un message ---
  {
    type: "lutin_afficher",
    message0: "dire %1",
    args0: [{ type: "input_value", name: "MESSAGE", check: null }],
    previousStatement: null, nextStatement: null, colour: COULEUR.apparence,
    tooltip: "Écrit le message dans la console.",
  },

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
    type: "controle_jusqu_a",
    message0: "répéter jusqu'à %1 %2",
    args0: [
      { type: "input_value", name: "CONDITION", check: "Boolean" },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Répète les blocs à l'intérieur jusqu'à ce que la condition soit vraie.",
  },
  {
    type: "controle_si",
    message0: "si %1 alors %2",
    args0: [
      { type: "input_value", name: "CONDITION", check: "Boolean" },
      { type: "input_statement", name: "DO" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Fait les blocs à l'intérieur seulement si la condition est vraie.",
  },
  {
    type: "controle_si_sinon",
    message0: "si %1 alors %2 sinon %3",
    args0: [
      { type: "input_value", name: "CONDITION", check: "Boolean" },
      { type: "input_statement", name: "DO" },
      { type: "input_statement", name: "ELSE" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.controle,
    tooltip: "Choisit entre deux séries de blocs.",
  },
  { type: "lutin_attendre", message0: "attendre un tour", previousStatement: null, nextStatement: null, colour: COULEUR.controle, tooltip: "Reste sur place pendant un tour." },

  // --- Variables ---
  {
    type: "variable_mettre",
    inputsInline: true,
    message0: "mettre %1 à %2",
    args0: [
      { type: "field_input", name: "VAR", text: "n" },
      { type: "input_value", name: "VALEUR", check: null },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.variables,
    tooltip: "Range une valeur dans une variable.",
  },
  {
    type: "variable_ajouter",
    inputsInline: true,
    message0: "ajouter %1 à %2",
    args0: [
      { type: "input_value", name: "VALEUR", check: null },
      { type: "field_input", name: "VAR", text: "n" },
    ],
    previousStatement: null, nextStatement: null, colour: COULEUR.variables,
    tooltip: "Ajoute une valeur au contenu de la variable.",
  },
  { type: "valeur_variable", message0: "%1", args0: [{ type: "field_input", name: "VAR", text: "n" }], output: null, colour: COULEUR.variables, tooltip: "Lit le contenu d'une variable." },

  {
    type: "operateur_non",
    message0: "non %1",
    args0: [{ type: "input_value", name: "BOOL", check: "Boolean" }],
    output: "Boolean", inputsInline: true, colour: COULEUR.operateurs,
    tooltip: "Vrai si la condition est fausse.",
  },

  // --- Capteurs ---
  { type: "valeur_devant_buisson", message0: "buisson devant ?", output: "Boolean", colour: COULEUR.capteurs, tooltip: "Vrai si un buisson bloque le passage." },
  { type: "valeur_detecter_obstacle", message0: "obstacle devant ?", output: "Boolean", colour: COULEUR.capteurs, tooltip: "Vrai s'il y a un obstacle ou un trou juste devant le lutin." },
  { type: "valeur_mesurer_hauteur", message0: "hauteur devant", output: null, colour: COULEUR.capteurs, tooltip: "0 si la case devant est libre, 1 pour un bloc, 2 pour deux blocs empilés." },
  { type: "valeur_lire_carte", message0: "lire la pancarte", output: null, colour: COULEUR.capteurs, tooltip: "Renvoie la hauteur n de la pile de blocs." },
  { type: "valeur_lire_nombre", message0: "nombre lu sur la pancarte", output: null, colour: COULEUR.capteurs, tooltip: "Renvoie le nombre écrit sur la pancarte juste devant toi." },

  // --- Opérateurs ---
  { type: "valeur_nombre", message0: "%1", args0: [{ type: "field_number", name: "N", value: 1, precision: 1 }], output: null, colour: COULEUR.operateurs, tooltip: "Un nombre." },
  {
    type: "valeur_plus",
    inputsInline: true,
    message0: "%1 + %2",
    args0: [
      { type: "input_value", name: "A", check: null },
      { type: "input_value", name: "B", check: null },
    ],
    output: null, colour: COULEUR.operateurs, tooltip: "Addition.",
  },
  {
    type: "valeur_comparer",
    inputsInline: true,
    message0: "%1 %2 %3",
    args0: [
      { type: "input_value", name: "A", check: null },
      {
        type: "field_dropdown",
        name: "OP",
        options: [["=", "=="], ["<", "<"], [">", ">"]],
      },
      { type: "input_value", name: "B", check: null },
    ],
    output: "Boolean", colour: COULEUR.operateurs, tooltip: "Compare deux valeurs.",
  },
  { type: "valeur_texte", message0: "\"%1\"", args0: [{ type: "field_input", name: "T", text: "bonjour" }], output: null, colour: COULEUR.apparence, tooltip: "Un texte." },
];

// Blocs propres au jeu : ils n'apparaissent que si le niveau les donne (fonctions_disponibles).
// Les blocs de Scratch (événements, contrôle, variables, opérateurs) sont toujours là.
const FONCTION_DU_BLOC = {
  lutin_avancer: "avancer",
  lutin_reculer: "reculer",
  lutin_sauter: "sauter",
  lutin_descendre: "descendre",
  lutin_couper: "couper",
  lutin_ouvrir: "ouvrir",
  lutin_attendre: "attendre",
  lutin_afficher: "print",
  valeur_texte: "print",
  valeur_lire_carte: "lire_pancarte",
  valeur_lire_nombre: "lire_nombre",
  lutin_coup: "coup",
  lutin_droite: "droite",
  lutin_gauche: "gauche",
  lutin_tourner: "tourner",
  lutin_tirer: "tirer",
  valeur_mesurer_hauteur: "mesurer_hauteur",
  valeur_devant_buisson: "devant_est_buisson",
  lutin_sauter_haut: "sauter_haut",
  valeur_detecter_obstacle: "detecter_obstacle",
};

/** Boîte à outils Scratch. `fonctions` = liste du niveau ; null = tous les blocs. */
export function boiteOutils(fonctions = null) {
  const visible = (type) => !fonctions || !FONCTION_DU_BLOC[type] || fonctions.includes(FONCTION_DU_BLOC[type]);
  const categorie = (name, colour, types) => ({
    kind: "category",
    name,
    colour,
    contents: types.filter(visible).map((type) => ({ kind: "block", type })),
  });
  return {
    kind: "categoryToolbox",
    contents: [
      categorie("Événements", COULEUR.evenements, [EVENEMENT_DEPART]),
      categorie("Mouvement", COULEUR.mouvement, ["lutin_avancer", "lutin_reculer", "lutin_sauter", "lutin_sauter_haut", "lutin_descendre", "lutin_couper", "lutin_coup", "lutin_droite", "lutin_gauche", "lutin_tourner", "lutin_tirer", "lutin_ouvrir"]),
      categorie("Apparence", COULEUR.apparence, ["lutin_afficher", "valeur_texte"]),
      categorie("Contrôle", COULEUR.controle, ["controle_repeter", "controle_jusqu_a", "controle_si", "controle_si_sinon", "lutin_attendre"]),
      categorie("Capteurs", COULEUR.capteurs, ["valeur_devant_buisson", "valeur_detecter_obstacle", "valeur_mesurer_hauteur", "valeur_lire_carte", "valeur_lire_nombre"]),
      categorie("Opérateurs", COULEUR.operateurs, ["valeur_nombre", "valeur_plus", "valeur_comparer", "operateur_non"]),
      categorie("Variables", COULEUR.variables, ["variable_mettre", "variable_ajouter", "valeur_variable"]),
    ].filter((c) => c.contents.length > 0),
  };
}

// Programme de départ : un seul chapeau, prêt à recevoir des blocs (comme un nouveau projet Scratch).
const PROGRAMME_DEPART = {
  blocks: { languageVersion: 0, blocks: [{ type: EVENEMENT_DEPART, x: 40, y: 40 }] },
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
    renderer: "zelos",
    toolbox: boiteOutils(null),
    trashcan: true,
    grid: { spacing: 20, length: 3, snap: true },
    zoom: { controls: true, wheel: true, startScale: 0.9, maxScale: 1.6, minScale: 0.5 },
    move: { scrollbars: true, drag: true, wheel: true },
  });

  // Comme dans Scratch : le tiroir des blocs reste ouvert à côté de l'espace de travail,
  // qui se réduit au lieu d'être recouvert (autoClose faux => Blockly réserve la largeur du tiroir).
  const tiroir = espace.getFlyout(true);
  if (tiroir) tiroir.autoClose = false;
  // À l'ouverture d'une catégorie, on recentre les blocs déjà posés dans la zone restante
  // pour qu'ils ne soient pas cachés par le tiroir.
  espace.addChangeListener((evt) => {
    if (evt.type !== Blockly.Events.TOOLBOX_ITEM_SELECT) return;
    requestAnimationFrame(() => {
      espace.resize();
      espace.scrollCenter();
    });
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
      // Un brouillon ancien peut ne pas avoir de chapeau : on en remet un pour que le programme puisse partir.
      if (!espace.getTopBlocks(false).some((bloc) => bloc.type === EVENEMENT_DEPART)) {
        Blockly.serialization.blocks.append(structuredClone(PROGRAMME_DEPART.blocks.blocks[0]), espace);
      }
      surChangement(codeCourant());
    },
    vider() {
      espace.clear();
      Blockly.serialization.workspaces.load(structuredClone(PROGRAMME_DEPART), espace);
      surChangement(codeCourant());
    },
    redimensionner() {
      Blockly.svgResize(espace);
    },
    fixerFonctions(fonctions) {
      espace.updateToolbox(boiteOutils(fonctions));
    },
  };
}
