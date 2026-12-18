/*
 * Web Worker : charge Pyodide (CPython en WebAssembly) et exécute le programme de l'élève.
 * Le programme ne tourne jamais sur le thread principal : si il boucle, la page
 * l'arrête en terminant le worker (voir js/runner.js).
 *
 * Messages entrants : { id, action: "init" | "prepare" | "run", code?, levelJson, seed? }
 * Messages sortants : { id, ok: true, result } ou { id, ok: false, error }
 */

const PYODIDE_VERSION = "0.26.4";
// Pyodide est fourni dans le dépôt (minecode/vendor/pyodide/) : le jeu n'a pas besoin de site externe.
// Le CDN ne sert qu'en secours si ce dossier est absent.
const PYODIDE_LOCAL = new URL("../../vendor/pyodide/", self.location).href;
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const FICHIERS_MOTEUR = ["__init__.py", "engine.py", "errors.py", "levels.py", "runner.py"];

let pretPromesse = null;

async function charger() {
  let indexURL = PYODIDE_LOCAL;
  try {
    importScripts(indexURL + "pyodide.js");
  } catch (errLocal) {
    indexURL = PYODIDE_CDN;
    importScripts(indexURL + "pyodide.js");
  }
  const py = await loadPyodide({ indexURL });
  py.FS.mkdirTree("/home/pyodide/minecode");
  for (const fichier of FICHIERS_MOTEUR) {
    const url = new URL(`../../py/minecode/${fichier}`, self.location);
    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error(`Fichier du moteur introuvable (${reponse.status}) : ${url.href}`);
    py.FS.writeFile(`/home/pyodide/minecode/${fichier}`, await reponse.text());
  }
  py.runPython("import sys\nsys.path.insert(0, '/home/pyodide')\nimport minecode.runner as runner");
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
