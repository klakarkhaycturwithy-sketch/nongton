export const TEMPLATE_CHAR_ID = "academic-lead";

const ACCESSORY_SUFFIXES = Object.freeze([
  "_HpBand",
  "_HpEarL",
  "_HpEarR",
  "_GlassL",
  "_GlassR",
  "_GlassBr"
]);

export function isAccessoryNodeName(nodeName) {
  if (typeof nodeName !== "string") {
    return false;
  }
  return ACCESSORY_SUFFIXES.some((suffix) => nodeName.endsWith(suffix));
}

const MATERIAL_LOOK_KEYS = Object.freeze([
  ["CharSkin_", "skin"],
  ["CharHair_", "hair"],
  ["CharShirt_", "shirt"],
  ["CharPants_", "pants"],
  ["CharShoes_", "shoes"]
]);

function resolveMaterialHex(matName, look) {
  if (!matName || !look) {
    return null;
  }
  for (const [prefix, lookKey] of MATERIAL_LOOK_KEYS) {
    if (matName.startsWith(prefix) && look[lookKey]) {
      return look[lookKey];
    }
  }
  return null;
}

function recolorClonedMesh(meshNode, memberId, look) {
  const originalMats = Array.isArray(meshNode.material) ? meshNode.material : [meshNode.material];
  const clonedMats = originalMats.map((sourceMat) => {
    if (!sourceMat || typeof sourceMat.clone !== "function") {
      return sourceMat;
    }
    const nextMat = sourceMat.clone();
    const hexColor = resolveMaterialHex(sourceMat.name, look);
    if (hexColor && nextMat.color && typeof nextMat.color.set === "function") {
      nextMat.color.set(hexColor);
      nextMat.name = `${sourceMat.name.split("_")[0]}_${memberId}`;
    }
    return nextMat;
  });
  meshNode.material = Array.isArray(meshNode.material) ? clonedMats : clonedMats[0];
}

function cloneSingleRig(templateNode, entry, isCrew, outlineSegments, outlineEnabled) {
  const clonedRoot = templateNode.clone(true);
  clonedRoot.name = `Char_${entry.id}`;
  const removableAccessories = [];
  clonedRoot.traverse((childNode) => {
    if (childNode !== clonedRoot && typeof childNode.name === "string" && childNode.name.includes(TEMPLATE_CHAR_ID)) {
      childNode.name = childNode.name.replace(TEMPLATE_CHAR_ID, entry.id);
    }
    if (isCrew && isAccessoryNodeName(childNode.name)) {
      removableAccessories.push(childNode);
      return;
    }
    if (childNode.isMesh && childNode.material) {
      recolorClonedMesh(childNode, entry.id, entry.look);
    }
    if (childNode.isLineSegments) {
      childNode.visible = outlineEnabled;
      outlineSegments.push(childNode);
    }
  });
  for (const accessoryNode of removableAccessories) {
    accessoryNode.parent?.remove(accessoryNode);
  }
  if (isCrew) {
    clonedRoot.scale.set(0.94, 0.94, 0.94);
    clonedRoot.visible = false;
  }
  return clonedRoot;
}

export function ensureDynamicCharacterRigs(sceneRoot, roster, outlineSegments = [], outlineEnabled = true) {
  if (!sceneRoot || !roster) {
    return 0;
  }
  const templateNode = sceneRoot.getObjectByName(`Char_${TEMPLATE_CHAR_ID}`);
  if (!templateNode) {
    return 0;
  }
  const container = templateNode.parent || sceneRoot;
  let createdCount = 0;

  for (const headMember of roster.members || []) {
    if (sceneRoot.getObjectByName(`Char_${headMember.id}`)) {
      continue;
    }
    container.add(cloneSingleRig(templateNode, headMember, false, outlineSegments, outlineEnabled));
    createdCount += 1;
  }

  for (const dept of roster.departments || []) {
    for (const crewMember of dept.crew || []) {
      if (sceneRoot.getObjectByName(`Char_${crewMember.id}`)) {
        continue;
      }
      container.add(cloneSingleRig(templateNode, crewMember, true, outlineSegments, outlineEnabled));
      createdCount += 1;
    }
  }
  return createdCount;
}
