"""
Génère des journaux d'actions réels (moteur Python) pour tester le rendu sans Pyodide.
Usage : python3 tests/e2e/make_fixtures.py
"""
import json
import pathlib
import sys

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))
from minecode import runner  # noqa: E402

SORTIE = RACINE / "tests" / "e2e" / "fixtures"
SORTIE.mkdir(parents=True, exist_ok=True)

for n, seed in [(2, 7), (4, 7), (6, 7), (7, 2), (10, 4)]:
    niv = json.loads((RACINE / "levels" / f"level{n}.json").read_text(encoding="utf-8"))
    res = json.loads(runner.run(niv["solution_exemple"], json.dumps(niv), seed))
    assert res["gagne"], (n, res["erreur"])
    fixture = {
        "niveau": n, "seed": seed, "titre": niv["titre"], "decor": niv["decor"],
        "grille_depart": res["grille_depart"], "evenements": res["evenements"],
        "etoiles": res["etoiles"],
    }
    (SORTIE / f"level{n}.json").write_text(json.dumps(fixture, ensure_ascii=False), encoding="utf-8")
    print("fixture", n, "événements:", len(res["evenements"]))
