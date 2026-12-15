/**
 * Éléments d'interface : console, indices, aide-mémoire API, mémo Scratch -> Python.
 * Tout le texte est inséré avec textContent (jamais innerHTML) : rien ne peut être interprété.
 */

export function el(tag, attributs = {}, enfants = []) {
  const noeud = document.createElement(tag);
  for (const [cle, valeur] of Object.entries(attributs)) {
    if (valeur === null || valeur === undefined || valeur === false) continue;
    if (cle === "class") noeud.className = valeur;
    else if (cle === "text") noeud.textContent = valeur;
    else if (cle.startsWith("on") && typeof valeur === "function") noeud.addEventListener(cle.slice(2), valeur);
    else noeud.setAttribute(cle, valeur === true ? "" : String(valeur));
  }
  for (const enfant of [].concat(enfants)) {
    if (enfant === null || enfant === undefined) continue;
    noeud.append(enfant instanceof Node ? enfant : document.createTextNode(String(enfant)));
  }
  return noeud;
}

/** Console du jeu : messages d'information, de réussite et d'erreur (lus par les lecteurs d'écran). */
export class Console {
  constructor(liste) {
    this.liste = liste;
  }

  vider() {
    this.liste.replaceChildren();
  }

  ajouter(genre, texte, ligne = null) {
    const prefixe = { info: "›", succes: "★", erreur: "✖", lecture: "⌕" }[genre] || "›";
    const texteComplet = ligne ? `Ligne ${ligne} : ${texte}` : texte;
    const item = el("li", { class: `console-${genre}` }, [
      el("span", { class: "console-prefixe", "aria-hidden": "true", text: prefixe }),
      el("span", { text: texteComplet }),
    ]);
    this.liste.append(item);
    this.liste.scrollTop = this.liste.scrollHeight;
  }
}

/** Indices : 3 paliers révélés un par un. */
export function rendreIndices(liste, indices, nbRevele) {
  liste.replaceChildren();
  indices.forEach((texte, i) => {
    liste.append(
      el("li", { class: "indice", hidden: i >= nbRevele }, [texte])
    );
  });
}

/** Aide-mémoire des fonctions disponibles dans ce niveau. */
/**
 * Bloc à la manière de Blockly : couleur du bloc, encoche dessous, et un emplacement blanc
 * pour chaque « … » (un nombre ou une condition à remplir).
 */
export function blocVisuel(libelle, couleur) {
  const bloc = el("span", { class: "bloc-visuel" });
  bloc.style.backgroundColor = couleur;
  const morceaux = libelle.split("…");
  morceaux.forEach((morceau, i) => {
    if (morceau) bloc.append(document.createTextNode(morceau));
    if (i < morceaux.length - 1) bloc.append(el("span", { class: "bloc-trou", "aria-hidden": "true" }));
  });
  return bloc;
}

export function rendreAideApi(liste, apiComplete, fonctionsDisponibles) {
  liste.replaceChildren();
  const disponibles = apiComplete.filter((f) => fonctionsDisponibles.includes(f.nom));
  for (const f of disponibles) {
    // Mode Blocs : le bloc est dessiné comme dans la boîte à outils ; mode Python : le nom de la fonction.
    const signature = f.couleur ? blocVisuel(f.signature, f.couleur) : el("code", { text: f.signature });
    liste.append(
      el("li", {}, [
        signature,
        el("span", { text: ` — ${f.description}` }),
      ])
    );
  }
}

/** Mémo Scratch -> Python, limité aux notions déjà vues (niveau courant ou précédents). */
export function rendreMemo(tbody, memo, niveauCourant, champ = "scratch") {
  tbody.replaceChildren();
  for (const ligne of memo.filter((m) => m.niveau <= niveauCourant)) {
    tbody.append(
      el("tr", {}, [
        el("td", { text: ligne.notion }),
        champ === "bloc" && ligne.couleur_bloc
          ? el("td", {}, [blocVisuel(ligne.bloc, ligne.couleur_bloc)])
          : el("td", { text: ligne[champ] }),
        el("td", {}, [el("code", { text: ligne.python })]),
      ])
    );
  }
}
