/**
 * Contrôleur principal de LutinCode : accueil, niveaux, éditeur (Python ou Blocs),
 * exécution, animation, sauvegarde et fenêtre de victoire.
 *
 * Mode : ?mode=python (défaut) ou ?mode=blocs. Niveau : ?niveau=3. Graine : ?seed=123.
 */

import { PythonRunner } from "./runner.js";
import { chargerSprites, Scene, jouerEvenements } from "./render.js";
import { Console, rendreIndices, rendreAideApi, rendreMemo, el } from "./ui.js";
import {
  lire, ecrire, niveauDebloque, meilleuresEtoiles, exporterProgression,
} from "./storage.js";
import { creerEditeurBlocs } from "./blocs/blockly-setup.js";
import { nombreDeLignes } from "./blocs/generator.js";

const NB_NIVEAUX = 9;
const DELAI_DEBOUNCE_MS = 400;
const params = new URLSearchParams(window.location.search);
const MODE = params.get("mode") === "blocs" ? "blocs" : "python";
const SEED_IMPOSEE = Number.isInteger(Number(params.get("seed"))) && params.get("seed") !== null
  ? Number(params.get("seed"))
  : null;
const NIVEAU_DEMANDE = Number(params.get("niveau")) || null;

const $ = (id) => document.getElementById(id);

let etat = lire();
let sprites = null;
const cacheNiveaux = new Map();
let niveau = null;       // données JSON du niveau courant
let niveauJson = null;   // même chose, sous forme de texte (pour le worker)
let grilleDepart = null; // grille résolue (renvoyée par Python, sans valeur secrète)
let pancartes = []; // [x, y, texte] : valeurs écrites sur les pancartes du niveau
let dangers = []; // [x, "bas"|"haut"] : danger de chaque planche du niveau
let graine = null;
// Vrai après un essai raté d'un niveau à valeurs aléatoires : la carte change au prochain essai.
let nouvelleCartePourProchainEssai = false;
let scene = null;
let editeurBlocs = null;
let sauvegardeEnAttente = null;
let occupe = false;

const runner = new PythonRunner({ onStatus: (texte) => { $("statut-python").textContent = texte; } });
const consoleJeu = new Console($("console-liste"));

// ----------------------------------------------------------------------
// Sauvegarde
// ----------------------------------------------------------------------
function sauvegarder() {
  ecrire(etat);
}

function sauvegarderDifferee() {
  clearTimeout(sauvegardeEnAttente);
  sauvegardeEnAttente = setTimeout(sauvegarder, DELAI_DEBOUNCE_MS);
}

// ----------------------------------------------------------------------
// Niveaux et graines
// ----------------------------------------------------------------------
async function chargerNiveau(id) {
  if (!cacheNiveaux.has(id)) {
    const reponse = await fetch(`./levels/level${id}.json`);
    if (!reponse.ok) throw new Error(`Niveau ${id} introuvable`);
    cacheNiveaux.set(id, await reponse.json());
  }
  return cacheNiveaux.get(id);
}

function nouvelleGraine() {
  return 1 + Math.floor(Math.random() * 2147483646);
}

/** Un niveau a des valeurs tirées au hasard (?, pancartes, colonnes aléatoires). */
function niveauAleatoire() {
  return Object.keys(niveau?.aleatoire || {}).length > 0 && SEED_IMPOSEE === null;
}

async function changerCartePourEssai() {
  nouvelleCartePourProchainEssai = false;
  graine = nouvelleGraine();
  etat.seeds[niveau.id] = graine;
  sauvegarder();
  $("badge-graine").textContent = `Carte n° ${graine}`;
  await preparerNiveau();
  consoleJeu.ajouter("info", "Nouvelle carte : les valeurs ont changé pour ce nouvel essai.");
}

function graineDuNiveau(id) {
  if (SEED_IMPOSEE !== null) return SEED_IMPOSEE;
  if (!etat.seeds[id]) {
    etat.seeds[id] = nouvelleGraine();
    sauvegarder();
  }
  return etat.seeds[id];
}

