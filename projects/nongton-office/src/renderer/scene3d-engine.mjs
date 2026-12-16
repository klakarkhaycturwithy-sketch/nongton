import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FLOOR_NAMES, FLOOR_CUTAWAY_MAX, FLOOR_CAMERA_TARGETS } from "./scene3d-map.mjs";

const ORTHO_BASE_FRUSTUM = 17.5;

function enforceNearestPixelTextures(rootObj) {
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
  });
}

function createSmokePuffs(scene) {
  const puffGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
  const puffs = [];
  for (let idx = 0; idx < 6; idx += 1) {
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xf8f5ee, transparent: true, opacity: 0.45 });
    const mesh = new THREE.Mesh(puffGeo, puffMat);
    mesh.position.set(3.2, 13.3, -1.2);
    scene.add(mesh);
    puffs.push({ mesh, phase: idx / 6 });
  }
  return puffs;
}

function setupWarmLights(scene) {
  const hemi = new THREE.HemisphereLight(0xfff6e5, 0x8b7765, 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d6, 1.85);
  sun.position.set(14, 24, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 55;
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xcfe4ff, 0.45);
  fill.position.set(-14, 10, -10);
  scene.add(fill);
}

export async function createThreeOfficeEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfd8cb);
  setupWarmLights(scene);

  const aspect = Math.max(0.5, canvas.clientWidth / Math.max(1, canvas.clientHeight));
  const orthoCam = new THREE.OrthographicCamera(
    (-ORTHO_BASE_FRUSTUM * aspect) / 2,
    (ORTHO_BASE_FRUSTUM * aspect) / 2,
    ORTHO_BASE_FRUSTUM / 2,
    -ORTHO_BASE_FRUSTUM / 2,
    -50,
    120
  );
  orthoCam.position.set(16, 17.5, 17);

  const perspCam = new THREE.PerspectiveCamera(36, aspect, 0.5, 140);
  perspCam.position.set(15, 14.5, 19);

  let activeCam = orthoCam;
  let cameraMode = "ortho";

  const controls = new OrbitControls(activeCam, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 7.2, 0);
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.minDistance = 7;
  controls.maxDistance = 42;
  controls.update();

  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync("../../assets/models/nongton-office-5f.glb");
  const modelRoot = gltf.scene;
  enforceNearestPixelTextures(modelRoot);
  scene.add(modelRoot);

  const floorGroups = FLOOR_NAMES.map((fname) => modelRoot.getObjectByName(fname));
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
  let targetY = 7.2;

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
      puff.mesh.position.set(3.2 + Math.sin(progress * 6) * 0.22, 13.3 + progress * 2.2, -1.2);
      puff.mesh.scale.setScalar(0.6 + progress * 1.1);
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
    updateAmbient3D,
    projectToScreen,
    pickActorAtPointer,
    renderFrame,
    getCameraMode: () => cameraMode,
    getFloorFilter: () => currentFloorKey
  };
}
