import * as THREE from "three";

export const TIME_PHASES = Object.freeze(["morning", "day", "sunset", "night"]);

const PHASE_PALETTES = Object.freeze({
  morning: {
    bg: 0xf6e6d3,
    hemiSky: 0xffe9cf,
    hemiGround: 0x99806a,
    hemiIntensity: 1.12,
    sunColor: 0xffd5a0,
    sunIntensity: 1.82,
    sunPos: [42, 22, -26],
    fillColor: 0xcbe5ff,
    fillIntensity: 0.56,
    lampIntensity: 1.2,
    showFireflies: false
  },
  day: {
    bg: 0xe6e0d2,
    hemiSky: 0xfff8ec,
    hemiGround: 0x8f7a66,
    hemiIntensity: 1.25,
    sunColor: 0xfff4df,
    sunIntensity: 2.02,
    sunPos: [30, 46, 28],
    fillColor: 0xd0e8ff,
    fillIntensity: 0.54,
    lampIntensity: 0.6,
    showFireflies: false
  },
  sunset: {
    bg: 0x3b2a44,
    hemiSky: 0xa6749e,
    hemiGround: 0x452d3c,
    hemiIntensity: 0.88,
    sunColor: 0xff8d45,
    sunIntensity: 1.55,
    sunPos: [-40, 15, 30],
    fillColor: 0x6f74b8,
    fillIntensity: 0.50,
    lampIntensity: 4.2,
    interiorIntensity: 3.4,
    showFireflies: true
  },
  night: {
    bg: 0x161f36,
    hemiSky: 0x5c79b8,
    hemiGround: 0x2b334f,
    hemiIntensity: 0.94,
    sunColor: 0xaec6f8,
    sunIntensity: 1.15,
    sunPos: [-26, 36, -24],
    fillColor: 0x4b68ad,
    fillIntensity: 0.54,
    lampIntensity: 5.4,
    interiorIntensity: 5.2,
    showFireflies: true
  }
});

export function resolvePhaseForHour(hour24) {
  if (hour24 >= 6 && hour24 < 11) {
    return "morning";
  }
  if (hour24 >= 11 && hour24 < 17) {
    return "day";
  }
  if (hour24 >= 17 && hour24 < 20) {
    return "sunset";
  }
  return "night";
}

export function createLightingRig(scene) {
  const hemi = new THREE.HemisphereLight(0xfff8ec, 0x8f7a66, 1.25);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4df, 2.02);
  sun.position.set(30, 46, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 130;
  sun.shadow.camera.left = -36;
  sun.shadow.camera.right = 36;
  sun.shadow.camera.top = 36;
  sun.shadow.camera.bottom = -36;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xd0e8ff, 0.54);
  fill.position.set(-28, 18, -20);
  scene.add(fill);

  return { hemi, sun, fill, lampLights: [], interiorLights: [], fireflies: [] };
}

export function attachVillagePointLights(rig, targetGroup) {
  const outdoorLamps = [
    [1.8, 4.6, 6.4],
    [-5.6, 3.6, 17.2],
    [13.4, 5.4, -15.4],
    [19.2, 3.6, -5.2],
    [12.6, 3.8, 1.6]
  ];
  for (const [lx, ly, lz] of outdoorLamps) {
    const point = new THREE.PointLight(0xffd28c, 1.0, 22, 1.6);
    point.position.set(lx, ly, lz);
    targetGroup.add(point);
    rig.lampLights.push(point);
  }
  const indoorRooms = [
    [-17.0, 2.7, 1.6],
    [-17.0, 5.9, 1.6],
    [-6.8, 3.0, -7.8],
    [-6.0, 6.3, -7.8],
    [-0.8, 2.8, -16.8],
    [-1.6, 6.2, -16.8]
  ];
  for (const [ix, iy, iz] of indoorRooms) {
    const roomLight = new THREE.PointLight(0xffe2b3, 1.2, 16, 1.45);
    roomLight.position.set(ix, iy, iz);
    targetGroup.add(roomLight);
    rig.interiorLights.push(roomLight);
  }
}

export function createFireflies(rig, parentGroup, count = 22) {
  const geo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffe885, transparent: true, opacity: 0.78 });
  for (let idx = 0; idx < count; idx += 1) {
    const angle = (idx / count) * Math.PI * 2;
    const radius = 7.5 + (idx % 5) * 3.4;
    const baseX = Math.cos(angle) * radius;
    const baseZ = Math.sin(angle) * radius;
    const baseY = 1.9 + (idx % 4) * 0.55;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(baseX, baseY, baseZ);
    mesh.visible = false;
    parentGroup.add(mesh);
    rig.fireflies.push({ mesh, baseX, baseY, baseZ, seed: idx * 1.3 });
  }
}

