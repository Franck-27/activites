// Tests du générateur Blocs -> Python (node --test tests/js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { blocsVersPython, nomVariable, nombreDeLignes } from "../../js/blocs/generator.js";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const niveau = (n) => JSON.parse(readFileSync(path.join(racine, "levels", `level${n}.json`), "utf8"));

// Faux blocs : même interface que Blockly (type, getFieldValue, getInputTargetBlock, getNextBlock).
function bloc(type, { champs = {}, entrees = {}, suivant = null } = {}) {
  return {
    type,
    getFieldValue: (nom) => champs[nom],
    getInputTargetBlock: (nom) => entrees[nom] ?? null,
    getNextBlock: () => suivant,
  };
}
// Construit une suite de blocs liés par « suivant », dans l'ordre donné.
function suite(...blocs) {
  const copies = blocs.map((b) => ({ ...b }));
  copies.forEach((c, i) => {
    c.getNextBlock = () => copies[i + 1] ?? null;
  });
  return copies[0];
}
// Chapeau « quand ▶ est cliqué » posé sur une suite de blocs : le programme est exécuté à partir de lui.
const chapeau = (pile) => bloc("evenement_quand_clique", { suivant: pile });
// Programme complet : une suite de blocs sous un chapeau.
const programme = (...blocs) => blocsVersPython([chapeau(suite(...blocs))]);

const avancer = () => bloc("lutin_avancer");
const sauter = (h) => bloc("lutin_sauter", h === undefined ? {} : { entrees: { HAUTEUR: h } });
const ouvrir = () => bloc("lutin_ouvrir");
const nombre = (n) => bloc("valeur_nombre", { champs: { N: n } });
const variable = (nom) => bloc("valeur_variable", { champs: { VAR: nom } });

// Le Python généré à partir des blocs doit être celui de la solution de niveau.
const solution = (n) => niveau(n).solution_exemple;

test("nomVariable garde un identifiant valide, sinon n", () => {
  assert.equal(nomVariable("hauteur"), "hauteur");
  assert.equal(nomVariable("for"), "n");
  assert.equal(nomVariable("2x"), "n");
  assert.equal(nomVariable(""), "n");
});

test("sans chapeau « quand ▶ est cliqué », rien n'est exécuté", () => {
  assert.equal(blocsVersPython([suite(avancer(), ouvrir())]), "");
  assert.equal(blocsVersPython([]), "");
});

test("un bloc posé sous le chapeau est exécuté, dans l'ordre", () => {
  assert.equal(programme(avancer(), ouvrir()), "avancer()\nouvrir()");
});

test("niveau 1 : répéter 12 fois avancer, puis ouvrir", () => {
  const boucle = bloc("controle_repeter", { champs: { N: 12 }, entrees: { DO: suite(avancer()) } });
  assert.equal(programme(boucle, ouvrir()), solution(1));
});

test("niveau 2 : répéter 3 fois (sauter, avancer, avancer) puis ouvrir", () => {
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: { DO: suite(sauter(), avancer(), avancer()) },
  });
  assert.equal(programme(boucle, ouvrir()), solution(2));
});

test("niveau 4 : variable n = lire_pancarte(), puis sauter(n)", () => {
  const code = programme(
    bloc("variable_mettre", { champs: { VAR: "n" }, entrees: { VALEUR: bloc("valeur_lire_carte") } }),
    avancer(),
    avancer(),
    sauter(variable("n")),
    avancer(),
    avancer(),
    avancer(),
    ouvrir(),
  );
  assert.equal(code, solution(4));
});

test("niveau 5 : avancer, h = 1, pour 3 fois (sauter h, avancer, avancer, ajouter 1 à h), ouvrir", () => {
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: {
      DO: suite(
        sauter(variable("h")),
        avancer(),
        avancer(),
        bloc("variable_ajouter", { champs: { VAR: "h" }, entrees: { VALEUR: nombre(1) } }),
      ),
    },
  });
  const code = programme(
    avancer(),
    bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: nombre(1) } }),
    boucle,
    ouvrir(),
  );
  assert.equal(code, solution(5));
});

test("« ajouter 1 à h » donne h = h + 1", () => {
  const code = blocsVersPython([
    chapeau(bloc("variable_ajouter", { champs: { VAR: "h" }, entrees: { VALEUR: nombre(1) } })),
  ]);
  assert.equal(code, "h = h + 1");
});

test("niveau 6 : pour 4 fois avancer, h = hauteur devant, si h == 2 sauter(2), sinon si h == 3 sauter(3), sinon sauter(4)", () => {
  const boucle = bloc("controle_repeter", { champs: { N: 4 }, entrees: { DO: suite(avancer()) } });
  const mesure = bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: bloc("valeur_mesurer_hauteur") } });
  const egal = (v) => bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: variable("h"), B: nombre(v) } });
  const sinonSi = bloc("controle_si_sinon", {
    entrees: { CONDITION: egal(3), DO: suite(sauter(nombre(3))), ELSE: suite(sauter(nombre(4))) },
  });
  const si = bloc("controle_si_sinon", {
    entrees: { CONDITION: egal(2), DO: suite(sauter(nombre(2))), ELSE: suite(sinonSi) },
  });
  const code = programme(boucle, mesure, si, avancer(), avancer(), avancer(), ouvrir());
  assert.equal(code, niveau(6).solution_blocs);
  assert.ok(nombreDeLignes(code) <= niveau(6).max_lignes_blocs);
});

