import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FLOOR_NAMES, FLOOR_CUTAWAY_MAX, FLOOR_CAMERA_TARGETS } from "./scene3d-map.mjs";
import { VILLAGE_CAMERA_PRESETS } from "./village-map.mjs";
import {
  createLightingRig,
  attachVillagePointLights,
  applyLightingTheme,
  collectVillageAnimNodes,
  createSmokeStream,
  stepVillageAnimations
} from "./scene3d-lighting.mjs";

const FRUSTUM_BY_MAP = Object.freeze({ village: 36.0, tower: 28.5 });

function applyPixelTexturesAndOutlines(rootObj, outlineSegments) {
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b1d16, transparent: true, opacity: 0.36 });
  const meshes = [];
  rootObj.traverse((node) => {
    if (node.isMesh && node.material) {
      meshes.push(node);
    }
  });
  for (const mesh of meshes) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of materials) {
      if (mat.map) {
        mat.map.magFilter = THREE.NearestFilter;
        mat.map.minFilter = THREE.NearestFilter;
        mat.map.generateMipmaps = false;
        mat.map.needsUpdate = true;
      }
    }
    const isGlass = materials.some((mat) => mat.transparent || mat.opacity < 0.9);
    if (!isGlass && mesh.geometry) {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 42);
      const line = new THREE.LineSegments(edges, edgeMat);
      mesh.add(line);
      outlineSegments.push(line);
    }
  }
}

function attachTowerInteriorLights(floorGroups) {
  const heights = [3.6, 8.6, 13.6, 18.6];
  for (let idx = 0; idx < 4; idx += 1) {
    const group = floorGroups[idx];
    if (!group) {
      continue;
    }
    const warmLight = new THREE.PointLight(0xffe1b0, 4.2, 19, 1.35);
    warmLight.position.set(-1.0, heights[idx], 0.0);
    group.add(warmLight);
  }
}

function collectTowerBulbs(modelRoot) {
  const bulbs = [];
  modelRoot.traverse((node) => {
    if (node.name && node.name.startsWith("F5_StringBulb")) {
      bulbs.push(node);
    }
  });
  return bulbs;
}

