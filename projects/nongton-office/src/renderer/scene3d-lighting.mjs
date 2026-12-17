import * as THREE from "three";

const DAY_PALETTE = Object.freeze({
  bg: 0xe4ddd0,
  hemiSky: 0xfff8ec,
  hemiGround: 0x8f7a66,
  hemiIntensity: 1.22,
  sunColor: 0xfff2da,
  sunIntensity: 1.95,
  sunPos: [26, 36, 26],
  fillColor: 0xd0e6ff,
  fillIntensity: 0.52,
  lampIntensity: 1.8
});

const SUNSET_PALETTE = Object.freeze({
  bg: 0x2b2338,
  hemiSky: 0x8d72a8,
  hemiGround: 0x3b2c40,
  hemiIntensity: 0.78,
  sunColor: 0xff9852,
  sunIntensity: 1.45,
  sunPos: [-28, 16, 26],
  fillColor: 0x5c72b8,
  fillIntensity: 0.45,
  lampIntensity: 6.4
});

export function createLightingRig(scene) {
  const hemi = new THREE.HemisphereLight(DAY_PALETTE.hemiSky, DAY_PALETTE.hemiGround, DAY_PALETTE.hemiIntensity);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(DAY_PALETTE.sunColor, DAY_PALETTE.sunIntensity);
  sun.position.set(...DAY_PALETTE.sunPos);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 96;
  sun.shadow.camera.left = -26;
  sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -26;
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(DAY_PALETTE.fillColor, DAY_PALETTE.fillIntensity);
  fill.position.set(-22, 16, -16);
  scene.add(fill);

  return { hemi, sun, fill, lampLights: [] };
}

export function attachVillagePointLights(rig, targetGroup) {
  const lampCoords = [
    [-11.0, 2.8, 1.5],
    [-4.8, 3.2, -4.4],
    [-1.4, 5.2, -10.4],
    [8.2, 2.8, 1.2],
    [8.8, 4.8, -9.8],
    [1.2, 2.4, 4.5],
    [-3.8, 2.4, 11.4]
  ];
  for (const [lx, ly, lz] of lampCoords) {
    const point = new THREE.PointLight(0xffcf82, DAY_PALETTE.lampIntensity, 16, 1.4);
    point.position.set(lx, ly, lz);
    targetGroup.add(point);
    rig.lampLights.push(point);
  }
}

export function applyLightingTheme(scene, rig, themeName) {
  const palette = themeName === "sunset" ? SUNSET_PALETTE : DAY_PALETTE;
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
  const puffGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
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

export function stepVillageAnimations(anim, smokePuffs, timeSec) {
  for (let idx = 0; idx < anim.bulbs.length; idx += 1) {
    anim.bulbs[idx].scale.setScalar(0.9 + 0.22 * Math.sin(timeSec * 3.1 + idx));
  }
  for (let idx = 0; idx < anim.canopies.length; idx += 1) {
    const entry = anim.canopies[idx];
    entry.node.position.x = entry.baseX + Math.sin(timeSec * 1.45 + idx * 0.7) * 0.045;
  }
  for (let idx = 0; idx < anim.jets.length; idx += 1) {
    const jet = anim.jets[idx];
    const pulse = 0.78 + 0.32 * Math.sin(timeSec * 6.5 + idx * 1.4);
    jet.node.scale.y = pulse;
    jet.node.position.y = jet.baseY + (pulse - 1) * 0.14;
  }
  for (let idx = 0; idx < anim.foams.length; idx += 1) {
    const foam = anim.foams[idx];
    foam.node.scale.setScalar(0.86 + 0.24 * Math.sin(timeSec * 5.2 + idx * 1.7));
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
      puff.origin.x + Math.sin(progress * 6) * 0.28,
      puff.origin.y + progress * 2.5,
      puff.origin.z
    );
    puff.mesh.scale.setScalar(0.55 + progress * 1.25);
    puff.mesh.material.opacity = (1 - progress) * 0.46;
  }
}