// ----------------------------------------------------------------------
// Accueil
// ----------------------------------------------------------------------
function afficherAccueil() {
  $("ecran-jeu").hidden = true;
  $("ecran-accueil").hidden = false;
  rendreSelectionLutin();
  rendreListeNiveaux();
  const premiereNonFaite = [...Array(NB_NIVEAUX)].map((_, i) => i + 1)
    .find((id) => niveauDebloque(etat, id) && meilleuresEtoiles(etat, id) === 0);
  const bouton = $("btn-commencer");
  bouton.textContent = premiereNonFaite ? "Continuer l'aventure" : "Recommencer depuis le début";
  bouton.onclick = () => ouvrirNiveau(premiereNonFaite || 1);
  $("btn-reprendre").hidden = !Object.keys(etat.brouillons).length;
}

function rendreSelectionLutin() {
  document.querySelectorAll(".carte-lutin").forEach((carte) => {
    carte.setAttribute("aria-checked", String(carte.dataset.skin === etat.skin));
  });
  $("badge-lutin").textContent = `Lutin : ${etat.skin.toUpperCase()}`;
  if (scene) scene.skin = etat.skin;
}

/** Onglets des niveaux en haut de l'écran de jeu (comme dans Pyrates). */
function rendreOnglets(courant) {
  const nav = $("onglets-niveaux");
  nav.replaceChildren();
  for (let id = 1; id <= NB_NIVEAUX; id++) {
    const debloque = niveauDebloque(etat, id);
    const termine = meilleuresEtoiles(etat, id) > 0;
    nav.append(
      el("button", {
        type: "button",
        class: "onglet-niveau",
        disabled: !debloque,
        "aria-current": id === courant ? "true" : "false",
        title: debloque ? `Niveau ${id}${termine ? " (terminé)" : ""}` : `Niveau ${id} verrouillé`,
        onclick: () => ouvrirNiveau(id),
        text: `${id}${termine ? " ✓" : ""}`,
      })
    );
  }
}

function rendreListeNiveaux() {
  const liste = $("liste-niveaux");
  liste.replaceChildren();
  for (let id = 1; id <= NB_NIVEAUX; id++) {
    const debloque = niveauDebloque(etat, id);
    const etoiles = meilleuresEtoiles(etat, id);
    const texteEtoiles = "★".repeat(etoiles) + "☆".repeat(3 - etoiles);
    liste.append(
      el("li", {}, [
        el("button", {
          type: "button",
          class: "niveau-carte",
          disabled: !debloque,
          onclick: () => ouvrirNiveau(id),
          "aria-label": `Niveau ${id}${debloque ? "" : ", verrouillé"}, ${etoiles} étoile${etoiles > 1 ? "s" : ""} sur 3`,
        }, [
          el("span", { class: "niveau-numero", text: String(id) }),
          el("span", { class: "niveau-titre", text: debloque ? "" : "Verrouillé" }),
          el("span", { class: "niveau-etoiles", "aria-hidden": "true", text: debloque ? texteEtoiles : "🔒" }),
        ]),
      ])
    );
  }
}

