import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FLOOR_NAMES, FLOOR_CUTAWAY_MAX, FLOOR_CAMERA_TARGETS } from "./scene3d-map.mjs";

const ORTHO_BASE_FRUSTUM = 28.5;

function applyPixelTexturesAndOutlines(rootObj, outlineSegments) {
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b1d16, transparent: true, opacity: 0.42 });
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
      const edges = new THREE.EdgesGeometry(mesh.geometry, 40);
      const line = new THREE.LineSegments(edges, edgeMat);
      mesh.add(line);
      outlineSegments.push(line);
    }
  }
}

function attachWarmInteriorLights(floorGroups) {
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
  if (floorGroups[0]) {
    const lampLight = new THREE.PointLight(0xffdd99, 2.8, 12, 1.5);
    lampLight.position.set(7.4, 4.4, 5.4);
    floorGroups[0].add(lampLight);
  }
}

function createSmokePuffs(scene) {
  const puffGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
  const puffs = [];
  for (let idx = 0; idx < 6; idx += 1) {
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xf8f5ee, transparent: true, opacity: 0.46 });
    const mesh = new THREE.Mesh(puffGeo, puffMat);
    mesh.position.set(4.0, 21.45, -1.4);
    scene.add(mesh);
    puffs.push({ mesh, phase: idx / 6 });
  }
  return puffs;
}

function setupWarmLights(scene) {
  const hemi = new THREE.HemisphereLight(0xfff7e8, 0x8f7a66, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2da, 1.9);
  sun.position.set(18, 32, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 75;
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -16;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xd2e6ff, 0.48);
  fill.position.set(-18, 14, -12);
  scene.add(fill);
}

export async function createThreeOfficeEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfd8cb);
  setupWarmLights(scene);

  const aspect = Math.max(0.5, canvas.clientWidth / Math.max(1, canvas.clientHeight));
  const orthoCam = new THREE.OrthographicCamera(
    (-ORTHO_BASE_FRUSTUM * aspect) / 2,
    (ORTHO_BASE_FRUSTUM * aspect) / 2,
    ORTHO_BASE_FRUSTUM / 2,
    -ORTHO_BASE_FRUSTUM / 2,
    -60,
    160
  );
  orthoCam.position.set(26, 27.5, 28);

  const perspCam = new THREE.PerspectiveCamera(36, aspect, 0.5, 200);
  perspCam.position.set(24, 22.5, 31);

  let activeCam = orthoCam;
  let cameraMode = "ortho";
  let outlineEnabled = true;

  const controls = new OrbitControls(activeCam, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 12.2, 0);
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 8;
  controls.maxDistance = 68;
  controls.update();

  const loader = new GLTFLoader();
  const glbBytes = await window.officeApi.loadModelBytes();
  const gltf = await loader.parseAsync(glbBytes, "");
  const modelRoot = gltf.scene;
  const outlineSegments = [];
  applyPixelTexturesAndOutlines(modelRoot, outlineSegments);
  scene.add(modelRoot);

  const floorGroups = FLOOR_NAMES.map((fname) => modelRoot.getObjectByName(fname));
  attachWarmInteriorLights(floorGroups);

  const stringBulbs = [];
  modelRoot.traverse((node) => {
    if (node.name && node.name.startsWith("F5_StringBulb")) {
      stringBulbs.push(node);
    }
  });
  const smokePuffs = createSmokePuffs(scene);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let currentFloorKey = "all";
  let targetY = 12.2;

  function resize(width, height) {
    const safeW = Math.max(320, width);
    const safeH = Math.max(200, height);
    const nextAspect = safeW / safeH;
    renderer.setSize(safeW, safeH, false);
    orthoCam.left = (-ORTHO_BASE_FRUSTUM * nextAspect) / 2;
    orthoCam.right = (ORTHO_BASE_FRUSTUM * nextAspect) / 2;
    orthoCam.top = ORTHO_BASE_FRUSTUM / 2;
    orthoCam.bottom = -ORTHO_BASE_FRUSTUM / 2;
    orthoCam.updateProjectionMatrix();
    perspCam.aspect = nextAspect;
    perspCam.updateProjectionMatrix();
  }

  function setFloorFilter(floorKey, actors) {
    currentFloorKey = floorKey;
    const maxVisible = FLOOR_CUTAWAY_MAX[floorKey] ?? 4;
    floorGroups.forEach((group, idx) => {
      if (group) {
        group.visible = idx <= maxVisible;
      }
    });
    for (const puff of smokePuffs) {
      puff.mesh.visible = maxVisible >= 4;
    }
    if (actors) {
      for (const actor of actors) {
        if (actor.limbs.root) {
          actor.limbs.root.visible = actor.floor <= maxVisible;
        }
      }
    }
    const preset = FLOOR_CAMERA_TARGETS[floorKey] || FLOOR_CAMERA_TARGETS.all;
    targetY = preset.targetY;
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
    for (const line of outlineSegments) {
      line.visible = outlineEnabled;
    }
    return outlineEnabled;
  }

  function updateAmbient3D(timeSec, actors) {
    const maxVisible = FLOOR_CUTAWAY_MAX[currentFloorKey] ?? 4;
    controls.target.y += (targetY - controls.target.y) * 0.08;
    controls.update();

    for (let idx = 0; idx < stringBulbs.length; idx += 1) {
      const scale = 0.88 + 0.24 * Math.sin(timeSec * 3.0 + idx);
      stringBulbs[idx].scale.setScalar(scale);
    }
    for (const puff of smokePuffs) {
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
    const targets = actors.map((actor) => actor.limbs.root).filter((obj) => obj && obj.visible);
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

  function renderFrame() {
    renderer.render(scene, activeCam);
  }

  return {
    modelRoot,
    resize,
    setFloorFilter,
    toggleCameraMode,
    toggleOutline,
    updateAmbient3D,
    projectToScreen,
    pickActorAtPointer,
    renderFrame,
    getCameraMode: () => cameraMode,
    isOutlineEnabled: () => outlineEnabled,
    getFloorFilter: () => currentFloorKey
  };
}
