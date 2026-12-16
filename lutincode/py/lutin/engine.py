"""
Moteur LutinCode : les règles du jeu, sans aucun affichage.

Ce module est exécuté deux fois :
- dans le navigateur, à l'intérieur de Pyodide (Web Worker) ;
- dans les tests, avec CPython (tests/python), pour vérifier les niveaux.

Repère :
- x va de 0 (gauche) à 15 (droite) ;
- y va de 0 (haut) à 9 (sol) ;
- tout ce qui est sous la rangée 9 est considéré comme solide : le lutin
  marche donc sur la rangée 9 sans qu'il soit besoin de tuiles de sol.

Symboles de la grille :
  .  vide            S  départ (devient vide)     P  coffre
  G  sol solide      F  flocon (plateforme)       M  mur
  B  bûche           |  colonne de glace          D  buisson (coupable)
  N  bloc de neige (extérieur)  X  caisse en bois (intérieur)
  C  pancarte (lue par lire_pancarte)  T  panneau (décor, lu par lire_panneau)
"""

COLONNES = 16
LIGNES = 10
SOLIDES = frozenset("GFMB|DNX")
# Les buissons (D) sont solides, mais couper() peut les enlever.
SOLIDES_DESTRUCTIBLES = frozenset("D")

FONCTIONS = (
    "avancer",
    "reculer",
    "sauter",
    "descendre",
    "couper",
    "ouvrir",
    "attendre",
    "print",
    "lire_pancarte",
    "lire_panneau",
    "devant_est_buisson",
    "mesurer_hauteur",
)

ACTIONS_MAX = 1000


class LutinError(Exception):
    """Erreur de jeu : elle arrête le programme et s'affiche en français."""

    def __init__(self, message, code="erreur"):
        super().__init__(message)
        self.message = message
        self.code = code


class Victoire(Exception):
    """Levée par ouvrir() quand le coffre est atteint : la partie s'arrête."""