// ----------------------------------------------------------------------
// Jeu
// ----------------------------------------------------------------------
async function ouvrirNiveau(id, { forcer = false } = {}) {
  if (!forcer && !niveauDebloque(etat, id)) return;
  if (occupe) return;
  let donnees;
  try {
    donnees = await chargerNiveau(id);
  } catch (err) {
    alert(`Le niveau ${id} n'a pas pu être chargé. Vérifie ta connexion et réessaie.`);
    return;
  }
  niveau = donnees;
  niveauJson = JSON.stringify(donnees);
  nouvelleCartePourProchainEssai = false;
  graine = graineDuNiveau(id);

  $("ecran-accueil").hidden = true;
  $("ecran-jeu").hidden = false;
  $("titre-niveau").textContent = `Niveau ${id} · ${donnees.titre}`;
  $("objectif-niveau").textContent = `${donnees.description} Objectif : ${donnees.objectif}.`;
  const maxLignes = reglesDuMode(donnees).max_lignes;
  $("contraintes-niveau").textContent = maxLignes
    ? `Contraintes : le programme ne doit pas dépasser ${maxLignes} lignes.`
    : "Contraintes : aucune limite de lignes.";
  rendreOnglets(id);
  $("badge-graine").textContent = `Carte n° ${graine}`;
  $("badge-mode").textContent = MODE === "blocs" ? "Mode Blocs" : "Mode Python";
  $("lien-mode-autre").href = `?mode=${MODE === "blocs" ? "python" : "blocs"}&niveau=${id}`;
  $("lien-mode-autre").textContent = MODE === "blocs" ? "Passer en mode Python" : "Passer en mode Blocs";
  $("lien-mode-autre").hidden = false;

  consoleJeu.vider();
  rendreIndices($("liste-indices"), donnees.indices, Math.max(0, etat.indices_utilises[id] || 0));
  mettreAJourBoutonIndice();
  rendreAideApi($("liste-api"), await chargerJson(MODE === "blocs" ? "./data/api-blocs.json" : "./data/api.json"), donnees.fonctions_disponibles);
  $("memo-colonne-2").textContent = MODE === "blocs" ? "Bloc" : "Scratch";
  $("titre-fonctions").textContent = MODE === "blocs" ? "Blocs disponibles" : "Fonctions de contrôle";
  $("memo-titre").textContent = MODE === "blocs" ? "Mémo : Blocs → Python" : "Mémo : Scratch → Python";
  rendreMemo($("corps-memo"), await chargerJson("./data/memo.json"), id, MODE === "blocs" ? "bloc" : "scratch");

  $("zone-python").hidden = MODE !== "python";
  $("zone-blocs").hidden = MODE !== "blocs";
  if (MODE === "python") {
    $("editeur").value = etat.brouillons[`python:${id}`] ?? "";
    majNumerosLignes();
    mettreAJourCompteLignes();
  } else {
    await initialiserBlocs(id);
  }

  if (!scene) {
    scene = new Scene($("canvas-jeu"), sprites);
  }
  scene.skin = etat.skin;
  demarrerBoucleDessin();
  await preparerNiveau();
  $("editeur").focus({ preventScroll: true });
  history.replaceState(null, "", `?mode=${MODE}&niveau=${id}${SEED_IMPOSEE !== null ? `&seed=${SEED_IMPOSEE}` : ""}`);
}

async function chargerJson(url) {
  // « no-cache » : le navigateur vérifie auprès du serveur, pour ne jamais garder une ancienne version des données.
  const reponse = await fetch(url, { cache: "no-cache" });
  return reponse.json();
}

async function preparerNiveau() {
  try {
    const resultat = await runner.preparer(niveauJson, graine);
    grilleDepart = resultat.grille;
    pancartes = resultat.pancartes || [];
    dangers = resultat.dangers || [];
    scene.setNiveau({ grille: grilleDepart, pancartes, dangers, titre: niveau.titre, decor: niveau.decor, skin: etat.skin });
    $("btn-reessayer").hidden = true;
  } catch (err) {
    consoleJeu.ajouter("erreur", err.message);
    $("btn-reessayer").hidden = false;
  }
}

async function initialiserBlocs(id) {
  const conteneur = $("espace-blocs");
  if (!editeurBlocs) {
    try {
      editeurBlocs = await creerEditeurBlocs(conteneur, {
        surChangement: (code) => {
          $("apercu-python").textContent = code || "# Les blocs apparaîtront ici en Python.";
          $("compte-lignes").textContent = `Lignes : ${nombreDeLignes(code)} / ${reglesDuMode(niveau).max_lignes ?? "∞"}`;
          if (niveau) {
            etat.brouillons[`blocs:${niveau.id}`] = editeurBlocs.sauvegarder();
            sauvegarderDifferee();
          }
        },
      });
    } catch (err) {
      consoleJeu.ajouter("erreur", err.message);
      return;
    }
  }
  editeurBlocs.fixerFonctions(niveau.fonctions_disponibles);
  const brouillon = etat.brouillons[`blocs:${id}`];
  if (brouillon) editeurBlocs.charger(brouillon);
  else editeurBlocs.vider();
  editeurBlocs.redimensionner();
}

/**
 * Règles du mode courant. En Blocs, un niveau peut avoir sa propre limite de lignes
 * et sa propre solution de référence (les blocs ne s'écrivent pas comme le Python).
 */