test("niveau 7 en blocs : pas de « sinon si », on imbrique « si … sinon » (12 lignes, limite 12)", () => {
  const h = () => variable("h");
  const dedans = (condition, alors, sinon) =>
    bloc("controle_si_sinon", { entrees: { CONDITION: condition, DO: suite(...alors), ELSE: suite(...sinon) } });
  const egal = (valeur) => bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: h(), B: nombre(valeur) } });
  const boucle = bloc("controle_repeter", {
    champs: { N: 9 },
    entrees: {
      DO: suite(
        bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: bloc("valeur_mesurer_hauteur") } }),
        dedans(egal(0), [avancer()], [dedans(egal(1), [sauter(), avancer()], [sauter(nombre(2)), avancer()])]),
      ),
    },
  });
  const code = programme(boucle, ouvrir());
  assert.equal(
    code,
    [
      "for _ in range(9):",
      "    h = mesurer_hauteur()",
      "    if h == 0:",
      "        avancer()",
      "    else:",
      "        if h == 1:",
      "            sauter()",
      "            avancer()",
      "        else:",
      "            sauter(2)",
      "            avancer()",
      "ouvrir()",
    ].join("\n"),
  );
  assert.ok(nombreDeLignes(code) <= niveau(7).max_lignes);
});

// Scratch n'a pas de boucle « pour » : on utilise une variable, « répéter jusqu'à » et « ajouter 1 à i ».
function compteur(depart, fin, dedans) {
  return [
    bloc("variable_mettre", { champs: { VAR: "i" }, entrees: { VALEUR: nombre(depart) } }),
    bloc("controle_jusqu_a", {
      entrees: {
        CONDITION: bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: variable("i"), B: nombre(fin) } }),
        DO: suite(...dedans(), avancer(), avancer(), bloc("variable_ajouter", { champs: { VAR: "i" }, entrees: { VALEUR: nombre(1) } })),
      },
    }),
  ];
}

test("niveau 8 en blocs : i = 0, répéter jusqu'à i = 4 (sauter i + 1, avancer, avancer, ajouter 1 à i), ouvrir", () => {
  const plusUn = bloc("valeur_plus", { entrees: { A: variable("i"), B: nombre(1) } });
  const code = programme(...compteur(0, 4, () => [sauter(plusUn)]), ouvrir());
  assert.equal(code, niveau(8).solution_blocs);
  assert.ok(nombreDeLignes(code) <= niveau(8).max_lignes_blocs);
});

test("niveau 9 en blocs : i = 2, répéter jusqu'à i = 6 (sauter i, avancer, avancer, ajouter 1 à i), ouvrir", () => {
  const code = programme(...compteur(2, 6, () => [sauter(variable("i"))]), ouvrir());
  assert.equal(code, niveau(9).solution_blocs);
  assert.ok(nombreDeLignes(code) <= niveau(9).max_lignes_blocs);
});

test("niveau 10 : pour 3 fois couper, avancer ; ouvrir", () => {
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: { DO: suite(bloc("lutin_couper"), avancer()) },
  });
  assert.equal(programme(boucle, ouvrir()), solution(10));
});

test("niveau 11 : répéter jusqu'à non (buisson devant ?) : couper, avancer", () => {
  const boucle = bloc("controle_jusqu_a", {
    entrees: {
      CONDITION: bloc("operateur_non", { entrees: { BOOL: bloc("valeur_devant_buisson") } }),
      DO: suite(bloc("lutin_couper"), avancer()),
    },
  });
  const code = programme(
    bloc("variable_mettre", { champs: { VAR: "n" }, entrees: { VALEUR: bloc("valeur_lire_carte") } }),
    avancer(),
    sauter(variable("n")),
    avancer(),
    avancer(),
    avancer(),
    boucle,
    ouvrir(),
  );
  assert.match(code, /while devant_est_buisson\(\):\n    couper\(\)\n    avancer\(\)/);
  assert.equal(code, solution(11));
});

test("« répéter jusqu'à C » sans « non » devient while not (C)", () => {
  const boucle = bloc("controle_jusqu_a", {
    entrees: { CONDITION: bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: variable("h"), B: nombre(0) } }), DO: suite(avancer()) },
  });
  assert.equal(programme(boucle), "while not (h == 0):\n    avancer()");
});

test("« non » seul : not (C) ; sans condition : not (False)", () => {
  const code = programme(bloc("controle_si", { entrees: { CONDITION: bloc("operateur_non", { entrees: { BOOL: bloc("valeur_devant_buisson") } }) } }));
  assert.equal(code, "if not (devant_est_buisson()):\n    pass");
});

test("valeur « hauteur devant » : mesurer_hauteur()", () => {
  const code = programme(bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: bloc("valeur_mesurer_hauteur") } }));
  assert.equal(code, "h = mesurer_hauteur()");
});

test("« dire » écrit un message avec print", () => {
  const code = programme(bloc("lutin_afficher", { entrees: { MESSAGE: bloc("valeur_texte", { champs: { T: "bonjour" } }) } }));
  assert.equal(code, 'print("bonjour")');
});

test("corps vide : pass, et entrée manquante : valeur par défaut", () => {
  const code = programme(bloc("controle_repeter", { champs: { N: 2 } }), bloc("lutin_sauter"));
  assert.equal(code, "for _ in range(2):\n    pass\nsauter()");
});

test("opérateur de comparaison refusé s'il n'est pas dans la liste", () => {
  const cond = bloc("valeur_comparer", { champs: { OP: "; drop" }, entrees: {} });
  assert.throws(() => programme(bloc("controle_si", { entrees: { CONDITION: cond } })));
});
