/**
 * Générateur Blocs -> Python (pur JavaScript, sans dépendance à Blockly).
 *
 * Il ne parle qu'à une interface minimale que Blockly fournit déjà :
 *   bloc.type, bloc.getFieldValue(nom), bloc.getInputTargetBlock(nom), bloc.getNextBlock()
 * ce qui permet de le tester avec de faux blocs sous Node (tests/js).
 *
 * Le Python produit est exactement celui qu'un élève écrirait à la main :
 * il est ensuite exécuté par Pyodide, comme en mode Python.
 */

const INDENT = "    ";
const IDENTIFIANT = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MOTS_RESERVES = new Set([
  "for", "while", "if", "else", "in", "range", "True", "False", "None",
  "and", "or", "not", "def", "return", "import", "class", "pass",
]);
const OPERATEURS = new Set(["==", "!=", "<", "<=", ">", ">="]);

/** Un nom de variable valide en Python, sinon "n" (le nom attendu dans les niveaux). */
export function nomVariable(brut) {
  const s = String(brut ?? "").trim();
  return IDENTIFIANT.test(s) && !MOTS_RESERVES.has(s) ? s : "n";
}

function nombre(bloc, champ) {
  const v = Number(bloc.getFieldValue(champ));
  return Number.isFinite(v) ? String(Math.round(v)) : "0";
}

function entree(bloc, nom, defaut) {
  const cible = bloc.getInputTargetBlock(nom);
  return cible ? valeur(cible) : defaut;
}

/** Expression Python pour un bloc « valeur » (renvoie une chaîne). */
export function valeur(bloc) {
  switch (bloc.type) {
    case "valeur_nombre":
      return nombre(bloc, "N");
    case "valeur_texte":
      return JSON.stringify(String(bloc.getFieldValue("T") ?? ""));
    case "valeur_variable":
      return nomVariable(bloc.getFieldValue("VAR"));
    case "valeur_lire_carte":
      return "lire_pancarte()";
    case "valeur_lire_nombre":
      return "lire_nombre()";
    case "valeur_mesurer_hauteur":
      return "mesurer_hauteur()";
    case "valeur_devant_buisson":
      return "devant_est_buisson()";
    case "valeur_detecter_obstacle":
      return "detecter_obstacle()";
    case "operateur_non":
      return `not (${entree(bloc, "BOOL", "False")})`;
    case "valeur_plus":
      return `${entree(bloc, "A", "0")} + ${entree(bloc, "B", "0")}`;
    case "valeur_comparer": {
      const op = String(bloc.getFieldValue("OP"));
      if (!OPERATEURS.has(op)) throw new Error(`Opérateur inconnu : ${op}`);
      return `${entree(bloc, "A", "0")} ${op} ${entree(bloc, "B", "0")}`;
    }
    default:
      throw new Error(`Bloc inconnu dans le générateur : ${bloc.type}`);
  }
}

function corps(bloc, nomEntree, indent, lignes) {
  const premier = bloc.getInputTargetBlock(nomEntree);
  if (!premier) {
    lignes.push(INDENT.repeat(indent) + "pass");
    return;
  }
  pile(premier, indent, lignes);
}

