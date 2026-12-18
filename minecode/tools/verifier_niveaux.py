"""
Vérifie les niveaux avec leurs corrigés, sans navigateur.

Usage :
    python3 tools/verifier_niveaux.py              # tous les niveaux, tableau récapitulatif
    python3 tools/verifier_niveaux.py 10           # détail du niveau 10 (carte, corrigés, graines perdues)
    python3 tools/verifier_niveaux.py 10 --carte   # affiche aussi la carte de la graine 1

Pour chaque niveau, on joue :
- la solution_exemple et les solutions_alternatives (mode Python), sur 40 graines ;
- la solution_blocs, si elle existe, avec la limite de lignes du mode Blocs.
Un niveau est « OK » si tous ses corrigés gagnent sur toutes les graines et respectent la limite de lignes.
"""

import json
import pathlib
import sys

RACINE = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RACINE / "py"))

from minecode import runner  # noqa: E402

GRAINES = range(1, 41)


def charger(n):
    texte = (RACINE / "levels" / f"level{n}.json").read_text(encoding="utf-8")
    return json.loads(texte)


def nombre_de_lignes(code):
    return sum(1 for l in code.split("\n") if l.strip() and not l.strip().startswith("#"))


def jouer(code, niveau, seed):
    return json.loads(runner.run(code, json.dumps(niveau), seed))


def verifier_corrige(code, niveau, nom):
    """Renvoie un dictionnaire : graines perdues, erreur la plus fréquente, lignes et étoiles."""
    perdues, erreurs = [], {}
    for seed in GRAINES:
        res = jouer(code, niveau, seed)
        if not (res["gagne"] and res["erreur"] is None):
            perdues.append(seed)
            if res["erreur"]:
                message = res["erreur"]["message"]
                erreurs[message] = erreurs.get(message, 0) + 1
    limite = niveau.get("max_lignes")
    lignes = nombre_de_lignes(code)
    trop_long = limite is not None and lignes > limite
    etoiles = jouer(code, niveau, 1)["etoiles"]
    return {
        "nom": nom,
        "lignes": lignes,
        "limite": limite,
        "trop_long": trop_long,
        "perdues": perdues,
        "erreurs": sorted(erreurs.items(), key=lambda kv: -kv[1]),
        "etoiles": etoiles,
    }


def corriges(niveau):
    """Tous les corrigés à vérifier : (nom, code, niveau à utiliser)."""
    liste = [("corrigé Python", niveau["solution_exemple"], niveau)]
    for i, code in enumerate(niveau.get("solutions_alternatives", []), 1):
        liste.append((f"variante {i} (Python)", code, niveau))
    if niveau.get("solution_blocs"):
        bloc = dict(niveau, max_lignes=niveau.get("max_lignes_blocs", niveau.get("max_lignes")))
        liste.append(("corrigé Blocs", niveau["solution_blocs"], bloc))
    return liste


def verifier_niveau(n):
    niveau = charger(n)
    return niveau, [verifier_corrige(code, dict(donnees), nom) for nom, code, donnees in corriges(niveau)]


def ligne_resume(n, niveau, resultats):
    tous_ok = all(not r["perdues"] and not r["trop_long"] for r in resultats)
    details = []
    for r in resultats:
        if r["perdues"]:
            details.append(f"{r['nom']} perd sur {len(r['perdues'])} graines")
        if r["trop_long"]:
            details.append(f"{r['nom']} : {r['lignes']} lignes > {r['limite']}")
    return f"{n:>2}  {'OK ' if tous_ok else 'KO '}  {niveau['titre'][:34]:<34}  " + ("; ".join(details) or "tous les corrigés gagnent sur 40 graines")


def afficher_carte(niveau, seed=1):
    grille, _ = _resoudre(niveau, seed)
    print("  carte (graine %d) :" % seed)
    for ligne in grille:
        print("    " + ligne)


def _resoudre(niveau, seed):
    from minecode.levels import resoudre
    return resoudre(niveau, seed)


def main(args):
    carte = "--carte" in args
    args = [a for a in args if a != "--carte"]
    if args:
        n = int(args[0])
        niveau, resultats = verifier_niveau(n)
        print(f"Niveau {n} : {niveau['titre']}")
        print(f"  notion : {niveau.get('notion', '-')}")
        if carte:
            afficher_carte(niveau)
        for r in resultats:
            print(f"\n  {r['nom']} : {r['lignes']} ligne(s)" + (f", limite {r['limite']}" if r["limite"] else ""))
            print(f"    étoiles sur la graine 1 : {r['etoiles']}")
            if r["perdues"]:
                print(f"    perdu sur {len(r['perdues'])} graine(s) : {r['perdues'][:10]}{' …' if len(r['perdues']) > 10 else ''}")
                for message, nb in r["erreurs"][:3]:
                    print(f"      {nb} fois : {message}")
            if r["trop_long"]:
                print("    trop long pour la limite de lignes")
        return 0 if all(not r["perdues"] and not r["trop_long"] for r in resultats) else 1

    print(" n  état  titre                               détail")
    echec = False
    for chemin in sorted((RACINE / "levels").glob("level*.json"), key=lambda p: int(p.stem[5:])):
        n = int(chemin.stem[5:])
        niveau, resultats = verifier_niveau(n)
        echec |= any(r["perdues"] or r["trop_long"] for r in resultats)
        print(ligne_resume(n, niveau, resultats))
    return 1 if echec else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