export function applyTimePhaseLighting(scene, rig, phaseName) {
  const palette = PHASE_PALETTES[phaseName] || PHASE_PALETTES.day;
  scene.background = new THREE.Color(palette.bg);
  rig.hemi.color.setHex(palette.hemiSky);
  rig.hemi.groundColor.setHex(palette.hemiGround);
  rig.hemi.intensity = palette.hemiIntensity;
  rig.sun.color.setHex(palette.sunColor);
  rig.sun.intensity = palette.sunIntensity;
  rig.sun.position.set(...palette.sunPos);
  rig.fill.color.setHex(palette.fillColor);
  rig.fill.intensity = palette.fillIntensity;
  const indoorPower = palette.interiorIntensity ?? 1.0;
  for (const lamp of rig.lampLights) {
    lamp.intensity = palette.lampIntensity;
  }
  for (const roomLight of rig.interiorLights) {
    roomLight.intensity = indoorPower;
  }
  for (const fly of rig.fireflies) {
    fly.mesh.visible = palette.showFireflies;
  }
}

export function collectVillageAnimNodes(modelRoot) {
  const anim = {
    bulbs: [],
    canopies: [],
    jets: [],
    foams: [],
    clockMin: null,
    waterfall: null
  };
  modelRoot.traverse((node) => {
    const nodeName = node.name || "";
    if (nodeName.startsWith("V_FairyBulb_") || nodeName.startsWith("V_LampBulb_")) {
      anim.bulbs.push(node);
    } else if (nodeName.startsWith("V_TreeCanopy_")) {
      anim.canopies.push({ node, baseX: node.position.x });
    } else if (nodeName.startsWith("V_FountainJet_")) {
      anim.jets.push({ node, baseY: node.position.y });
    } else if (nodeName.startsWith("V_WaterfallFoam_")) {
      anim.foams.push({ node, baseY: node.position.y });
    } else if (nodeName === "V_ClockMin") {
      anim.clockMin = node;
    } else if (nodeName === "V_WaterfallSheet") {
      anim.waterfall = node;
    }
  });
  return anim;
}

export function createSmokeStream(parentGroup, origin, count = 6) {
  const puffGeo = new THREE.IcosahedronGeometry(0.15, 1);
  const puffs = [];
  for (let idx = 0; idx < count; idx += 1) {
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xf8f5ee, transparent: true, opacity: 0.26, depthWrite: false });
    const mesh = new THREE.Mesh(puffGeo, puffMat);
    mesh.position.set(origin.x, origin.y, origin.z);
    parentGroup.add(mesh);
    puffs.push({ mesh, origin, phase: idx / count });
  }
  return puffs;
}

export function stepVillageAnimations(anim, smokePuffs, fireflies, timeSec) {
  for (let idx = 0; idx < anim.bulbs.length; idx += 1) {
    anim.bulbs[idx].scale.setScalar(0.9 + 0.22 * Math.sin(timeSec * 3.1 + idx));
  }
  for (let idx = 0; idx < anim.canopies.length; idx += 1) {
    const entry = anim.canopies[idx];
    entry.node.position.x = entry.baseX + Math.sin(timeSec * 1.45 + idx * 0.7) * 0.05;
  }
  for (let idx = 0; idx < anim.jets.length; idx += 1) {
    const jet = anim.jets[idx];
    const pulse = 0.78 + 0.32 * Math.sin(timeSec * 6.5 + idx * 1.4);
    jet.node.scale.y = pulse;
    jet.node.position.y = jet.baseY + (pulse - 1) * 0.16;
  }
  for (let idx = 0; idx < anim.foams.length; idx += 1) {
    anim.foams[idx].node.scale.setScalar(0.86 + 0.24 * Math.sin(timeSec * 5.2 + idx * 1.7));
  }
  if (anim.waterfall) {
    anim.waterfall.scale.x = 0.96 + 0.06 * Math.sin(timeSec * 7.5);
  }
  if (anim.clockMin) {
    anim.clockMin.rotation.z = -timeSec * 0.18;
  }
  for (const puff of smokePuffs) {
    const progress = (puff.phase + timeSec * 0.24) % 1;
    puff.mesh.position.set(
      puff.origin.x + 0.12 + progress * 0.38 + Math.sin(progress * 5) * 0.12,
      puff.origin.y + progress * 2.1,
      puff.origin.z + Math.cos(progress * 4) * 0.08
    );
    puff.mesh.scale.setScalar(0.5 + progress * 1.15);
    puff.mesh.material.opacity = (1 - progress) * 0.26;
  }
  for (const fly of fireflies) {
    if (!fly.mesh.visible) {
      continue;
    }
    fly.mesh.position.set(
      fly.baseX + Math.sin(timeSec * 0.9 + fly.seed) * 1.2,
      fly.baseY + Math.sin(timeSec * 1.7 + fly.seed) * 0.55,
      fly.baseZ + Math.cos(timeSec * 0.8 + fly.seed) * 1.2
    );
    fly.mesh.scale.setScalar(0.65 + 0.55 * Math.sin(timeSec * 4.5 + fly.seed));
  }
}
