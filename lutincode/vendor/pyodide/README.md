# Pyodide (moteur Python dans le navigateur)

Ce dossier doit contenir la version **0.26.4** de Pyodide, pour que LutinCode
fonctionne sans aller chercher le moteur sur un site externe.

## Fichiers à placer ici

Extraire l'archive officielle `pyodide-0.26.4.tar.bz2` (page « Releases » du projet
Pyodide sur GitHub) et copier **directement dans ce dossier** les fichiers suivants :

- `pyodide.js`
- `pyodide.asm.js`
- `pyodide.asm.wasm`
- `python_stdlib.zip`
- `pyodide-lock.json`

Le dossier doit donc ressembler à :

```
lutincode/vendor/pyodide/
├── README.md
├── pyodide.js
├── pyodide.asm.js
├── pyodide.asm.wasm
├── python_stdlib.zip
└── pyodide-lock.json
```

Si le dossier est vide, le jeu essaie le CDN (`cdn.jsdelivr.net`), comme avant.

Licence : Pyodide est distribué sous licence MPL-2.0.
