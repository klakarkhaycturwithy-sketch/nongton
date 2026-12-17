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
    hemiIntensity: 0.86,
    sunColor: 0xff8d45,
    sunIntensity: 1.58,
    sunPos: [-40, 15, 30],
    fillColor: 0x6f74b8,
    fillIntensity: 0.48,
    lampIntensity: 6.2,
    showFireflies: true
  },
  night: {
    bg: 0x12192c,
    hemiSky: 0x364a78,
    hemiGround: 0x151a2b,
    hemiIntensity: 0.58,
    sunColor: 0x8ea9e8,
    sunIntensity: 0.82,
    sunPos: [-26, 36, -24],
    fillColor: 0x2f4375,
    fillIntensity: 0.36,
    lampIntensity: 9.2,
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

  return { hemi, sun, fill, lampLights: [], fireflies: [] };
}

export function attachVillagePointLights(rig, targetGroup) {
  const lampCoords = [
    [-16.8, 3.2, 2.5],
    [-16.8, 6.0, 2.5],
    [-7.8, 3.4, -7.2],
    [-2.0, 5.4, -16.4],
    [12.6, 3.0, 1.6],
    [13.4, 5.2, -15.4],
    [1.8, 2.6, 6.4],
    [-5.6, 2.6, 17.2],
    [19.6, 2.4, -5.2]
  ];
  for (const [lx, ly, lz] of lampCoords) {
    const point = new THREE.PointLight(0xffcb78, 1.0, 22, 1.35);
    point.position.set(lx, ly, lz);
    targetGroup.add(point);
    rig.lampLights.push(point);
  }
}

export function createFireflies(rig, parentGroup, count = 22) {
  const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffe885 });
  for (let idx = 0; idx < count; idx += 1) {
    const angle = (idx / count) * Math.PI * 2;
    const radius = 5 + (idx % 5) * 3.6;
    const baseX = Math.cos(angle) * radius;
    const baseZ = Math.sin(angle) * radius;
    const baseY = 1.2 + (idx % 4) * 0.7;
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
  for (const lamp of rig.lampLights) {
    lamp.intensity = palette.lampIntensity;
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
  const puffGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
  const puffs = [];
  for (let idx = 0; idx < count; idx += 1) {
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xf8f5ee, transparent: true, opacity: 0.45 });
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
    const progress = (puff.phase + timeSec * 0.26) % 1;
    puff.mesh.position.set(
      puff.origin.x + Math.sin(progress * 6) * 0.34,
      puff.origin.y + progress * 2.8,
      puff.origin.z
    );
    puff.mesh.scale.setScalar(0.55 + progress * 1.3);
    puff.mesh.material.opacity = (1 - progress) * 0.46;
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