function reglesDuMode(n) {
  if (MODE !== "blocs" || !n) return n;
  return {
    ...n,
    max_lignes: n.max_lignes_blocs ?? n.max_lignes,
    solution_exemple: n.solution_blocs ?? n.solution_exemple,
    solutions_alternatives: n.solution_blocs ? (n.solutions_alternatives_blocs ?? []) : (n.solutions_alternatives ?? []),
  };
}

function codeCourant() {
  if (MODE === "blocs") return editeurBlocs ? editeurBlocs.code() : "";
  return $("editeur").value;
}

function mettreAJourCompteLignes() {
  const n = nombreDeLignes(codeCourant());
  const max = reglesDuMode(niveau)?.max_lignes ?? "∞";
  $("compte-lignes").textContent = `Lignes : ${n} / ${max}`;
}

function mettreAJourBoutonIndice() {
  const id = niveau?.id;
  const utilises = etat.indices_utilises[id] || 0;
  const total = niveau?.indices?.length || 0;
  $("btn-indice").disabled = !niveau || utilises >= total;
  $("btn-indice").textContent = utilises >= total ? "Plus d'indice" : `Indice (${utilises}/${total})`;
}

function verrouiller(actif) {
  occupe = actif;
  $("btn-executer").disabled = actif;
  $("btn-arreter").disabled = !actif;
  $("btn-reinitialiser").disabled = actif;
  $("btn-nouvelle-carte").disabled = actif;
}

