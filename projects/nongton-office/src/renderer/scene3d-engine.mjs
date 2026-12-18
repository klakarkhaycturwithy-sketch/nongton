import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { buildVillageMapFromLayout } from "./village-map.mjs";
import { ensureDynamicCharacterRigs } from "./scene3d-character-factory.mjs";
import { WEATHER_MODES, createVillageWeatherSystem } from "./weather-system.mjs";
import {
  TIME_PHASES,
  resolvePhaseForHour,
  createLightingRig,
  attachVillagePointLights,
  createFireflies,
  applyTimePhaseLighting,
  collectVillageAnimNodes,
  createSmokeStream,
  stepVillageAnimations
} from "./scene3d-lighting.mjs";

const ORTHO_FRUSTUM = 58.0;
const TIME_MODE_CYCLE = Object.freeze(["auto", ...TIME_PHASES]);

function applyPixelTextures(rootObj) {
  const outlineCandidates = [];
  rootObj.traverse((node) => {
    if (!node.isMesh || !node.material) {
      return;
    }
    node.castShadow = true;
    node.receiveShadow = true;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of materials) {
      if (mat.map) {
        mat.map.magFilter = THREE.NearestFilter;
        mat.map.minFilter = THREE.NearestFilter;
        mat.map.generateMipmaps = false;
        mat.map.needsUpdate = true;
      }
    }
    const isGlass = materials.some((mat) => mat.transparent || mat.opacity < 0.9);
    if (!isGlass && node.geometry) {
      outlineCandidates.push(node);
    }
  });
  return outlineCandidates;
}

function scheduleProgressiveOutlines(candidates, outlineSegments, isEnabledFn) {
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b1d16, transparent: true, opacity: 0.35 });
  const batchSize = 90;
  let cursor = 0;

  function processBatch() {
    const stopAt = Math.min(cursor + batchSize, candidates.length);
    for (; cursor < stopAt; cursor += 1) {
      const mesh = candidates[cursor];
      const edges = new THREE.EdgesGeometry(mesh.geometry, 42);
      const line = new THREE.LineSegments(edges, edgeMat);
      line.visible = isEnabledFn();
      mesh.add(line);
      outlineSegments.push(line);
    }
    if (cursor < candidates.length) {
      requestAnimationFrame(processBatch);
    }
  }
  requestAnimationFrame(processBatch);
}

