/**
 * Pont entre la page et le Web Worker Pyodide.
 *
 * - Le chargement de Python est lent (plusieurs secondes) : il est signalé à l'écran.
 * - Chaque exécution a un délai maximal (10 s). Au-delà, le worker est arrêté
 *   (terminate) et recréé : c'est ce qui interrompt les boucles infinies.
 * - Si le réseau empêche de charger Python, l'erreur est explicite et réessayable.
 */

export const DELAI_EXECUTION_MS = 10000;

export class ErreurPython extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // "reseau" | "timeout" | "arret" | "interne"
  }
}

const MESSAGE_RESEAU =
  "Impossible de charger Python (Pyodide). Vérifie ta connexion internet, puis réessaie.";

export class PythonRunner {
  constructor({ onStatus = () => {} } = {}) {
    this.onStatus = onStatus;
    this.worker = null;
    this.pending = new Map();
    this.prochainId = 1;
    this.pretPromesse = null;
  }

  _creerWorker() {
    const worker = new Worker(new URL("./workers/pyodide-worker.js", import.meta.url));
    worker.onmessage = (event) => {
      const { id, ok, result, error } = event.data;
      const attente = this.pending.get(id);
      if (!attente) return;
      this.pending.delete(id);
      clearTimeout(attente.minuteur);
      if (ok) attente.resoudre(result);
      else attente.rejeter(new ErreurPython("interne", error));
    };
    worker.onerror = (event) => {
      this._arreter();
      this.pretPromesse = null;
      event.preventDefault?.();
    };
    return worker;
  }

  _arreter() {
    if (this.worker) this.worker.terminate();
    this.worker = null;
    for (const [id, attente] of this.pending) {
      clearTimeout(attente.minuteur);
      attente.rejeter(new ErreurPython("arret", "Arrêt demandé"));
      this.pending.delete(id);
    }
  }

  _appeler(action, charge, delai) {
    if (!this.worker) this.worker = this._creerWorker();
    const id = this.prochainId++;
    return new Promise((resoudre, rejeter) => {
      const minuteur = delai
        ? setTimeout(() => {
            this.pending.delete(id); // évite que _arreter() ne rejette avec un autre message
            this._arreter(); // le worker est recréé à l'appel suivant
            rejeter(new ErreurPython("timeout", "Ton programme a dépassé le temps imparti (10 s)."));
          }, delai)
        : null;
      this.pending.set(id, { resoudre, rejeter, minuteur });
      this.worker.postMessage({ id, action, ...charge });
    });
  }

  /** Charge Python (une seule fois). Affiche l'état de chargement. */
  pret() {
    if (!this.pretPromesse) {
      this.onStatus("Chargement de Python… (la première fois, cela peut prendre quelques secondes)");
      this.pretPromesse = this._appeler("init", {}, 0)
        .then(() => {
          this.onStatus("");
        })
        .catch((err) => {
          this.pretPromesse = null;
          this.onStatus("");
          throw new ErreurPython("reseau", MESSAGE_RESEAU + (err.message ? ` (${err.message})` : ""));
        });
    }
    return this.pretPromesse;
  }

  /** Résout la grille du niveau pour cette graine (sans exécuter le code de l'élève). */
  async preparer(levelJson, seed) {
    await this.pret();
    const brut = await this._appeler("prepare", { levelJson, seed }, DELAI_EXECUTION_MS);
    return JSON.parse(brut);
  }

  /** Exécute le programme et renvoie le journal des actions. */
  async executer(code, levelJson, seed) {
    await this.pret();
    const brut = await this._appeler("run", { code, levelJson, seed }, DELAI_EXECUTION_MS);
    return JSON.parse(brut);
  }

  /** Arrête un programme en cours (bouton « Arrêter »). */
  arreter() {
    this._arreter();
  }
}