function demarrerBoucleDessin() {
  if (demarrerBoucleDessin.active) return;
  demarrerBoucleDessin.active = true;
  const boucle = (t) => {
    if (scene) scene.dessiner(t);
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}

async function executer() {
  if (occupe || !niveau) return;
  if (MODE === "blocs" && !editeurBlocs) {
    consoleJeu.ajouter("erreur", "L'éditeur de blocs n'est pas disponible. Vérifie ta connexion, ou passe en mode Python.");
    return;
  }
  const code = codeCourant();
  if (!code.trim()) {
    consoleJeu.ajouter("erreur", "Ton programme est vide. Écris au moins une action !");
    return;
  }
  verrouiller(true);
  consoleJeu.vider();
  try {
    if (nouvelleCartePourProchainEssai && niveauAleatoire()) await changerCartePourEssai();
  } catch (err) {
    consoleJeu.ajouter("erreur", err.message);
  }
  consoleJeu.ajouter("info", "Ton lutin se met en route…");
  try {
    const res = await runner.executer(code, JSON.stringify(reglesDuMode(niveau)), graine);
    scene.setNiveau({ grille: grilleDepart, pancartes, dangers, titre: niveau.titre, decor: niveau.decor, skin: etat.skin });
    await jouerEvenements(scene, res.evenements, { ralenti: RALENTI / vitesseChoisie() });

    if (!res.gagne) nouvelleCartePourProchainEssai = true;
    for (const texte of res.impressions) consoleJeu.ajouter("info", texte);
    for (const lecture of res.lectures) {
      consoleJeu.ajouter("lecture", `${lecture.fonction}() renvoie ${lecture.valeur}`);
    }
    if (res.erreur) {
      consoleJeu.ajouter("erreur", res.erreur.message, res.erreur.ligne);
    }
    if (res.gagne) {
      consoleJeu.ajouter("succes", "Coffre ouvert : bravo !");
      enregistrerReussite(res.etoiles);
      afficherVictoire(res.etoiles);
    }
  } catch (err) {
    if (err.code === "arret") {
      // Arrêt demandé par l'élève : le message est déjà affiché par le bouton.
    } else if (err.code === "timeout") {
      nouvelleCartePourProchainEssai = true;
      consoleJeu.ajouter("erreur", "Ton programme a dépassé le temps imparti (10 s). Vérifie qu'aucune boucle ne tourne indéfiniment.");
      scene.setNiveau({ grille: grilleDepart, pancartes, dangers, titre: niveau.titre, decor: niveau.decor, skin: etat.skin });
    } else {
      consoleJeu.ajouter("erreur", err.message);
    }
  } finally {
    verrouiller(false);
  }
}

function enregistrerReussite(etoiles) {
  const id = niveau.id;
  etat.etoiles[id] = Math.max(etoiles, etat.etoiles[id] || 0);
  sauvegarder();
}

function afficherVictoire(etoiles) {
  const dialogue = $("victoire");
  $("victoire-etoiles").textContent = "★".repeat(etoiles) + "☆".repeat(3 - etoiles);
  $("victoire-etoiles").setAttribute("aria-label", `${etoiles} étoile${etoiles > 1 ? "s" : ""} sur 3`);
  const suivant = niveau.id < NB_NIVEAUX ? niveau.id + 1 : null;
  $("victoire-texte").textContent = etoiles === 3
    ? "Solution très compacte : bien joué !"
    : etoiles === 2
      ? "Réussi ! Essaie avec un programme plus court pour gagner une étoile de plus."
      : "Réussi ! Essaie d'écrire une solution plus courte.";
  $("sapin-geant").hidden = niveau.id !== NB_NIVEAUX;
  $("btn-niveau-suivant").hidden = !suivant;
  $("btn-niveau-suivant").onclick = () => {
    dialogue.close();
    ouvrirNiveau(suivant);
  };
  $("btn-rejouer").onclick = () => dialogue.close();
  dialogue.showModal();
}

// ----------------------------------------------------------------------
// Indices, console, aide, réinitialisation
// ----------------------------------------------------------------------
function revelerIndice() {
  const id = niveau.id;
  const utilises = etat.indices_utilises[id] || 0;
  if (utilises >= niveau.indices.length) return;
  etat.indices_utilises[id] = utilises + 1;
  sauvegarder();
  rendreIndices($("liste-indices"), niveau.indices, utilises + 1);
  mettreAJourBoutonIndice();
}

function reinitialiserCode() {
  if (MODE === "blocs" && editeurBlocs) editeurBlocs.vider();
  else $("editeur").value = "";
  majNumerosLignes();
  if (niveau) delete etat.brouillons[`${MODE}:${niveau.id}`];
  sauvegarder();
  mettreAJourCompteLignes();
}

function nouvelleCarte() {
  if (!niveau) return;
  graine = nouvelleGraine();
  etat.seeds[niveau.id] = graine;
  sauvegarder();
  $("badge-graine").textContent = `Carte n° ${graine}`;
  preparerNiveau();
}

const RALENTI = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.4 : 1;

/** Vitesse d'animation choisie avec le curseur (0,5× à 3×). */
function vitesseChoisie() {
  const v = Number($("vitesse")?.value ?? 1);
  return Number.isFinite(v) && v > 0 ? v : 1;
}

/** Numéros de ligne de l'éditeur Python, synchronisés avec le défilement. */
function majNumerosLignes() {
  const zone = $("editeur");
  const n = zone.value.split("\n").length;
  let texte = "";
  for (let i = 1; i <= n; i++) texte += i + "\n";
  $("numeros-lignes").textContent = texte;
  $("numeros-lignes").scrollTop = zone.scrollTop;
}

/** Texte de la ligne où se trouve le curseur, jusqu'au curseur. */
function ligneAvantCurseur(zone) {
  const avant = zone.value.slice(0, zone.selectionStart);
  return avant.slice(avant.lastIndexOf("\n") + 1);
}

/** Notifie le reste de la page (compteur de lignes) après une modification directe du texte. */
function signalerModification(zone) {
  zone.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Éditeur Python : retour à la ligne intelligent.
 * - Entrée : la ligne suivante reprend l'indentation de la ligne courante ;
 *   après une ligne qui finit par « : » (if, for, while, else…), elle est indentée d'un niveau de plus.
 * - Tab / Maj+Tab : indenter / désindenter de 4 espaces.
 * - Ctrl+Entrée : exécuter le programme.
 */
function gererClavierEditeur(evt) {
  const zone = evt.target;
  if (evt.key === "Tab") {
    evt.preventDefault();
    const debutLigne = zone.value.lastIndexOf("\n", zone.selectionStart - 1) + 1;
    if (evt.shiftKey) {
      const retrait = /^ {1,4}/.exec(zone.value.slice(debutLigne, debutLigne + 4));
      if (retrait) {
        zone.setRangeText("", debutLigne, debutLigne + retrait[0].length, "preserve");
        signalerModification(zone);
      }
    } else {
      zone.setRangeText("    ", zone.selectionStart, zone.selectionEnd, "end");
      signalerModification(zone);
    }
  } else if (evt.key === "Enter" && (evt.ctrlKey || evt.metaKey)) {
    evt.preventDefault();
    executer();
  } else if (evt.key === "Enter" && !evt.shiftKey && zone.selectionStart === zone.selectionEnd) {
    evt.preventDefault();
    const ligne = ligneAvantCurseur(zone);
    const indentation = /^ */.exec(ligne)[0];
    const suite = ligne.trimEnd().endsWith(":") ? indentation + "    " : indentation;
    zone.setRangeText("\n" + suite, zone.selectionStart, zone.selectionEnd, "end");
    signalerModification(zone);
  } else if (evt.key === "Backspace" && zone.selectionStart === zone.selectionEnd) {
    const ligne = ligneAvantCurseur(zone);
    // Dans l'indentation (uniquement des espaces avant le curseur) : supprimer un niveau complet.
    if (ligne.length > 0 && /^ +$/.test(ligne) && ligne.length % 4 === 0) {
      evt.preventDefault();
      zone.setRangeText("", zone.selectionStart - 4, zone.selectionStart, "end");
      signalerModification(zone);
    }
  }
}

// ----------------------------------------------------------------------
// Démarrage
// ----------------------------------------------------------------------
function brancherEvenements() {
  document.querySelectorAll(".carte-lutin").forEach((carte) => {
    carte.addEventListener("click", () => {
      etat.skin = carte.dataset.skin === "f" ? "f" : "m";
      sauvegarder();
      rendreSelectionLutin();
    });
  });
  $("btn-reprendre").addEventListener("click", () => {
    const dernier = Object.keys(etat.brouillons).map((c) => Number(c.split(":")[1]))
      .filter(Boolean).sort((a, b) => b - a)[0];
    ouvrirNiveau(dernier && niveauDebloque(etat, dernier) ? dernier : 1);
  });
  $("btn-accueil").addEventListener("click", afficherAccueil);
  $("btn-executer").addEventListener("click", executer);
  $("btn-arreter").addEventListener("click", () => {
    runner.arreter();
    consoleJeu.ajouter("info", "Programme arrêté.");
    scene.setNiveau({ grille: grilleDepart, pancartes, dangers, titre: niveau.titre, decor: niveau.decor, skin: etat.skin });
    verrouiller(false);
  });
  $("btn-reinitialiser").addEventListener("click", reinitialiserCode);
  $("btn-nouvelle-carte").addEventListener("click", nouvelleCarte);
  $("btn-indice").addEventListener("click", revelerIndice);
  $("btn-reessayer").addEventListener("click", preparerNiveau);
  $("btn-exporter").addEventListener("click", () => exporterProgression(etat));
  $("case-grille").addEventListener("change", (evt) => {
    if (scene) scene.afficherGrille = evt.target.checked;
  });

  const editeur = $("editeur");
  editeur.addEventListener("input", () => {
    if (niveau) etat.brouillons[`python:${niveau.id}`] = editeur.value;
    mettreAJourCompteLignes();
    sauvegarderDifferee();
  });
  editeur.addEventListener("keydown", gererClavierEditeur);
  editeur.addEventListener("input", majNumerosLignes);
  editeur.addEventListener("scroll", majNumerosLignes);

  window.addEventListener("resize", () => editeurBlocs?.redimensionner());
}

async function demarrer() {
  $("lien-mode-python").classList.toggle("is-active", MODE === "python");
  $("lien-mode-blocs").classList.toggle("is-active", MODE === "blocs");
  document.title = `LutinCode — ${MODE === "blocs" ? "Blocs" : "Python"}`;
  brancherEvenements();

  sprites = await chargerSprites();
  scene = new Scene($("canvas-jeu"), sprites);
  demarrerBoucleDessin();

  if (NIVEAU_DEMANDE && NIVEAU_DEMANDE >= 1 && NIVEAU_DEMANDE <= NB_NIVEAUX) {
    // Lien direct : on ouvre le niveau demandé, même si la progression n'y est pas encore.
    ouvrirNiveau(NIVEAU_DEMANDE, { forcer: true });
  } else {
    afficherAccueil();
  }
}

demarrer();