class World:
    """État du jeu pour une partie : position du lutin, grille, journal des actions."""

    def __init__(self, grille, valeurs, max_actions=ACTIONS_MAX, pancartes=None):
        # grille : liste de 10 chaînes de 16 caractères, déjà résolue (plus de '?').
        self.grille = [list(ligne) for ligne in grille]
        self.valeurs = dict(valeurs)
        self.pancartes = dict(pancartes or {})  # (x, y) -> valeur écrite sur la pancarte
        self.max_actions = max_actions
        self.nb_actions = 0
        self.gagne = False
        self.evenements = []
        self.impressions = []
        self.lectures = []

        self.x, self.y = 0, LIGNES - 1
        trouve = False
        for y in range(LIGNES):
            for x in range(COLONNES):
                if self.grille[y][x] == "S":
                    self.x, self.y = x, y
                    self.grille[y][x] = "."
                    trouve = True
                    break
            if trouve:
                break
        self._pos_initiale = (self.x, self.y)

    # ------------------------------------------------------------------
    # Outils internes
    # ------------------------------------------------------------------
    def _compter(self):
        self.nb_actions += 1
        if self.nb_actions > self.max_actions:
            raise LutinError(
                "Ton programme fait trop d'actions. Vérifie que tes boucles "
                "ont bien une condition d'arrêt !",
                "trop_actions",
            )

    def _dans_grille(self, x, y):
        return 0 <= x < COLONNES and 0 <= y < LIGNES

    def _solide(self, x, y):
        if y >= LIGNES:
            return True  # le sol
        if not self._dans_grille(x, y):
            return False
        case = self.grille[y][x]
        return case in SOLIDES or case in SOLIDES_DESTRUCTIBLES

    def _tomber(self):
        """Gravité : le lutin descend tant que la case en dessous est vide.

        Une case « V » (vide, abîme) sur la ligne de marche : le lutin y tombe et le niveau est perdu.
        """
        while self.y + 1 < LIGNES and not self._solide(self.x, self.y + 1):
            self.y += 1
        if self.y == LIGNES - 1 and self.grille[self.y][self.x] == "V":
            self._collision(
                self.x,
                self.y,
                "Ton lutin est tombé dans le vide ! Il faut un pont de blocs pour le traverser. Recommence.",
            )

    def _evenement(self, type_, **infos):
        evt = {"type": type_, "x": self.x, "y": self.y}
        evt.update(infos)
        self.evenements.append(evt)

    def _collision(self, nx, ny, message):
        """Enregistre la collision (pour l'animation) puis arrête le programme."""
        self._evenement("collision", cible_x=nx, cible_y=ny)
        raise LutinError(message, "collision")

    def _entier_positif(self, valeur, nom):
        if isinstance(valeur, bool) or not isinstance(valeur, int) or valeur < 1:
            raise LutinError(
                f"La hauteur de {nom}() doit être un nombre entier au moins égal à 1.",
                "argument",
            )
        return valeur

    # ------------------------------------------------------------------
    # Déplacements
    # ------------------------------------------------------------------
    def _pas_horizontal(self, dx, nom):
        self._compter()
        nx = self.x + dx
        if not 0 <= nx < COLONNES:
            raise LutinError(
                f"Ton lutin sortirait de la grille avec {nom}(). Vérifie ton chemin.",
                "limite",
            )
        if self._solide(nx, self.y):
            self._collision(
                nx,
                self.y,
                "Ton lutin a heurté un obstacle. Vérifie la hauteur de ton saut ou ton chemin.",
            )
        self.x = nx
        self._tomber()
        self._evenement(nom)

    def avancer(self):
        """Avance d'une case vers la droite, puis applique la gravité."""
        self._pas_horizontal(+1, "avancer")

    def reculer(self):
        """Recule d'une case vers la gauche, puis applique la gravité."""
        self._pas_horizontal(-1, "reculer")

    def _hauteur_devant(self):
        """Nombre de blocs empilés juste devant le lutin, à partir de sa hauteur (0 si libre)."""
        hauteur = 0
        y = self.y
        while y >= 0 and self._solide(self.x + 1, y):
            hauteur += 1
            y -= 1
        return hauteur

    def sauter(self, hauteur=1):
        """Saut vertical pur : le lutin monte de `hauteur` cases. Pas de gravité.

        Règle de chute : s'il y a un obstacle devant, le saut doit avoir exactement sa hauteur.
        Sinon le lutin tombe dans un trou et le niveau est perdu.
        """
        self._compter()
        hauteur = self._entier_positif(hauteur, "sauter")
        devant = self._hauteur_devant()
        if devant and hauteur != devant:
            self._collision(
                self.x + 1,
                self.y,
                f"Ton lutin est tombé dans un trou : il y a {devant} bloc(s) devant toi, "
                f"et ton saut était de {hauteur}. Mesure l'obstacle avec mesurer_hauteur() "
                "et saute de la même hauteur.",
            )
        ny = self.y - hauteur
        if ny < 0:
            raise LutinError(
                "Ton lutin sauterait en dehors de la grille. Essaie un saut moins haut.",
                "limite",
            )
        for yy in range(self.y - 1, ny - 1, -1):
            if self._solide(self.x, yy):
                self._collision(
                    self.x,
                    yy,
                    "Ton lutin a heurté le plafond ou un obstacle pendant son saut. "
                    "Essaie un saut moins haut.",
                )
        self.y = ny
        self._evenement("sauter", hauteur=hauteur)

    def descendre(self, hauteur=1):
        """Descend verticalement de `hauteur` cases, puis applique la gravité."""
        self._compter()
        hauteur = self._entier_positif(hauteur, "descendre")
        ny = self.y + hauteur
        if ny >= LIGNES:
            raise LutinError(
                "Ton lutin descendrait sous le sol. Essaie une hauteur plus petite.",
                "limite",
            )
        for yy in range(self.y + 1, ny + 1):
            if self._solide(self.x, yy):
                self._collision(
                    self.x,
                    yy,
                    "Ton lutin a heurté un obstacle en descendant. Vérifie ton chemin.",
                )
        self.y = ny
        self._tomber()
        self._evenement("descendre", hauteur=hauteur)

    def attendre(self):
        """Pause d'une image : utile pour synchroniser l'animation."""
        self._compter()
        self._evenement("attendre")

    # ------------------------------------------------------------------
    # Interactions avec la grille
    # ------------------------------------------------------------------
    def _buisson_devant(self):
        return self._dans_grille(self.x + 1, self.y) and self.grille[self.y][self.x + 1] == "D"

    def devant_est_buisson(self):
        """True si un buisson (D) bloque la case juste devant le lutin."""
        self._compter()
        return self._buisson_devant()

    def couper(self):
        """Coupe le buisson juste devant le lutin.

        Un buisson fait deux cases : on coupe toute la colonne, du sol vers le
        haut, pour qu'il ne reste rien au-dessus du chemin.
        """
        self._compter()
        if not self._buisson_devant():
            raise LutinError(
                "Il n'y a aucun buisson à couper juste devant ton lutin.",
                "absence",
            )
        cx = self.x + 1
        cy = self.y
        while cy >= 0 and self.grille[cy][cx] == "D":
            self.grille[cy][cx] = "."
            cy -= 1
        self._evenement("couper", cible_x=cx, cible_y=self.y)

    def ouvrir(self):
        """Ouvre le coffre s'il est sur la case du lutin ou juste à côté."""
        self._compter()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                cx, cy = self.x + dx, self.y + dy
                if self._dans_grille(cx, cy) and self.grille[cy][cx] == "P":
                    self.gagne = True
                    self._evenement("ouvrir")
                    raise Victoire()
        raise LutinError(
            "Il n'y a pas de coffre à côté de ton lutin. Avance vers le coffre à cadeaux !",
            "absence",
        )

    def mesurer_hauteur(self):
        """Renvoie le nombre de blocs empilés juste devant le lutin, à partir de sa hauteur.

        0 : la case devant est libre. 1 : un bloc. 2 : deux blocs empilés, etc.
        """
        self._compter()
        hauteur = self._hauteur_devant()
        self.lectures.append(("mesurer_hauteur", hauteur))
        return hauteur

    def print(self, message):
        """Affiche un message dans la console du jeu."""
        self._compter()
        self.impressions.append(str(message))

    def lire_pancarte(self):
        """Renvoie le nombre écrit sur la pancarte juste devant le lutin."""
        self._compter()
        cle = (self.x + 1, self.y)
        if cle not in self.pancartes:
            raise LutinError("Il n'y a pas de pancarte juste devant ton lutin.", "absence")
        valeur = self.pancartes[cle]
        self.lectures.append(("lire_pancarte", valeur))
        return valeur

    def lire_panneau(self):
        """Renvoie l'indication du panneau : "haut" ou "bas"."""
        self._compter()
        if "sens" not in self.valeurs:
            raise LutinError("Il n'y a pas de panneau à lire dans ce niveau.", "absence")
        valeur = self.valeurs["sens"]
        self.lectures.append(("lire_panneau", valeur))
        return valeur

    def api(self):
        """Dictionnaire nom -> fonction, pour l'espace d'exécution du programme."""
        return {nom: getattr(self, nom) for nom in FONCTIONS}
