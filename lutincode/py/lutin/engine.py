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
  W  planche (décor, on marche dessus)  Q  pot (solide, détruit par coup)
  K  tonneau (solide, sa solidité est dans objets["solidite"])  Z  dynamite (solide, explose si on frappe)
  A  cadenas (solide, ouvert par entrer_nombre)  O  noix de coco (cible de tirer)
  R  second pirate (cible interdite de tirer)  Y  clé (ramassée en passant ; ouvrir() la demande)
"""

COLONNES = 16
LIGNES = 10
SOLIDES = frozenset("GFMB|DNXQKZA")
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
    "droite",
    "gauche",
    "coup",
    "sauter_haut",
    "ramper",
    "detecter_obstacle",
    "ecouter_chaine",
    "ecouter_nombre",
    "lire_nombre",
    "entrer_nombre",
    "tourner",
    "tirer",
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

    def __init__(self, grille, valeurs, max_actions=ACTIONS_MAX, pancartes=None, objets=None):
        # grille : liste de 10 chaînes de 16 caractères, déjà résolue (plus de '?').
        self.grille = [list(ligne) for ligne in grille]
        self.valeurs = dict(valeurs)
        self.pancartes = dict(pancartes or {})  # (x, y) -> valeur écrite sur la pancarte
        # objets : {"cadenas": {(x, y): code}, "danger": {x: "bas"|"haut"}, "solidite": {(x, y): n}}
        self.objets = {"cadenas": {}, "danger": {}, "solidite": {}}
        for cle, contenu in (objets or {}).items():
            self.objets[cle] = dict(contenu)
        self.direction = 1  # sens de tir : 1 = droite, -1 = gauche (tourner() le change)
        self.posture = None  # (x, "saut") ou (x, "rampe") : posture prise sur la case x
        # Clé : si le niveau en contient une, ouvrir() exige de l'avoir ramassée.
        self.cle_requise = any("Y" in ligne for ligne in self.grille)
        self.cle = False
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
        self._verifier_danger_de_planche()
        self.x = nx
        self.posture = None
        self._tomber()
        self._ramasser()
        self._evenement(nom)

    def _ramasser(self):
        """Ramasse la clé si le lutin se tient dessus."""
        if self.grille[self.y][self.x] == "Y":
            self.grille[self.y][self.x] = "."
            self.cle = True
            self._evenement("cle")

    def _verifier_danger_de_planche(self):
        """Quitter une planche dangereuse exige la bonne posture : saut pour la pieuvre (bas),
        ramper pour la mouette (haut). Sinon le lutin est attrapé et le niveau est perdu."""
        danger = self.objets["danger"].get(self.x)
        if danger == "bas" and self.posture != (self.x, "saut"):
            self._collision(
                self.x,
                self.y,
                "Le rat t'a attrapé ! Il fallait sauter sur la planche quand il surgissait.",
            )
        if danger == "haut" and self.posture != (self.x, "rampe"):
            self._collision(
                self.x,
                self.y,
                "La chauve-souris t'a percuté ! Il fallait ramper pour la laisser passer.",
            )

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
        self.posture = (self.x, "saut")
        self._ramasser()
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
        self._ramasser()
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
        if self.cle_requise and not self.cle:
            raise LutinError(
                "Tu n'as pas encore la clé. Ramasse-la avant d'ouvrir le coffre.",
                "absence",
            )
        if any("O" in ligne for ligne in self.grille):
            raise LutinError(
                "Il reste des noix de coco à toucher. Tire sur toutes les noix avant d'ouvrir le coffre.",
                "absence",
            )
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

    # ------------------------------------------------------------------
    # Fonctions du guide Pyrates
    # ------------------------------------------------------------------
    def droite(self):
        """Déplace le lutin d'une case vers la droite (gravité appliquée)."""
        self._pas_horizontal(+1, "droite")

    def gauche(self):
        """Déplace le lutin d'une case vers la gauche (gravité appliquée)."""
        self._pas_horizontal(-1, "gauche")

    def sauter_haut(self):
        """Grand saut : 3 cases de haut (pour atteindre la plateforme supérieure)."""
        self.sauter(3)

    def ramper(self):
        """Se baisse sur place : laisse passer la mouette (danger haut)."""
        self._compter()
        self.posture = (self.x, "rampe")
        self._evenement("ramper")

    def detecter_obstacle(self):
        """True s'il y a un obstacle ou un trou juste devant le lutin."""
        self._compter()
        nx = self.x + 1
        if not self._dans_grille(nx, self.y):
            return False
        return self._solide(nx, self.y) or self.grille[self.y][nx] == "V"

    def coup(self):
        """Frappe ce qui est juste devant : un pot (Q) disparaît ; un tonneau (K) perd de la solidité.

        Quand le tonneau n'a plus de solidité, il laisse la dynamite (Z). Frapper la dynamite
        la fait exploser : le niveau est perdu.
        """
        self._compter()
        cx, cy = self.x + 1, self.y
        if not self._dans_grille(cx, cy):
            raise LutinError("Il n'y a rien à frapper devant ton lutin.", "absence")
        case = self.grille[cy][cx]
        if case == "Q":
            self.grille[cy][cx] = "."
            self._evenement("coup", cible_x=cx, cible_y=cy)
        elif case == "K":
            cle = (cx, cy)
            restant = self.objets["solidite"].get(cle, 1) - 1
            self.objets["solidite"][cle] = restant
            if restant <= 0:
                self.grille[cy][cx] = "Z"
            self._evenement("coup", cible_x=cx, cible_y=cy)
        elif case == "Z":
            self._collision(
                cx,
                cy,
                "La dynamite a explosé ! Il ne fallait pas frapper la dynamite. Recommence.",
            )
        else:
            raise LutinError("Il n'y a rien à frapper devant ton lutin.", "absence")

    def ecouter_chaine(self):
        """Le canari annonce le danger de la planche : "bas" (rat) ou "haut" (chauve-souris)."""
        self._compter()
        danger = self.objets["danger"].get(self.x)
        if danger is None:
            raise LutinError("Le canari ne voit aucun danger sur cette planche.", "absence")
        self.lectures.append(("ecouter_chaine", danger))
        return danger

    def ecouter_nombre(self):
        """Le canari donne le nombre tiré pour cette partie."""
        self._compter()
        if "perroquet" not in self.valeurs:
            raise LutinError("Le perroquet n'a rien à dire dans ce niveau.", "absence")
        valeur = self.valeurs["perroquet"]
        self.lectures.append(("ecouter_nombre", valeur))
        return valeur

    def lire_nombre(self):
        """Lit le nombre écrit sur la bouteille juste devant le lutin (comme lire_pancarte)."""
        self._compter()
        cle = (self.x + 1, self.y)
        if cle not in self.pancartes:
            raise LutinError("Il n'y a pas de bouteille juste devant ton lutin.", "absence")
        valeur = self.pancartes[cle]
        self.lectures.append(("lire_nombre", valeur))
        return valeur

    def entrer_nombre(self, nombre):
        """Entre un code dans le cadenas juste devant le lutin.

        Bon code : le cadenas s'ouvre. Mauvais code : la trappe s'ouvre sous le pirate, qui tombe sur les piques.
        """
        self._compter()
        if isinstance(nombre, bool) or not isinstance(nombre, int):
            raise LutinError("Le code du cadenas doit être un nombre entier.", "argument")
        cx, cy = self.x + 1, self.y
        if (cx, cy) not in self.objets["cadenas"]:
            raise LutinError("Il n'y a pas de cadenas juste devant ton lutin.", "absence")
        if nombre != self.objets["cadenas"][(cx, cy)]:
            self._collision(
                self.x,
                self.y,
                "Mauvais code ! La trappe s'est ouverte sous ton lutin, il est tombé sur les piques. Recommence.",
            )
        self.grille[cy][cx] = "."
        self._evenement("entrer_nombre")

    def tourner(self):
        """Change le sens de tir : droite puis gauche puis droite..."""
        self._compter()
        self.direction = -self.direction
        self._evenement("tourner")

    def tirer(self, distance):
        """Tire à `distance` cases devant, dans le sens courant (trajectoire instantanée).

        Une noix de coco (O) est retirée ; le second pirate (R) fait perdre ; une case vide
        ne fait rien.
        """
        self._compter()
        if isinstance(distance, bool) or not isinstance(distance, int) or distance < 1:
            raise LutinError("La distance de tir doit être un entier au moins égal à 1.", "argument")
        cx = self.x + self.direction * distance
        if not self._dans_grille(cx, self.y):
            raise LutinError("Ton tir sort de la grille. Vise plus près.", "limite")
        case = self.grille[self.y][cx]
        if case == "R":
            self._collision(cx, self.y, "Tu as tiré sur l'autre pirate ! Recommence.")
        if case == "O":
            self.grille[self.y][cx] = "."
        if case == "Z":
            # Une dynamite touchée explose : elle détruit les rochers (O) juste à côté.
            self.grille[self.y][cx] = "."
            for voisin in (cx - 1, cx, cx + 1):
                if self._dans_grille(voisin, self.y) and self.grille[self.y][voisin] == "O":
                    self.grille[self.y][voisin] = "."
            self._evenement("explosion", cible_x=cx, cible_y=self.y)
            return
        self._evenement("tirer", cible_x=cx, cible_y=self.y)

    def api(self):
        """Dictionnaire nom -> fonction, pour l'espace d'exécution du programme."""
        return {nom: getattr(self, nom) for nom in FONCTIONS}