export async function createThreeOfficeEngine(canvas, initialMap = "village") {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const lightingRig = createLightingRig(scene);
  const loader = new GLTFLoader();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const aspect = Math.max(0.5, canvas.clientWidth / Math.max(1, canvas.clientHeight));
  const orthoCam = new THREE.OrthographicCamera(-18, 18, 18, -18, -80, 200);
  const perspCam = new THREE.PerspectiveCamera(36, aspect, 0.5, 240);

  let activeCam = orthoCam;
  let cameraMode = "ortho";
  let outlineEnabled = true;
  let lightTheme = "day";
  let mapMode = initialMap;
  let currentFocusKey = "all";
  let frustumSize = FRUSTUM_BY_MAP[initialMap] || 36.0;
  const targetVec = new THREE.Vector3(0, 2.2, 0);

  const controls = new OrbitControls(activeCam, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 8;
  controls.maxDistance = 85;

  const worldCache = new Map();
  let activeWorld = null;

  function updateFrustum(width, height) {
    const safeW = Math.max(320, width);
    const safeH = Math.max(200, height);
    const nextAspect = safeW / safeH;
    renderer.setSize(safeW, safeH, false);
    orthoCam.left = (-frustumSize * nextAspect) / 2;
    orthoCam.right = (frustumSize * nextAspect) / 2;
    orthoCam.top = frustumSize / 2;
    orthoCam.bottom = -frustumSize / 2;
    orthoCam.updateProjectionMatrix();
    perspCam.aspect = nextAspect;
    perspCam.updateProjectionMatrix();
  }

  async function ensureWorldLoaded(nextMap) {
    if (worldCache.has(nextMap)) {
      return worldCache.get(nextMap);
    }
    const glbBytes = await window.officeApi.loadModelBytes(nextMap);
    const gltf = await loader.parseAsync(glbBytes, "");
    const rootGroup = new THREE.Group();
    rootGroup.add(gltf.scene);
    const outlineSegments = [];
    applyPixelTexturesAndOutlines(gltf.scene, outlineSegments);
    for (const line of outlineSegments) {
      line.visible = outlineEnabled;
    }

    const entry = {
      mapMode: nextMap,
      rootGroup,
      modelRoot: gltf.scene,
      outlineSegments,
      floorGroups: nextMap === "tower" ? FLOOR_NAMES.map((fname) => gltf.scene.getObjectByName(fname)) : [],
      towerBulbs: nextMap === "tower" ? collectTowerBulbs(gltf.scene) : [],
      villageAnim: nextMap === "village" ? collectVillageAnimNodes(gltf.scene) : null,
      smokePuffs: nextMap === "village"
        ? createSmokeStream(rootGroup, { x: 13.4, y: 1.35, z: -3.4 })
        : createSmokeStream(rootGroup, { x: 4.0, y: 21.45, z: -1.4 })
    };
    if (nextMap === "tower") {
      attachTowerInteriorLights(entry.floorGroups);
    } else {
      attachVillagePointLights(lightingRig, rootGroup);
    }
    rootGroup.visible = false;
    scene.add(rootGroup);
    worldCache.set(nextMap, entry);
    return entry;
  }

  function resetCameraForMap(nextMap) {
    frustumSize = FRUSTUM_BY_MAP[nextMap] || 36.0;
    if (nextMap === "village") {
      orthoCam.position.set(36, 31, 36);
      perspCam.position.set(32, 24, 34);
      targetVec.set(0, 2.2, 0);
    } else {
      orthoCam.position.set(26, 27.5, 28);
      perspCam.position.set(24, 22.5, 31);
      targetVec.set(0, 12.2, 0);
    }
    orthoCam.zoom = 1.0;
    controls.target.copy(targetVec);
    updateFrustum(canvas.clientWidth || canvas.width, canvas.clientHeight || canvas.height);
    controls.update();
  }

  async function switchMap(nextMap) {
    const targetWorld = await ensureWorldLoaded(nextMap);
    for (const cached of worldCache.values()) {
      cached.rootGroup.visible = cached.mapMode === nextMap;
    }
    activeWorld = targetWorld;
    mapMode = nextMap;
    currentFocusKey = "all";
    resetCameraForMap(nextMap);
    applyLightingTheme(scene, lightingRig, lightTheme);
    return targetWorld.modelRoot;
  }

  function setFocusPreset(presetKey, actors) {
    currentFocusKey = presetKey;
    if (mapMode === "village") {
      const preset = VILLAGE_CAMERA_PRESETS[presetKey] || VILLAGE_CAMERA_PRESETS.all;
      targetVec.set(preset.targetX, preset.targetY, preset.targetZ);
      orthoCam.zoom = preset.orthoZoom;
      orthoCam.updateProjectionMatrix();
      return;
    }
    const maxVisible = FLOOR_CUTAWAY_MAX[presetKey] ?? 4;
    activeWorld.floorGroups.forEach((group, idx) => {
      if (group) {
        group.visible = idx <= maxVisible;
      }
    });
    for (const puff of activeWorld.smokePuffs) {
      puff.mesh.visible = maxVisible >= 4;
    }
    if (actors) {
      for (const actor of actors) {
        if (actor.limbs.root) {
          actor.limbs.root.visible = actor.floor <= maxVisible;
        }
      }
    }
    const preset = FLOOR_CAMERA_TARGETS[presetKey] || FLOOR_CAMERA_TARGETS.all;
    targetVec.set(0, preset.targetY, 0);
    orthoCam.zoom = preset.orthoZoom;
    orthoCam.updateProjectionMatrix();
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
    for (const cached of worldCache.values()) {
      for (const line of cached.outlineSegments) {
        line.visible = outlineEnabled;
      }
    }
    return outlineEnabled;
  }

  function toggleLightingTheme() {
    lightTheme = lightTheme === "day" ? "sunset" : "day";
    applyLightingTheme(scene, lightingRig, lightTheme);
    return lightTheme;
  }

  function updateAmbient3D(timeSec, actors) {
    controls.target.lerp(targetVec, 0.09);
    controls.update();
    if (!activeWorld) {
      return;
    }
    if (mapMode === "village") {
      stepVillageAnimations(activeWorld.villageAnim, activeWorld.smokePuffs, timeSec);
      return;
    }
    const maxVisible = FLOOR_CUTAWAY_MAX[currentFocusKey] ?? 4;
    for (let idx = 0; idx < activeWorld.towerBulbs.length; idx += 1) {
      activeWorld.towerBulbs[idx].scale.setScalar(0.88 + 0.24 * Math.sin(timeSec * 3.0 + idx));
    }
    for (const puff of activeWorld.smokePuffs) {
      const progress = (puff.phase + timeSec * 0.24) % 1;
      puff.mesh.position.set(4.0 + Math.sin(progress * 6) * 0.26, 21.45 + progress * 2.6, -1.4);
      puff.mesh.scale.setScalar(0.6 + progress * 1.15);
      puff.mesh.material.opacity = (1 - progress) * 0.48;
    }
    if (actors) {
      for (const actor of actors) {
        if (actor.limbs.root) {
          actor.limbs.root.visible = actor.floor <= maxVisible;
        }
      }
    }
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

  await switchMap(initialMap);

  return {
    getModelRoot: () => activeWorld?.modelRoot || null,
    resize: updateFrustum,
    switchMap,
    setFocusPreset,
    toggleCameraMode,
    toggleOutline,
    toggleLightingTheme,
    updateAmbient3D,
    projectToScreen,
    pickActorAtPointer,
    renderFrame: () => renderer.render(scene, activeCam),
    getMapMode: () => mapMode,
    getCameraMode: () => cameraMode,
    isOutlineEnabled: () => outlineEnabled,
    getLightingTheme: () => lightTheme,
    getFocusPreset: () => currentFocusKey
  };
}
