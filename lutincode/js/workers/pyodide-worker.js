/*
 * Web Worker : charge Pyodide (CPython en WebAssembly) et exécute le programme de l'élève.
 * Le programme ne tourne jamais sur le thread principal : si il boucle, la page
 * l'arrête en terminant le worker (voir js/runner.js).
 *
 * Messages entrants : { id, action: "init" | "prepare" | "run", code?, levelJson, seed? }
 * Messages sortants : { id, ok: true, result } ou { id, ok: false, error }
 */

const PYODIDE_VERSION = "0.26.4";
const PYODIDE_INDEX = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const FICHIERS_MOTEUR = ["__init__.py", "engine.py", "errors.py", "levels.py", "runner.py"];

let pretPromesse = null;

async function charger() {
  importScripts(PYODIDE_INDEX + "pyodide.js");
  const py = await loadPyodide({ indexURL: PYODIDE_INDEX });
  py.FS.mkdirTree("/home/pyodide/lutin");
  for (const fichier of FICHIERS_MOTEUR) {
    const url = new URL(`../../py/lutin/${fichier}`, self.location);
    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error(`Fichier du moteur introuvable (${reponse.status}) : ${url.href}`);
    py.FS.writeFile(`/home/pyodide/lutin/${fichier}`, await reponse.text());
  }
  py.runPython("import sys\nsys.path.insert(0, '/home/pyodide')\nimport lutin.runner as runner");
  return py.globals.get("runner");
}

function pret() {
  if (!pretPromesse) {
    pretPromesse = charger().catch((err) => {
      pretPromesse = null; // permet de réessayer
      throw err;
    });
  }
  return pretPromesse;
}

self.onmessage = async (event) => {
  const { id, action, code, levelJson, seed } = event.data;
  try {
    const runner = await pret();
    if (action === "init") {
      self.postMessage({ id, ok: true, result: "pret" });
    } else if (action === "prepare") {
      self.postMessage({ id, ok: true, result: runner.prepare(levelJson, seed) });
    } else if (action === "run") {
      self.postMessage({ id, ok: true, result: runner.run(code, levelJson, seed) });
    } else {
      throw new Error(`Action inconnue : ${action}`);
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message ? err.message : err) });
  }
};