export async function createThreeVillageEngine(canvas, layout) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const lightingRig = createLightingRig(scene);
  const loader = new GLTFLoader();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const villageMap = buildVillageMapFromLayout(layout);

  const aspect = Math.max(0.5, canvas.clientWidth / Math.max(1, canvas.clientHeight));
  const orthoCam = new THREE.OrthographicCamera(
    (-ORTHO_FRUSTUM * aspect) / 2,
    (ORTHO_FRUSTUM * aspect) / 2,
    ORTHO_FRUSTUM / 2,
    -ORTHO_FRUSTUM / 2,
    -120,
    260
  );
  orthoCam.position.set(60, 52, 60);

  const perspCam = new THREE.PerspectiveCamera(36, aspect, 0.5, 320);
  perspCam.position.set(52, 38, 54);

  let activeCam = orthoCam;
  let cameraMode = "ortho";
  let outlineEnabled = true;
  let timeMode = "auto";
  let activePhase = resolvePhaseForHour(new Date().getHours());
  let weatherMode = "auto";
  let effectiveWeather = "clear";
  let currentFocusKey = "all";
  const targetVec = new THREE.Vector3(0, 2.6, 0);
  let targetZoom = villageMap.cameraPresets.all?.orthoZoom || 0.94;
  let zoomTransitionActive = false;

  const controls = new OrbitControls(activeCam, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.copy(targetVec);
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 10;
  controls.maxDistance = 120;
  controls.addEventListener("start", () => {
    zoomTransitionActive = false;
  });
  controls.update();

  const glbBytes = await window.officeApi.loadModelBytes();
  const gltf = await loader.parseAsync(glbBytes, "");
  const modelRoot = gltf.scene;
  const outlineSegments = [];
  const outlineCandidates = applyPixelTextures(modelRoot);
  scene.add(modelRoot);
  scheduleProgressiveOutlines(outlineCandidates, outlineSegments, () => outlineEnabled);

  attachVillagePointLights(lightingRig, scene);
  createFireflies(lightingRig, scene, 24);
  applyTimePhaseLighting(scene, lightingRig, activePhase);
  const weatherSystem = createVillageWeatherSystem(THREE, scene, lightingRig.fireflies);
  effectiveWeather = weatherSystem.applyWeatherState(weatherMode, activePhase);

  const villageAnim = collectVillageAnimNodes(modelRoot);
  const smokePuffs = createSmokeStream(scene, { x: 22.45, y: 1.25, z: 4.2 });

  function resize(width, height) {
    const safeW = Math.max(320, width);
    const safeH = Math.max(200, height);
    const nextAspect = safeW / safeH;
    renderer.setSize(safeW, safeH, false);
    orthoCam.left = (-ORTHO_FRUSTUM * nextAspect) / 2;
    orthoCam.right = (ORTHO_FRUSTUM * nextAspect) / 2;
    orthoCam.top = ORTHO_FRUSTUM / 2;
    orthoCam.bottom = -ORTHO_FRUSTUM / 2;
    orthoCam.updateProjectionMatrix();
    perspCam.aspect = nextAspect;
    perspCam.updateProjectionMatrix();
  }

  function setFocusPreset(presetKey) {
    currentFocusKey = presetKey;
    const preset = villageMap.cameraPresets[presetKey] || villageMap.cameraPresets.all;
    targetVec.set(preset.targetX, preset.targetY, preset.targetZ);
    targetZoom = preset.orthoZoom;
    zoomTransitionActive = true;
  }

  function focusWorldPoint(worldX, worldY, worldZ, zoomLevel = 2.35, zoneKey = "custom") {
    currentFocusKey = zoneKey;
    targetVec.set(worldX, worldY + 0.8, worldZ);
    targetZoom = zoomLevel;
    zoomTransitionActive = true;
  }

  function syncClockPhase() {
    if (timeMode !== "auto") {
      return activePhase;
    }
    const nextPhase = resolvePhaseForHour(new Date().getHours());
    if (nextPhase !== activePhase) {
      activePhase = nextPhase;
      applyTimePhaseLighting(scene, lightingRig, activePhase);
      effectiveWeather = weatherSystem.applyWeatherState(weatherMode, activePhase);
    }
    return activePhase;
  }

  function cycleTimeMode() {
    const nextIdx = (TIME_MODE_CYCLE.indexOf(timeMode) + 1) % TIME_MODE_CYCLE.length;
    timeMode = TIME_MODE_CYCLE[nextIdx];
    activePhase = timeMode === "auto" ? resolvePhaseForHour(new Date().getHours()) : timeMode;
    applyTimePhaseLighting(scene, lightingRig, activePhase);
    effectiveWeather = weatherSystem.applyWeatherState(weatherMode, activePhase);
    return { timeMode, activePhase, effectiveWeather };
  }

  function cycleWeatherMode() {
    const nextIdx = (WEATHER_MODES.indexOf(weatherMode) + 1) % WEATHER_MODES.length;
    weatherMode = WEATHER_MODES[nextIdx];
    effectiveWeather = weatherSystem.applyWeatherState(weatherMode, activePhase);
    return { weatherMode, effectiveWeather };
  }

  function toggleCameraMode() {
    const prevTarget = controls.target.clone();
    const prevPos = activeCam.position.clone();
    cameraMode = cameraMode === "ortho" ? "persp" : "ortho";
    activeCam = cameraMode === "ortho" ? orthoCam : perspCam;
    activeCam.position.copy(prevPos);
    controls.object = activeCam;
    controls.target.copy(prevTarget);
    controls.update();
    return cameraMode;
  }

  function toggleOutline() {
    outlineEnabled = !outlineEnabled;
    for (const line of outlineSegments) {
      line.visible = outlineEnabled;
    }
    return outlineEnabled;
  }

  function updateAmbient3D(timeSec, dt = 0.016) {
    controls.target.lerp(targetVec, 0.11);
    if (zoomTransitionActive && cameraMode === "ortho") {
      const diff = targetZoom - orthoCam.zoom;
      if (Math.abs(diff) < 0.01) {
        orthoCam.zoom = targetZoom;
        zoomTransitionActive = false;
      } else {
        orthoCam.zoom += diff * 0.11;
      }
      orthoCam.updateProjectionMatrix();
    }
    controls.update();
    stepVillageAnimations(villageAnim, smokePuffs, lightingRig.fireflies, timeSec);
    weatherSystem.stepWeather(dt, timeSec);
  }

  function projectToScreen(x, y, z) {
    const vec = new THREE.Vector3(x, y, z);
    vec.project(activeCam);
    const width = canvas.clientWidth || canvas.width;
    const height = canvas.clientHeight || canvas.height;
    return {
      x: (vec.x * 0.5 + 0.5) * width,
      y: (-vec.y * 0.5 + 0.5) * height,
      visible: vec.z >= -1 && vec.z <= 1
    };
  }

  function pickActorAtPointer(clientX, clientY, actors) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, activeCam);
    const targets = actors.map((actor) => actor.limbs.root).filter((node) => node && node.visible);
    const hits = raycaster.intersectObjects(targets, true);
    if (hits.length === 0) {
      return null;
    }
    let current = hits[0].object;
    while (current && !current.name.startsWith("Char_")) {
      current = current.parent;
    }
    return current ? current.name.replace("Char_", "") : null;
  }

  function ensureRosterRigs(roster) {
    return ensureDynamicCharacterRigs(modelRoot, roster, outlineSegments, outlineEnabled);
  }

  return {
    modelRoot,
    ensureRosterRigs,
    resize,
    setFocusPreset,
    focusWorldPoint,
    syncClockPhase,
    cycleTimeMode,
    cycleWeatherMode,
    toggleCameraMode,
    toggleOutline,
    updateAmbient3D,
    projectToScreen,
    pickActorAtPointer,
    renderFrame: () => renderer.render(scene, activeCam),
    getTimeMode: () => timeMode,
    getActivePhase: () => activePhase,
    getWeatherMode: () => weatherMode,
    getEffectiveWeather: () => effectiveWeather,
    getCameraMode: () => cameraMode,
    isOutlineEnabled: () => outlineEnabled,
    getFocusPreset: () => currentFocusKey,
    getOrthoZoom: () => orthoCam.zoom
  };
}
