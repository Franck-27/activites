// Mode Blocs : chaque niveau est résolu par le programme que l'élève construirait en blocs.
// Le générateur produit le Python, puis le moteur Python le joue sur 40 graines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { blocsVersPython, EVENEMENT_DEPART, nombreDeLignes } from "../../js/blocs/generator.js";
import { boiteOutils } from "../../js/blocs/blockly-setup.js";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));

function bloc(type, { champs = {}, entrees = {} } = {}) {
  return {
    type,
    getFieldValue: (nom) => champs[nom],
    getInputTargetBlock: (nom) => entrees[nom] ?? null,
    getNextBlock: () => null,
  };
}
/** Chaîne de blocs : renvoie le premier, les suivants sont reliés dans l'ordre. */
function suite(...blocs) {
  const copies = blocs.map((b) => ({ ...b }));
  copies.forEach((c, i) => { c.getNextBlock = () => copies[i + 1] ?? null; });
  return copies[0] ?? null;
}
const programme = (...blocs) => blocsVersPython([bloc(EVENEMENT_DEPART, {})].map((b) => ({ ...b, getNextBlock: () => suite(...blocs) })));

const nombre = (n) => bloc("valeur_nombre", { champs: { N: n } });
const variable = (nom) => bloc("valeur_variable", { champs: { VAR: nom } });
const avancer = () => bloc("lutin_avancer");
const ouvrir = () => bloc("lutin_ouvrir");
const coup = () => bloc("lutin_coup");
const couper = () => bloc("lutin_couper");
const tourner = () => bloc("lutin_tourner");
const grandSaut = () => bloc("lutin_sauter_haut");
const sauter = (h) => bloc("lutin_sauter", h ? { entrees: { HAUTEUR: h } } : {});
const tirer = (d) => bloc("lutin_tirer", { entrees: { DISTANCE: nombre(d) } });
const attendre = () => bloc("lutin_attendre");
const mesurer = () => bloc("valeur_mesurer_hauteur");
const lireNombre = () => bloc("valeur_lire_nombre");
const detecter = () => bloc("valeur_detecter_obstacle");
const mettre = (nom, valeur) => bloc("variable_mettre", { champs: { VAR: nom }, entrees: { VALEUR: valeur } });
const ajouter = (nom, valeur) => bloc("variable_ajouter", { champs: { VAR: nom }, entrees: { VALEUR: valeur } });
const repeter = (n, ...corps) => bloc("controle_repeter", { champs: { N: n }, entrees: { DO: suite(...corps) } });
const tantQueNon = (cond, ...corps) => bloc("controle_jusqu_a", {
  entrees: { CONDITION: bloc("operateur_non", { entrees: { BOOL: cond } }), DO: suite(...corps) },
});
const siSinon = (cond, faire, sinon) => bloc("controle_si_sinon", {
  entrees: { CONDITION: cond, DO: suite(...faire), ELSE: suite(...sinon) },
});
const egal = (a, b) => bloc("valeur_comparer", { champs: { OP: "==" }, entrees: { A: a, B: b } });

// Un programme par niveau, tel qu'un élève le construit avec les blocs Scratch.
const PROGRAMMES = {
  1: () => programme(repeter(13, avancer()), ouvrir()),
  2: () => programme(repeter(6, sauter(), avancer()), avancer(), repeter(7, coup(), avancer()), ouvrir()),
  3: () => programme(repeter(3, mettre("h", lireNombre()), avancer(), sauter(variable("h")), avancer(), avancer()), ouvrir()),
  4: () => programme(
    avancer(), grandSaut(), avancer(),
    repeter(5,
      mettre("hauteur", mesurer()),
      siSinon(egal(variable("hauteur"), nombre(0)), [attendre()],
        [siSinon(egal(variable("hauteur"), nombre(1)), [sauter()], [sauter(nombre(2))])]),
      avancer(), avancer()),
    ouvrir()),
  5: () => programme(mettre("i", nombre(0)), repeter(6, ajouter("i", nombre(1)), sauter(variable("i")), avancer(), avancer()), ouvrir()),
  6: () => programme(repeter(3, avancer(), mettre("h", mesurer()), sauter(variable("h")), avancer(), avancer()), ouvrir()),
  7: () => programme(avancer(), repeter(2, coup(), avancer(), mettre("h", mesurer()), sauter(variable("h")), avancer(), avancer()), ouvrir()),
  8: () => programme(tirer(3), tourner(), tirer(3), ouvrir()),
  9: () => programme(avancer(), tantQueNon(detecter(), couper(), avancer()), ouvrir()),
};

function jouerSur40Graines(code, niveauJson) {
  const script = `
import json, sys
sys.path.insert(0, sys.argv[1] + "/py")
from lutin import runner
niveau, code = sys.stdin.read().split("\\n", 1)
ok = []
for seed in range(1, 41):
    r = json.loads(runner.run(code, niveau, seed))
    ok.append(bool(r["gagne"]) and r["erreur"] is None)
print(json.dumps(ok))
`;
  const sortie = spawnSync("python3", ["-c", script, RACINE], {
    input: `${niveauJson}\n${code}`,
    encoding: "utf-8",
  });
  assert.equal(sortie.status, 0, sortie.stderr);
  return JSON.parse(sortie.stdout);
}

for (const [id, construire] of Object.entries(PROGRAMMES)) {
  test(`niveau ${id} : le programme en blocs gagne sur 40 graines`, () => {
    const brut = JSON.parse(readFileSync(`${RACINE}levels/level${id}.json`, "utf-8"));
    // Même règle que le mode Blocs de l'application : la limite Blocs remplace la limite Python.
    const niveauJson = JSON.stringify({ ...brut, max_lignes: brut.max_lignes_blocs ?? brut.max_lignes });
    const code = construire();
    assert.ok(code.trim(), "le générateur doit produire du code");
    const niveau = brut;
    const limite = niveau.max_lignes_blocs ?? niveau.max_lignes;
    if (limite) assert.ok(nombreDeLignes(code) <= limite, `${nombreDeLignes(code)} lignes pour une limite de ${limite}`);
    if (niveau.solution_blocs) {
      assert.equal(code, niveau.solution_blocs, "la solution Blocs du niveau doit être celle que le générateur produit");
    }
    const resultats = jouerSur40Graines(code, niveauJson);
    const echecs = resultats.map((ok, i) => (ok ? null : i + 1)).filter(Boolean);
    assert.deepEqual(echecs, [], `graines perdues avec ce programme :\n${code}`);
  });
}

test("niveau 4 : sauter_haut et detecter_obstacle sont traduits", () => {
  assert.equal(programme(grandSaut()), "sauter_haut()");
  assert.equal(programme(tantQueNon(detecter(), couper())), "while detecter_obstacle():\n    couper()");
});

test("chaque fonction d'un niveau a un bloc dans la boîte à outils", () => {
  const sansFonction = new Set(blocsDe(boiteOutils([])));
  for (const id of Object.keys(PROGRAMMES)) {
    const niveau = JSON.parse(readFileSync(`${RACINE}levels/level${id}.json`, "utf-8"));
    for (const fonction of niveau.fonctions_disponibles) {
      const avec = blocsDe(boiteOutils([fonction]));
      const ajoute = avec.filter((t) => !sansFonction.has(t));
      if (fonction === "print") continue;
      assert.ok(ajoute.length > 0, `niveau ${id} : aucun bloc pour ${fonction}()`);
    }
  }
});

function blocsDe(boite) {
  return boite.contents.flatMap((c) => c.contents.map((b) => b.type));
}
