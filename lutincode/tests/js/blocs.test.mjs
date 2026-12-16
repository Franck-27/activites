// Tests du générateur Blocs -> Python (node --test tests/js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { blocsVersPython, nomVariable } from "../../js/blocs/generator.js";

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
const avancer = () => bloc("lutin_avancer");
const sauter = (h) => bloc("lutin_sauter", h === undefined ? {} : { entrees: { HAUTEUR: h } });
const ouvrir = () => bloc("lutin_ouvrir");
const nombre = (n) => bloc("valeur_nombre", { champs: { N: n } });

// Équivalence : le Python généré à partir des blocs doit être celui des solutions de niveau.
function lignesSolution(n) {
  return niveau(n).solution_exemple;
}

test("nomVariable garde un identifiant valide, sinon n", () => {
  assert.equal(nomVariable("hauteur"), "hauteur");
  assert.equal(nomVariable("for"), "n");
  assert.equal(nomVariable("2x"), "n");
  assert.equal(nomVariable(""), "n");
});

test("niveau 2 : répéter 3 fois (sauter, avancer, avancer) puis ouvrir", () => {
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: { DO: suite(sauter(), avancer(), avancer()) },
  });
  const code = blocsVersPython([suite(boucle, ouvrir())]);
  assert.equal(code, lignesSolution(2));
});

test("niveau 4 : variable n = lire_pancarte(), puis sauter(n)", () => {
  const code = blocsVersPython([
    suite(
      bloc("variable_mettre", { champs: { VAR: "n" }, entrees: { VALEUR: bloc("valeur_lire_carte") } }),
      avancer(),
      avancer(),
      sauter(bloc("valeur_variable", { champs: { VAR: "n" } })),
      avancer(),
      avancer(),
      avancer(),
      ouvrir(),
    ),
  ]);
  assert.equal(code, lignesSolution(4));
});

test("niveau 6 : pour 4 fois avancer, h = hauteur devant, si h == 2 sauter(2) sinon sauter(4)", () => {
  const boucle = bloc("controle_repeter", { champs: { N: 4 }, entrees: { DO: suite(avancer()) } });
  const mesure = bloc("variable_mettre", {
    champs: { VAR: "h" },
    entrees: { VALEUR: bloc("valeur_mesurer_hauteur") },
  });
  const cond = bloc("valeur_comparer", {
    champs: { OP: "==" },
    entrees: {
      A: bloc("valeur_variable", { champs: { VAR: "h" } }),
      B: nombre(2),
    },
  });
  const si = bloc("controle_si_sinon", {
    entrees: {
      CONDITION: cond,
      DO: suite(sauter(nombre(2))),
      ELSE: suite(sauter(nombre(4))),
    },
  });
  const code = blocsVersPython([suite(boucle, mesure, si, avancer(), avancer(), avancer(), ouvrir())]);
  assert.equal(code, lignesSolution(6));
});

test("niveau 10 : pour 3 fois couper, avancer ; ouvrir", () => {
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: { DO: suite(bloc("lutin_couper"), avancer()) },
  });
  const code = blocsVersPython([suite(boucle, ouvrir())]);
  assert.equal(code, lignesSolution(10));
});

test("niveau 11 : tant que devant_est_buisson() : couper, avancer", () => {
  const boucle = bloc("controle_tant_que", {
    entrees: {
      CONDITION: bloc("valeur_devant_buisson"),
      DO: suite(bloc("lutin_couper"), avancer()),
    },
  });
  const code = blocsVersPython([bloc("lutin_avancer"), boucle, bloc("lutin_ouvrir")]);
  assert.match(code, /while devant_est_buisson\(\):\n    couper\(\)\n    avancer\(\)/);
});

test("valeur « hauteur devant » : mesurer_hauteur()", () => {
  const code = blocsVersPython([bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: bloc("valeur_mesurer_hauteur") } })]);
  assert.equal(code, "h = mesurer_hauteur()");
});

test("corps vide : pass, et entrée manquante : valeur par défaut", () => {
  const code = blocsVersPython([
    bloc("controle_repeter", { champs: { N: 2 } }),
    bloc("lutin_sauter"),
  ]);
  assert.equal(code, "for _ in range(2):\n    pass\nsauter()");
});

test("espace de travail vide : programme vide", () => {
  assert.equal(blocsVersPython([]), "");
});

test("opérateur de comparaison refusé s'il n'est pas dans la liste", () => {
  const cond = bloc("valeur_comparer", { champs: { OP: "; drop" }, entrees: {} });
  assert.throws(() => blocsVersPython([bloc("controle_si", { entrees: { CONDITION: cond } })]));
});

test("boucle avec compteur : for i in range(a, b) et sauter(i + 1)", () => {
  const plusUn = bloc("valeur_plus", {
    entrees: { A: bloc("valeur_variable", { champs: { VAR: "i" } }), B: nombre(1) },
  });
  const boucle = bloc("controle_repeter_avec", {
    champs: { VAR: "i", DEBUT: 0, FIN: 4 },
    entrees: { DO: suite(sauter(plusUn), avancer(), avancer()) },
  });
  const code = blocsVersPython([suite(boucle, ouvrir())]);
  assert.equal(code, lignesSolution(8));
});

test("niveau 5 : avancer, h = 1, pour 3 fois (sauter h, avancer, avancer, h = h + 1), ouvrir", () => {
  const h = () => bloc("valeur_variable", { champs: { VAR: "h" } });
  const boucle = bloc("controle_repeter", {
    champs: { N: 3 },
    entrees: {
      DO: suite(
        sauter(h()),
        avancer(),
        avancer(),
        bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: bloc("valeur_plus", { entrees: { A: h(), B: nombre(1) } }) } }),
      ),
    },
  });
  const code = blocsVersPython([
    suite(avancer(), bloc("variable_mettre", { champs: { VAR: "h" }, entrees: { VALEUR: nombre(1) } }), boucle, ouvrir()),
  ]);
  assert.equal(code, lignesSolution(5));
});
