/**
 * Sauvegarde locale (localStorage, clé "lutincode.v1").
 * Aucun serveur, aucun compte : tout reste dans le navigateur de l'élève (RGPD).
 * Chaque accès est protégé : si le stockage est bloqué, le jeu fonctionne sans sauvegarde.
 */

const CLE = "lutincode.v1";

const ETAT_PAR_DEFAUT = {
  skin: "m",
  etoiles: {},           // { "1": 3, "2": 2 }
  indices_utilises: {},  // { "1": 2 }
  seeds: {},             // { "1": 1234567 } : une graine par niveau
  brouillons: {},        // { "python:1": "avancer()", "blocs:1": "<xml>" }
};

export function lire() {
  try {
    const brut = window.localStorage.getItem(CLE);
    if (!brut) return structuredClone(ETAT_PAR_DEFAUT);
    const donnees = JSON.parse(brut);
    return {
      ...structuredClone(ETAT_PAR_DEFAUT),
      ...donnees,
      skin: donnees.skin === "f" ? "f" : "m",
    };
  } catch {
    return structuredClone(ETAT_PAR_DEFAUT);
  }
}

export function ecrire(etat) {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(etat));
    return true;
  } catch {
    return false;
  }
}

/** Niveau débloqué : le premier, ou dont le précédent a au moins une étoile. */
export function niveauDebloque(etat, id) {
  if (id === 1) return true;
  return (etat.etoiles[String(id - 1)] || 0) > 0;
}

export function meilleuresEtoiles(etat, id) {
  return etat.etoiles[String(id)] || 0;
}

/** Télécharge la progression en JSON (export local, sans envoi). */
export function exporterProgression(etat) {
  const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = "lutincode-progression.json";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
