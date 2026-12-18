"""
Traduction des erreurs Python en messages français, au tutoiement et au ton neutre.

Les messages visent les élèves de 2nde et de 3e : on nomme la ligne fautive
et on propose une piste, sans jargon.
"""

import re

from .engine import FONCTIONS


def ligne_du_programme(exc):
    """Numéro de ligne dans le programme de l'élève (fichier '<programme>')."""
    tb = exc.__traceback__
    ligne = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == "<programme>":
            ligne = tb.tb_lineno
        tb = tb.tb_next
    if ligne is None and getattr(exc, "lineno", None):
        ligne = exc.lineno
    return ligne


def _texte_ligne(code, ligne):
    lignes = code.split("\n")
    if ligne is None or not (1 <= ligne <= len(lignes)):
        return ""
    return lignes[ligne - 1]


def traduire(exc, code):
    """Renvoie {"message": ..., "ligne": ...} pour une exception levée par le programme."""
    ligne = ligne_du_programme(exc)
    texte = _texte_ligne(code, ligne)

    if isinstance(exc, IndentationError):
        message = "Les lignes à l'intérieur d'un bloc doivent être indentées proprement (4 espaces)."
    elif isinstance(exc, SyntaxError):
        msg = str(exc.msg if hasattr(exc, "msg") else exc)
        if "expected ':'" in msg:
            message = "Il manque un deux-points (:) à la fin de cette ligne, après for, while, if ou else."
        elif "unterminated string" in msg or "EOL" in msg:
            message = "Un texte entre guillemets n'est pas fermé. Vérifie tes guillemets."
        elif "was never closed" in msg or "unmatched" in msg or "does not match" in msg:
            message = "Une parenthèse ou un crochet n'est pas fermé. Vérifie tes parenthèses."
        else:
            message = "Il y a une erreur de syntaxe sur cette ligne. Vérifie l'écriture."
    elif isinstance(exc, NameError):
        nom = _nom_inconnu(str(exc))
        if nom is not None and re.search(rf"\b{re.escape(nom)}\s*\(", texte):
            message = (
                f"La fonction `{nom}()` n'existe pas ici. Utilise par exemple "
                "`avancer()`, `sauter()` ou `ouvrir()`."
            )
        else:
            nom_affiche = nom or "?"
            message = (
                f"La variable `{nom_affiche}` n'a pas encore été définie. "
                "As-tu oublié de la créer ?"
            )
    elif isinstance(exc, TypeError):
        message = (
            "Une fonction n'a pas reçu les bonnes valeurs. Vérifie ce que tu écris "
            "entre les parenthèses (par exemple `sauter(2)`)."
        )
    elif isinstance(exc, ZeroDivisionError):
        message = "Division par zéro dans ton programme. Vérifie tes calculs."
    elif isinstance(exc, RecursionError):
        message = "Ton programme s'appelle lui-même sans fin. Vérifie tes fonctions."
    else:
        message = f"Erreur dans ton programme : {type(exc).__name__}. Relis la ligne indiquée."

    return {"message": message, "ligne": ligne}


def _nom_inconnu(texte):
    m = re.search(r"'([^']+)'", texte)
    return m.group(1) if m else None


def fonctions_connues():
    return FONCTIONS