function instruction(bloc, indent, lignes) {
  const p = INDENT.repeat(indent);
  switch (bloc.type) {
    case "lutin_avancer":
      lignes.push(p + "avancer()");
      return;
    case "lutin_reculer":
      lignes.push(p + "reculer()");
      return;
    case "lutin_sauter": {
      const h = bloc.getInputTargetBlock("HAUTEUR");
      lignes.push(p + (h ? `sauter(${valeur(h)})` : "sauter()"));
      return;
    }
    case "lutin_sauter_haut":
      lignes.push(p + "sauter_haut()");
      return;
    case "lutin_descendre": {
      const h = bloc.getInputTargetBlock("HAUTEUR");
      lignes.push(p + (h ? `descendre(${valeur(h)})` : "descendre()"));
      return;
    }
    case "lutin_couper":
      lignes.push(p + "couper()");
      return;
    case "lutin_coup":
      lignes.push(p + "coup()");
      return;
    case "lutin_droite":
      lignes.push(p + "droite()");
      return;
    case "lutin_gauche":
      lignes.push(p + "gauche()");
      return;
    case "lutin_tourner":
      lignes.push(p + "tourner()");
      return;
    case "lutin_tirer":
      lignes.push(p + `tirer(${entree(bloc, "DISTANCE", "1")})`);
      return;
    case "lutin_ouvrir":
      lignes.push(p + "ouvrir()");
      return;
    case "lutin_attendre":
      lignes.push(p + "attendre()");
      return;
    case "lutin_afficher": {
      const msg = bloc.getInputTargetBlock("MESSAGE");
      lignes.push(p + `print(${msg ? valeur(msg) : '""'})`);
      return;
    }
    case "controle_repeter": {
      const n = Math.max(0, Number(nombre(bloc, "N")));
      lignes.push(p + `for _ in range(${n}):`);
      corps(bloc, "DO", indent + 1, lignes);
      return;
    }
    case "controle_jusqu_a": {
      // « répéter jusqu'à C » : tant que non C. « répéter jusqu'à non X » s'écrit donc « tant que X ».
      const cond = bloc.getInputTargetBlock("CONDITION");
      let tantQue;
      if (cond && cond.type === "operateur_non") {
        tantQue = entree(cond, "BOOL", "False");
      } else {
        tantQue = `not (${cond ? valeur(cond) : "False"})`;
      }
      lignes.push(p + `while ${tantQue}:`);
      corps(bloc, "DO", indent + 1, lignes);
      return;
    }
    case "controle_si": {
      const cond = entree(bloc, "CONDITION", "False");
      lignes.push(p + `if ${cond}:`);
      corps(bloc, "DO", indent + 1, lignes);
      return;
    }
    case "controle_si_sinon": {
      const cond = entree(bloc, "CONDITION", "False");
      lignes.push(p + `if ${cond}:`);
      corps(bloc, "DO", indent + 1, lignes);
      lignes.push(p + "else:");
      corps(bloc, "ELSE", indent + 1, lignes);
      return;
    }
    case "variable_mettre": {
      const v = nomVariable(bloc.getFieldValue("VAR"));
      lignes.push(p + `${v} = ${entree(bloc, "VALEUR", "0")}`);
      return;
    }
    case "variable_ajouter": {
      const v = nomVariable(bloc.getFieldValue("VAR"));
      lignes.push(p + `${v} = ${v} + ${entree(bloc, "VALEUR", "0")}`);
      return;
    }
    default:
      throw new Error(`Bloc inconnu dans le générateur : ${bloc.type}`);
  }
}

function pile(premier, indent, lignes) {
  for (let bloc = premier; bloc; bloc = bloc.getNextBlock()) {
    instruction(bloc, indent, lignes);
  }
}

/** Bloc de départ, comme « quand le drapeau est cliqué » dans Scratch. */
export const EVENEMENT_DEPART = "evenement_quand_clique";

/**
 * Transforme les blocs « racine » en un programme Python.
 * Comme dans Scratch, seuls les blocs attachés à un chapeau « quand ▶ est cliqué » sont exécutés ;
 * les blocs détachés sont ignorés. Renvoie "" s'il n'y a aucun chapeau.
 */
export function blocsVersPython(blocsRacine) {
  const lignes = [];
  for (const racine of blocsRacine) {
    if (racine.type === EVENEMENT_DEPART) {
      pile(racine.getNextBlock(), 0, lignes);
    }
  }
  return lignes.join("\n");
}

/** Nombre de lignes utiles (même règle que le moteur Python). */
export function nombreDeLignes(code) {
  return code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length;
}
