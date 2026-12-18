// Mode Blocs : générateur (Blocs -> Python), programmes de chaque niveau, boîte à outils.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { nombreDeLignes } from "../../js/blocs/generator.js";
import { boiteOutils } from "../../js/blocs/blockly-setup.js";
import * as b from "./blocs_aide.mjs";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));

// --- Le générateur -----------------------------------------------------------

test("niveau 8 (rochers et dynamite) : tirer(3), tourner, tirer(3), ouvrir", () => {
  assert.equal(b.programme(b.tirer(3), b.tourner(), b.tirer(3), b.ouvrir()), "tirer(3)\ntourner()\ntirer(3)\nouvrir()");
});

test("frapper, avancer et tourner sont traduits en appels de fonctions", () => {
  assert.equal(b.programme(b.coup(), b.avancer(), b.tourner()), "coup()\navancer()\ntourner()");
});

test("lire_nombre() se range dans une variable, puis sert de hauteur à sauter", () => {
  assert.equal(
    b.programme(b.mettre("h", b.lireNombre()), b.sauter(b.variable("h"))),
    "h = lire_nombre()\nsauter(h)",
  );
});

test("sauter_haut et detecter_obstacle sont traduits", () => {
  assert.equal(b.programme(b.grandSaut()), "sauter_haut()");
  assert.equal(b.programme(b.tantQueNon(b.detecter(), b.couper())), "while detecter_obstacle():\n    couper()");
});

// --- Chaque niveau, joué en blocs sur 40 graines -------------------------------

const PROGRAMMES = {
  1: () => b.programme(b.repeter(13, b.avancer()), b.ouvrir()),
  2: () => b.programme(b.repeter(6, b.sauter(), b.avancer()), b.avancer(), b.repeter(7, b.coup(), b.avancer()), b.ouvrir()),
  3: () => b.programme(b.repeter(3, b.mettre("h", b.lireNombre()), b.avancer(), b.sauter(b.variable("h")), b.avancer(), b.avancer()), b.ouvrir()),
  4: () => b.programme(
    b.avancer(), b.grandSaut(), b.avancer(),
    b.repeter(5,
      b.mettre("hauteur", b.mesurer()),
      b.siSinon(b.egal(b.variable("hauteur"), b.nombre(0)), [b.attendre()],
        [b.siSinon(b.egal(b.variable("hauteur"), b.nombre(1)), [b.sauter()], [b.sauter(b.nombre(2))])]),
      b.avancer(), b.avancer()),
    b.ouvrir()),
  5: () => b.programme(b.mettre("i", b.nombre(0)), b.repeter(6, b.ajouter("i", b.nombre(1)), b.sauter(b.variable("i")), b.avancer(), b.avancer()), b.ouvrir()),
  6: () => b.programme(b.repeter(3, b.avancer(), b.mettre("h", b.mesurer()), b.sauter(b.variable("h")), b.avancer(), b.avancer()), b.ouvrir()),
  7: () => b.programme(b.avancer(), b.repeter(2, b.coup(), b.avancer(), b.mettre("h", b.mesurer()), b.sauter(b.variable("h")), b.avancer(), b.avancer()), b.ouvrir()),
  8: () => b.programme(b.tirer(3), b.tourner(), b.tirer(3), b.ouvrir()),
  9: () => b.programme(b.avancer(), b.tantQueNon(b.detecter(), b.couper(), b.avancer()), b.ouvrir()),
  10: () => b.programme(b.avancer(), b.repeter(2, b.sauter(b.mesurer()), b.avancer(), b.avancer()), b.avancer(), b.ouvrir()),
  11: () => b.programme(b.avancer(), b.repeter(3, b.sauter(b.mesurer()), b.avancer(), b.avancer()), b.avancer(), b.ouvrir()),
};

/** Joue le code sur les 40 graines avec le moteur Python. Renvoie la liste des graines perdues. */
function grainesPerdues(code, niveauJson) {
  const script = `
import json, sys
sys.path.insert(0, sys.argv[1] + "/py")
from minecode import runner
niveau, code = sys.stdin.read().split("\\n", 1)
perdues = []
for seed in range(1, 41):
    r = json.loads(runner.run(code, niveau, seed))
    if not (r["gagne"] and r["erreur"] is None):
        perdues.append(seed)
print(json.dumps(perdues))
`;
  const sortie = spawnSync("python3", ["-c", script, RACINE], { input: `${niveauJson}\n${code}`, encoding: "utf-8" });
  assert.equal(sortie.status, 0, sortie.stderr);
  return JSON.parse(sortie.stdout);
}

for (const [id, construire] of Object.entries(PROGRAMMES)) {
  test(`niveau ${id} : le programme en blocs gagne sur 40 graines`, () => {
    const brut = JSON.parse(readFileSync(`${RACINE}levels/level${id}.json`, "utf-8"));
    const code = construire();
    // Même règle que le mode Blocs de l'application : la limite Blocs remplace la limite Python.
    const limite = brut.max_lignes_blocs ?? brut.max_lignes;
    if (limite) assert.ok(nombreDeLignes(code) <= limite, `${nombreDeLignes(code)} lignes pour une limite de ${limite}`);
    if (brut.solution_blocs) assert.equal(code, brut.solution_blocs, "la solution Blocs doit être celle que le générateur produit");
    const niveauJson = JSON.stringify({ ...brut, max_lignes: limite });
    const perdues = grainesPerdues(code, niveauJson);
    assert.deepEqual(perdues, [], `graines perdues avec ce programme :\n${code}`);
  });
}

// --- La boîte à outils -----------------------------------------------------------

function typesDeBlocs(boite) {
  return boite.contents.flatMap((c) => c.contents.map((x) => x.type));
}

test("chaque fonction d'un niveau a un bloc dans la boîte à outils", () => {
  const sansFonction = new Set(typesDeBlocs(boiteOutils([])));
  for (const id of Object.keys(PROGRAMMES)) {
    const niveau = JSON.parse(readFileSync(`${RACINE}levels/level${id}.json`, "utf-8"));
    for (const fonction of niveau.fonctions_disponibles) {
      if (fonction === "print") continue;
      const ajoute = typesDeBlocs(boiteOutils([fonction])).filter((t) => !sansFonction.has(t));
      assert.ok(ajoute.length > 0, `niveau ${id} : aucun bloc pour ${fonction}()`);
    }
  }
});
