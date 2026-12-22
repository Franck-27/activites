/**
 * Prototype VRM isolé — Mine Code
 *
 * Objectif : charger heroine-v1.vrm avec GLTFLoader + VRMLoaderPlugin,
 * l'afficher sur fond neutre avec une caméra orbitale, une grille et des axes,
 * puis afficher les mesures et les statistiques de chargement.
 *
 * Ce fichier est volontairement indépendant de lib/scene3d.js et de js/app.js.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRMLoaderPlugin } from "@pixiv/three-vrm";

const THREE_VRM_VERSION = "3.7.0";
const VRM_URL = "./heroine-v1.vrm";
const VRM_FILE_LABEL = "heroine-v1.vrm (27,66 Mo)";

const canvas = document.querySelector("#scene");
const loadingEl = document.querySelector("#loading");
const progressEl = document.querySelector("#progress");
const errorEl = document.querySelector("#error");
const statusEl = document.querySelector("#status");
const diagEl = document.querySelector("#diag");
const autoRotateEl = document.querySelector("#auto-rotate");
const gridEl = document.querySelector("#toggle-grid");
const axesEl = document.querySelector("#toggle-axes");
const idleEl = document.querySelector("#toggle-idle");

// ---------------------------------------------------------------------------
// Diagnostic
// ---------------------------------------------------------------------------

const diag = new Map();

function setDiag(key, value) {
  diag.set(key, String(value));
  renderDiag();
}

function renderDiag() {
  diagEl.replaceChildren();
  for (const [key, value] of diag) {
    const row = document.createElement("div");
    row.className = "diag-row";
    const k = document.createElement("span");
    k.className = "diag-key";
    k.textContent = key;
    const v = document.createElement("span");
    v.className = "diag-value";
    v.textContent = value;
    row.append(k, v);
    diagEl.append(row);
  }
}

function setStatus(text, kind = "") {
  statusEl.textContent = text;
  statusEl.className = `status ${kind}`.trim();
}

function showError(message, cause) {
  const detail = cause?.message ?? (typeof cause === "string" ? cause : "");
  const text = detail ? `${message}\n${detail}` : message;
  loadingEl.hidden = true;
  errorEl.hidden = false;
  errorEl.textContent = text;
  setStatus("Erreur", "error");
  console.error("[vrm-test]", message, cause ?? "");
}

// ---------------------------------------------------------------------------
// Scène, renderer, caméra
// ---------------------------------------------------------------------------

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
// MToon est conçu pour un rendu toon : on évite ACES au premier essai.
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x23272e);

const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.05,
  100
);
camera.position.set(2.4, 1.8, 3.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 0.8, 0);
controls.minDistance = 0.5;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * 0.98;
controls.autoRotateSpeed = 1.2;
controls.update();

// Lumière principale + remplissage. La lumière hémisphérique évite les zones
// totalement noires sur les matériaux MToon.
const hemi = new THREE.HemisphereLight(0xdce8ff, 0x3b3028, 1.7);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff2dd, 2.1);
keyLight.position.set(3, 6, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -2.5;
keyLight.shadow.camera.right = 2.5;
keyLight.shadow.camera.top = 2.8;
keyLight.shadow.camera.bottom = -1;
keyLight.shadow.camera.near = 0.1;
keyLight.shadow.camera.far = 20;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xbcd4ff, 0.75);
fillLight.position.set(-4, 2.5, -3);
scene.add(fillLight);

const grid = new THREE.GridHelper(6, 12, 0x6b7280, 0x3b4048);
grid.position.y = 0;
grid.material.transparent = true;
grid.material.opacity = 0.7;
scene.add(grid);

const axes = new THREE.AxesHelper(1.5);
axes.position.y = 0.002;
scene.add(axes);

// Plan discret qui reçoit l'ombre, sous la grille.
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(6, 6),
  new THREE.ShadowMaterial({ opacity: 0.24 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -0.002;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// ---------------------------------------------------------------------------
// État du modèle
// ---------------------------------------------------------------------------

let vrm = null;
let vrmRoot = null;
let modelBox = null;
const modelSize = new THREE.Vector3(1, 1, 1);
const modelCenter = new THREE.Vector3(0, 0.8, 0);
let loadStarted = 0;
let loaded = false;

// Animation procédurale légère : respiration du torse et clignements.
// La pose des bras reste volontairement inchangée à ce stade.
let idleEnabled = true;
let idleTime = 0;
let blinkCountdown = 2.4;
let blinkRemaining = 0;
const blinkDuration = 0.16;
let blinkWeight = 0;
const breathBones = [];
const breathOffsetQuaternion = new THREE.Quaternion();
const breathAxis = new THREE.Vector3(1, 0, 0);

// Accès de diagnostic pour les vérifications dans la console (prototype isolé).
window.__vrmTest = {
  THREE,
  scene,
  camera,
  controls,
  renderer,
  get vrm() { return vrm; },
  get root() { return vrmRoot; },
  get box() { return modelBox; },
  frame,
};

// ---------------------------------------------------------------------------
// Cadrage
// ---------------------------------------------------------------------------

const VIEWS = {
  front: [0, 0.08, 1],
  "three-quarter": [0.8, 0.32, 1],
  profile: [1, 0.08, 0],
  back: [0, 0.08, -1],
};

function frame(view = "three-quarter") {
  if (!modelBox) return;

  const distance = Math.max(modelSize.x, modelSize.y, modelSize.z) * 2.15;
  const direction = new THREE.Vector3(...(VIEWS[view] ?? VIEWS["three-quarter"])).normalize();
  const target = modelCenter.clone();

  camera.position.copy(target).addScaledVector(direction, distance);
  camera.near = Math.max(0.01, distance / 100);
  camera.far = distance * 10;
  camera.updateProjectionMatrix();

  controls.target.copy(target);
  controls.update();
  setDiag("Vue", view);
}

// ---------------------------------------------------------------------------
// Chargement
// ---------------------------------------------------------------------------

const loader = new GLTFLoader();
loader.register((parser) => new VRMLoaderPlugin(parser));

setDiag("Three.js", `r${THREE.REVISION}`);
setDiag("three-vrm", THREE_VRM_VERSION);
setDiag("Fichier", VRM_FILE_LABEL);
setDiag("Statut", "chargement…");

loadStarted = performance.now();
setStatus("Chargement du VRM…", "warn");

loader.load(
  VRM_URL,
  (gltf) => {
    try {
      onLoaded(gltf);
    } catch (error) {
      showError("Le VRM est chargé mais son installation a échoué.", error);
    }
  },
  (event) => {
    if (event.total) {
      progressEl.textContent = `${Math.round((event.loaded / event.total) * 100)} %`;
    } else {
      progressEl.textContent = `${(event.loaded / 1048576).toFixed(1)} Mo`;
    }
  },
  (error) => showError("Impossible de charger le VRM.", error)
);

function onLoaded(gltf) {
  const loadMs = performance.now() - loadStarted;
  vrm = gltf.userData.vrm;

  if (!vrm) {
    throw new Error("userData.vrm absent : le fichier n'est pas un VRM reconnu.");
  }

  // Contraintes VRM : pas de rotateVRM0 (VRM 1.0), pas d'optimisation
  // destructive, et pas de frustum culling sur les maillages skinnés.
  vrm.scene.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    object.frustumCulled = false;
  });

  vrmRoot = new THREE.Group();
  vrmRoot.name = "VrmRoot";
  vrmRoot.add(vrm.scene);
  scene.add(vrmRoot);
  vrmRoot.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(vrmRoot);
  if (rawBox.isEmpty()) {
    throw new Error("Boîte englobante vide : géométrie ou transforms invalides.");
  }

  const rawCenter = rawBox.getCenter(new THREE.Vector3());

  // Pieds au sol (y = 0) et centrage horizontal, sans changer l'échelle.
  vrmRoot.position.set(-rawCenter.x, -rawBox.min.y, -rawCenter.z);
  vrmRoot.updateMatrixWorld(true);

  modelBox = new THREE.Box3().setFromObject(vrmRoot);
  modelBox.getSize(modelSize);
  modelBox.getCenter(modelCenter);

  const stats = collectStats(gltf);
  const json = gltf.parser?.json ?? {};
  const vrmExtension = json.extensions?.VRMC_vrm ?? {};
  const springExtension = json.extensions?.VRMC_springBone ?? {};

  setDiag("Statut", "chargé");
  setDiag("Temps de chargement", `${loadMs.toFixed(0)} ms`);
  setDiag("Boîte englobante", formatSize(modelSize));
  setDiag("Min / max Y", `${modelBox.min.y.toFixed(3)} m / ${modelBox.max.y.toFixed(3)} m`);
  setDiag("Meshes Three.js", `${stats.meshes} (dont ${stats.skinned} skinnés)`);
  setDiag("Maillages glTF", String(json.meshes?.length ?? "?"));
  setDiag("Matériaux", String(stats.materials));
  setDiag("Sommets", stats.vertices.toLocaleString("fr-FR"));
  setDiag("Triangles", stats.triangles.toLocaleString("fr-FR"));
  setDiag("Os humanoid", String(Object.keys(vrmExtension.humanoid?.humanBones ?? {}).length));
  setDiag(
    "Expressions",
    String(
      Object.keys(vrmExtension.expressions?.preset ?? {}).length +
        Object.keys(vrmExtension.expressions?.custom ?? {}).length
    )
  );
  setDiag("Spring bones", `${springExtension.springs?.length ?? 0} chaînes`);
  setDiag("VRM", `spec ${vrmExtension.specVersion ?? "?"} — ${vrm.meta?.name ?? "sans nom"}`);
  setDiag("Note", "T-pose : le VRM ne contient aucune animation.");

  // Respiration répartie sur la colonne et la cage thoracique.
  // Les amplitudes restent faibles pour éviter de déformer les épaules ou le cou.
  const breathingRig = [
    { bone: "spine", rotation: 0.006, scale: 0 },
    { bone: "chest", rotation: 0.014, scale: 0.008 },
    { bone: "upperChest", rotation: 0.022, scale: 0 },
  ];
  for (const config of breathingRig) {
    const node = vrm.humanoid.getNormalizedBoneNode(config.bone);
    if (!node || breathBones.some((entry) => entry.node === node)) continue;
    breathBones.push({
      name: config.bone,
      node,
      rotation: config.rotation,
      scale: config.scale,
      baseQuaternion: node.quaternion.clone(),
      baseScale: node.scale.clone(),
    });
  }

  setDiag("Idle procédural", "respiration thoracique + clignement");
  setDiag(
    "Os respiration",
    breathBones.map((entry) => entry.name + ":" + entry.node.name).join(", ") || "indisponible"
  );

  frame("three-quarter");
  loadingEl.hidden = true;
  loaded = true;
  setStatus("Chargé — idle procédural activé", "ok");

  console.info("[vrm-test] Three.js r" + THREE.REVISION);
  console.info("[vrm-test] three-vrm " + THREE_VRM_VERSION);
  console.info("[vrm-test] VRM chargé en " + loadMs.toFixed(0) + " ms", vrm);
  console.info("[vrm-test] statistiques", {
    ...stats,
    taille: modelSize.toArray(),
    boite: {
      min: modelBox.min.toArray(),
      max: modelBox.max.toArray(),
    },
    specVersion: vrmExtension.specVersion,
    meta: vrm.meta,
  });
}

function collectStats(gltf) {
  let meshes = 0;
  let skinned = 0;
  let vertices = 0;
  let triangles = 0;
  const materials = new Set();

  vrm.scene.traverse((object) => {
    if (!object.isMesh) return;
    meshes += 1;
    if (object.isSkinnedMesh) skinned += 1;

    const list = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) {
      if (material) materials.add(material.uuid);
    }

    const geometry = object.geometry;
    const position = geometry?.attributes?.position;
    if (position) vertices += position.count;
    if (geometry?.index) triangles += geometry.index.count / 3;
    else if (position) triangles += position.count / 3;
  });

  return {
    meshes,
    skinned,
    materials: materials.size,
    vertices,
    triangles: Math.round(triangles),
  };
}

function formatSize(size) {
  return `${size.x.toFixed(3)} × ${size.y.toFixed(3)} × ${size.z.toFixed(3)} m`;
}

// ---------------------------------------------------------------------------
// Contrôles
// ---------------------------------------------------------------------------

for (const button of document.querySelectorAll("[data-view]")) {
  button.addEventListener("click", () => frame(button.dataset.view));
}

document.querySelector("#reset").addEventListener("click", () => {
  autoRotateEl.checked = false;
  controls.autoRotate = false;
  frame("three-quarter");
});

autoRotateEl.addEventListener("change", () => {
  controls.autoRotate = autoRotateEl.checked;
});

gridEl.addEventListener("change", () => {
  grid.visible = gridEl.checked;
  shadowPlane.visible = gridEl.checked;
});

axesEl.addEventListener("change", () => {
  axes.visible = axesEl.checked;
});

idleEl.addEventListener("change", () => {
  idleEnabled = idleEl.checked;
  if (!idleEnabled) resetProceduralIdle();
  setDiag("Idle procédural", idleEnabled ? "activé" : "désactivé");
});

function resetProceduralIdle() {
  blinkWeight = 0;
  blinkRemaining = 0;
  for (const entry of breathBones) {
    entry.node.quaternion.copy(entry.baseQuaternion);
    entry.node.scale.copy(entry.baseScale);
  }
  vrm?.expressionManager?.setValue("blink", 0);
}

function updateProceduralIdle(delta) {
  if (!vrm || !idleEnabled) return;

  idleTime += delta;

  // Cycle respiratoire lent (4,2 s) : inspiration progressive, expiration douce.
  // La cage thoracique s'ouvre légèrement, tandis que la colonne accompagne le mouvement.
  const breathPhase = (idleTime / 4.2) * Math.PI * 2;
  const inhale = 0.5 - 0.5 * Math.cos(breathPhase);
  const breathWave = Math.sin(breathPhase);

  for (const entry of breathBones) {
    const angle = entry.rotation * breathWave;
    breathOffsetQuaternion.setFromAxisAngle(breathAxis, angle);
    entry.node.quaternion.copy(entry.baseQuaternion).multiply(breathOffsetQuaternion);
    const expansion = entry.scale * inhale;
    entry.node.scale.set(
      entry.baseScale.x * (1 + expansion),
      entry.baseScale.y,
      entry.baseScale.z * (1 + expansion * 1.5)
    );
  }

  // Clignement périodique avec une fermeture/ouverture douce.
  if (blinkRemaining > 0) {
    blinkRemaining = Math.max(0, blinkRemaining - delta);
    const progress = 1 - blinkRemaining / blinkDuration;
    blinkWeight = Math.sin(progress * Math.PI);
  } else {
    blinkWeight = 0;
    blinkCountdown -= delta;
    if (blinkCountdown <= 0) {
      blinkRemaining = blinkDuration;
      blinkCountdown = 2.8 + Math.random() * 2.4;
    }
  }

  vrm.expressionManager?.setValue("blink", blinkWeight);
}

// ---------------------------------------------------------------------------
// Boucle de rendu
// ---------------------------------------------------------------------------

const timer = new THREE.Timer();
timer.connect(document);
let frameCount = 0;
let fpsStarted = performance.now();
let fps = 0;

function animate() {
  requestAnimationFrame(animate);

  timer.update();
  const delta = Math.min(timer.getDelta(), 0.1);
  if (vrm) {
    vrm.update(delta); // humanoid, lookAt, expressions, spring bones, matériaux
    updateProceduralIdle(delta);
  }
  controls.update();
  renderer.render(scene, camera);

  frameCount += 1;
  const now = performance.now();
  if (now - fpsStarted >= 500) {
    fps = (frameCount * 1000) / (now - fpsStarted);
    frameCount = 0;
    fpsStarted = now;
    setDiag("FPS", fps.toFixed(0));
    setDiag("Draw calls", String(renderer.info.render.calls));
    setDiag("Triangles rendus", renderer.info.render.triangles.toLocaleString("fr-FR"));
    setDiag("Textures GPU", String(renderer.info.memory.textures));
    setDiag("Géométries GPU", String(renderer.info.memory.geometries));
  }
}

animate();

// ---------------------------------------------------------------------------
// Erreurs globales et redimensionnement
// ---------------------------------------------------------------------------

window.addEventListener("error", (event) => {
  if (loaded) showError("Erreur JavaScript après chargement.", event.error ?? event.message);
});

window.addEventListener("unhandledrejection", (event) => {
  if (loaded) showError("Promesse rejetée après chargement.", event.reason);
});

renderer.domElement.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  showError("Contexte WebGL perdu.");
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});
