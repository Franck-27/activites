/**
 * Comparateur isolé VRM Mazat / GLB Meshy.
 * Aucun fichier du jeu principal ni du prototype VRM existant n'est modifié.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { VRMLoaderPlugin } from "@pixiv/three-vrm";

const VRM_URL = "./heroine-v1.vrm";
const GLB_URL = "https://raw.githubusercontent.com/Franck-27/activites/three-version/minecode/assets/references/heroine/Meshy_AI_Copper_Tailed_Mine_Heroine_20261222_texture-optimized.glb";
const TARGET_HEIGHT = 1.6;
const SPACING = 0.9;

const canvas = document.querySelector("#scene");
const loadingEl = document.querySelector("#loading");
const progressEl = document.querySelector("#progress");
const errorEl = document.querySelector("#error");
const statusEl = document.querySelector("#status");
const diagEl = document.querySelector("#diag");
const autoRotateEl = document.querySelector("#auto-rotate");
const gridEl = document.querySelector("#toggle-grid");
const axesEl = document.querySelector("#toggle-axes");

const diag = new Map();
function setDiag(key, value) { diag.set(key, String(value)); renderDiag(); }
function renderDiag() {
  diagEl.replaceChildren();
  for (const [key, value] of diag) {
    const row = document.createElement("div");
    row.className = "diag-row";
    const k = document.createElement("span"); k.className = "diag-key"; k.textContent = key;
    const v = document.createElement("span"); v.className = "diag-value"; v.textContent = value;
    row.append(k, v); diagEl.append(row);
  }
}
function setStatus(value, kind = "") { statusEl.textContent = value; statusEl.className = `status ${kind}`.trim(); }
function fail(label, error) {
  const detail = error?.message ?? String(error ?? "");
  errorEl.hidden = false;
  errorEl.textContent = detail ? label + "\\n" + detail : label;
  loadingEl.hidden = true;
  setStatus("Erreur de chargement", "error");
  console.error("[minecode-compare]", label, error);
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x23272e);
const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 1.8, 5.2);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.target.set(0, 0.82, 0);
controls.minDistance = 1.5;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.98;
controls.autoRotateSpeed = 0.8;

scene.add(new THREE.HemisphereLight(0xdce8ff, 0x403329, 1.8));
const key = new THREE.DirectionalLight(0xfff0dc, 2.2);
key.position.set(3, 6, 4); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -4; key.shadow.camera.right = 4;
key.shadow.camera.top = 4; key.shadow.camera.bottom = -2;
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key);
const fill = new THREE.DirectionalLight(0xbcd4ff, 0.8);
fill.position.set(-4, 3, -3); scene.add(fill);

const grid = new THREE.GridHelper(8, 16, 0x68717d, 0x3b424c);
grid.material.transparent = true; grid.material.opacity = 0.65; scene.add(grid);
const axes = new THREE.AxesHelper(1.5); axes.position.y = 0.003; axes.visible = false; scene.add(axes);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.2 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true; scene.add(floor);

const roots = { vrm: null, meshy: null };
const stats = {};
const views = {
  front: [0, 0.08, 1],
  "three-quarter": [0.62, 0.22, 1],
  profile: [1, 0.08, 0],
  back: [0, 0.08, -1],
};
function frame(view = "front") {
  const direction = new THREE.Vector3(...(views[view] || views.front)).normalize();
  const target = new THREE.Vector3(0, 0.82, 0);
  camera.position.copy(target).addScaledVector(direction, 5.2);
  camera.near = 0.05; camera.far = 100; camera.updateProjectionMatrix();
  controls.target.copy(target); controls.update();
  setDiag("Vue", view);
}
function normalizeAndPlace(root, x) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) throw new Error("Le modèle ne contient pas de géométrie mesurable.");
  const size = box.getSize(new THREE.Vector3());
  if (!Number.isFinite(size.y) || size.y <= 0) throw new Error("Hauteur de modèle invalide.");
  const scale = TARGET_HEIGHT / size.y;
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(root);
  const center = scaledBox.getCenter(new THREE.Vector3());
  root.position.x += x - center.x;
  root.position.y += -scaledBox.min.y;
  root.position.z += -center.z;
  root.updateMatrixWorld(true);
  return { height: size.y, scale, size: size.multiplyScalar(scale) };
}
function inspect(root) {
  let meshes = 0, skinned = 0, vertices = 0, triangles = 0;
  const materials = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    meshes++;
    if (o.isSkinnedMesh) skinned++;
    if (o.geometry?.attributes?.position) vertices += o.geometry.attributes.position.count;
    const indexCount = o.geometry?.index?.count ?? 0;
    triangles += indexCount ? indexCount / 3 : (o.geometry?.attributes?.position?.count ?? 0) / 3;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m) materials.add(m);
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
  });
  return { meshes, skinned, vertices, triangles: Math.round(triangles), materials: materials.size };
}
function fmt(v) { return v.toFixed(2) + " m"; }

async function loadVRM() {
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  const gltf = await loader.loadAsync(VRM_URL, (event) => {
    if (event.total) progressEl.textContent = "VRM " + Math.round(event.loaded / event.total * 100) + " %";
  });
  const vrm = gltf.userData.vrm;
  if (!vrm) throw new Error("Le fichier local n'a pas été reconnu comme VRM.");
  const root = new THREE.Group(); root.name = "VRM Mazat"; root.add(vrm.scene); scene.add(root);
  const dimensions = normalizeAndPlace(root, -SPACING);
  roots.vrm = root;
  stats.vrm = { ...inspect(root), dimensions, meta: vrm.meta?.name || "sans nom" };
}
async function loadMeshy() {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(GLB_URL, (event) => {
    if (event.total) progressEl.textContent = "Meshy " + Math.round(event.loaded / event.total * 100) + " %";
  });
  const root = gltf.scene;
  root.name = "Meshy GLB";
  scene.add(root);
  const dimensions = normalizeAndPlace(root, SPACING);
  roots.meshy = root;
  stats.meshy = { ...inspect(root), dimensions };
}

setDiag("Three.js", "r" + THREE.REVISION);
setDiag("Chargement VRM", "en attente");
setDiag("Chargement Meshy", "en attente");
setStatus("Chargement des modèles…", "warn");

const started = performance.now();
const results = await Promise.allSettled([loadVRM(), loadMeshy()]);
const elapsed = performance.now() - started;
const failures = results.filter((r) => r.status === "rejected");
if (failures.length) {
  const reasons = failures.map((r) => r.reason?.message ?? String(r.reason));
  fail("Un ou plusieurs modèles n'ont pas pu être chargés.", reasons.join("\\n"));
}
for (const name of ["vrm", "meshy"]) {
  const s = stats[name];
  if (!s) { setDiag(name === "vrm" ? "VRM" : "Meshy GLB", "échec"); continue; }
  setDiag(name === "vrm" ? "VRM — meshes" : "Meshy — meshes", s.meshes + " (" + s.skinned + " skinnés)");
  setDiag(name === "vrm" ? "VRM — sommets" : "Meshy — sommets", s.vertices.toLocaleString("fr-FR"));
  setDiag(name === "vrm" ? "VRM — triangles" : "Meshy — triangles", s.triangles.toLocaleString("fr-FR"));
  setDiag(name === "vrm" ? "VRM — hauteur" : "Meshy — hauteur", fmt(s.dimensions.size.y));
  setDiag(name === "vrm" ? "VRM — matériaux" : "Meshy — matériaux", s.materials);
}
setDiag("Échelle", "hauteur normalisée à 1,60 m");
setDiag("Durée chargement", Math.round(elapsed) + " ms");
setDiag("Meshopt", "décodeur Three.js activé");
if (!failures.length) setStatus("Les deux modèles sont chargés.", "ok");
else setStatus("Comparaison partielle : voir le message d'erreur.", "error");
loadingEl.hidden = true;
frame("front");

document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => frame(button.dataset.view)));
document.querySelector("#reset").addEventListener("click", () => { frame("front"); autoRotateEl.checked = false; controls.autoRotate = false; });
autoRotateEl.addEventListener("change", () => { controls.autoRotate = autoRotateEl.checked; });
gridEl.addEventListener("change", () => { grid.visible = gridEl.checked; });
axesEl.addEventListener("change", () => { axes.visible = axesEl.checked; });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});
window.__mineCodeCompare = { THREE, scene, camera, controls, renderer, roots, stats, frame };
