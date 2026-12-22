# Serveur local du prototype VRM (Windows PowerShell)
# Usage : clic droit > Exécuter avec PowerShell, ou :
#   powershell -ExecutionPolicy Bypass -File .\serve.ps1
# Puis ouvrir http://127.0.0.1:8773/vrm-test.html

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8773

Write-Host "Prototype VRM : http://127.0.0.1:$port/vrm-test.html"
Write-Host "Dossier servi : $root"
Write-Host "Arrêt : Ctrl+C"
Write-Host ""

if (Get-Command py -ErrorAction SilentlyContinue) {
  py -m http.server $port --bind 127.0.0.1 --directory $root
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
  python -m http.server $port --bind 127.0.0.1 --directory $root
} else {
  throw "Python est introuvable. Installe Python ou lance un autre serveur statique sur le dossier $root."
}
