function setRot(node, rx = 0, ry = 0, rz = 0) {
  if (!node) {
    return;
  }
  node.rotation.set(rx, ry, rz);
}

export function lerpAngle(currentAngle, targetAngle, alpha) {
  let diff = (targetAngle - currentAngle) % (Math.PI * 2);
  if (diff > Math.PI) {
    diff -= Math.PI * 2;
  }
  if (diff < -Math.PI) {
    diff += Math.PI * 2;
  }
  return currentAngle + diff * alpha;
}

const HANDS_FREE_ACTIVITIES = new Set(["type", "server", "whiteboard", "draft", "mixer"]);

export function resolveHeldProp(actor) {
  if (actor.motion === "walking") {
    if (actor.state === "reviewing") {
      return "clipboard";
    }
    return actor.coffeeCarryTimer > 0 ? "coffee" : null;
  }
  if (actor.isCrew && actor.state !== "idle") {
    if (actor.activity === "briefing" || actor.activity === "meeting") {
      return "clipboard";
    }
    return HANDS_FREE_ACTIVITIES.has(actor.activity) ? null : "clipboard";
  }
  if (actor.state === "reviewing") {
    return "clipboard";
  }
  if (actor.state !== "idle") {
    return null;
  }
  if (actor.activity === "coffee" || actor.coffeeCarryTimer > 0) {
    return "coffee";
  }
  if (actor.activity === "pool") {
    return "poolCue";
  }
  if (actor.activity === "pingpong") {
    return "paddle";
  }
  if (actor.activity === "bbq") {
    return "spatula";
  }
  return null;
}

function syncPropsVisibility(limbs, activeProp) {
  for (const [propKey, propNode] of Object.entries(limbs.props)) {
    if (propNode) {
      propNode.visible = propKey === activeProp;
    }
  }
}

function applyWalkPose(limbs, clk, isClimbing, pushingDoor, activeProp) {
  const speed = isClimbing ? 9.5 : 11.2;
  const phase = clk * speed;
  const stride = Math.sin(phase);
  const legLift = isClimbing ? 0.78 : 0.56;
  const bounce = Math.abs(Math.sin(phase)) * (isClimbing ? 0.09 : 0.06);

  if (limbs.bodyPivot) {
    limbs.bodyPivot.position.y = bounce;
    limbs.bodyPivot.rotation.set(isClimbing ? 0.22 : 0.08, 0, Math.sin(phase) * 0.04);
  }
  setRot(limbs.legL, stride * legLift);
  setRot(limbs.legR, -stride * legLift);
  setRot(limbs.shinL, Math.max(0, -stride) * (isClimbing ? 1.1 : 0.65));
  setRot(limbs.shinR, Math.max(0, stride) * (isClimbing ? 1.1 : 0.65));
  setRot(limbs.armL, -stride * 0.55);
  setRot(limbs.forearmL, -0.42);
  if (pushingDoor) {
    setRot(limbs.armR, -1.22);
    setRot(limbs.forearmR, -0.22);
  } else if (activeProp === "coffee" || activeProp === "clipboard") {
    setRot(limbs.armR, -0.68);
    setRot(limbs.forearmR, -0.65);
  } else {
    setRot(limbs.armR, stride * 0.55);
    setRot(limbs.forearmR, -0.42);
  }
  setRot(limbs.head, isClimbing ? -0.1 : 0, Math.sin(clk * 1.6) * 0.08);
}

function applyTypingPose(limbs, clk, isReviewing) {
  if (limbs.bodyPivot) {
    limbs.bodyPivot.position.y = -0.16;
    limbs.bodyPivot.rotation.set(0.11, 0, 0);
  }
  setRot(limbs.legL, -1.32);
  setRot(limbs.legR, -1.32);
  setRot(limbs.shinL, 1.32);
  setRot(limbs.shinR, 1.32);
  const tap = Math.sin(clk * 17) * 0.13;
  setRot(limbs.armL, -0.86);
  setRot(limbs.forearmL, -0.56 + tap);
  setRot(limbs.armR, isReviewing ? -0.78 : -0.86);
  setRot(limbs.forearmR, isReviewing ? -0.68 : -0.56 - tap);
  const glance = Math.sin(clk * 1.15) * 0.34;
  const nod = Math.sin(clk * 2.4) * 0.05;
  setRot(limbs.head, 0.06 + nod, glance);
}

function applyStandingCrewActivity(limbs, clk, activity) {
  if (limbs.bodyPivot) {
    limbs.bodyPivot.position.y = Math.sin(clk * 2.6) * 0.014;
    limbs.bodyPivot.rotation.set(activity === "draft" ? 0.22 : 0.04, 0, 0);
  }
  setRot(limbs.legL, 0);
  setRot(limbs.legR, 0);
  setRot(limbs.shinL, 0);
  setRot(limbs.shinR, 0);

  if (activity === "whiteboard") {
    setRot(limbs.armL, -0.32);
    setRot(limbs.forearmL, -0.45);
    setRot(limbs.armR, -2.05 + Math.sin(clk * 4.5) * 0.18, Math.cos(clk * 2.4) * 0.22);
    setRot(limbs.forearmR, -0.32 + Math.sin(clk * 6.0) * 0.14);
    setRot(limbs.head, -0.14, Math.sin(clk * 1.5) * 0.18);
    return;
  }
  if (activity === "server") {
    const check = Math.sin(clk * 6.5) * 0.22;
    setRot(limbs.armL, -0.96 + check);
    setRot(limbs.forearmL, -0.42);
    setRot(limbs.armR, -0.96 - check);
    setRot(limbs.forearmR, -0.42);
    setRot(limbs.head, -0.06, Math.sin(clk * 2.2) * 0.26);
    return;
  }
  if (activity === "draft" || activity === "mixer") {
    const sweep = Math.sin(clk * 5.2) * 0.24;
    setRot(limbs.armL, -0.82, sweep * 0.5);
    setRot(limbs.forearmL, -0.48 + sweep * 0.4);
    setRot(limbs.armR, -0.82, -sweep * 0.5);
    setRot(limbs.forearmR, -0.48 - sweep * 0.4);
    setRot(limbs.head, 0.22, Math.sin(clk * 1.8) * 0.2);
    return;
  }
  const gesture = Math.sin(clk * 4.4) * 0.16;
  setRot(limbs.armL, -0.58 + gesture, 0.14);
  setRot(limbs.forearmL, -0.52 + gesture * 0.6);
  setRot(limbs.armR, -0.78);
  setRot(limbs.forearmR, -0.64);
  setRot(limbs.head, 0.08 + Math.sin(clk * 2.2) * 0.06, Math.sin(clk * 1.4) * 0.24);
}

function applyCrewStationPose(limbs, clk, actor) {
  if (actor.motion === "seated" || actor.activity === "type" || actor.activity === "meeting") {
    applyTypingPose(limbs, clk, actor.activity === "meeting" || actor.state === "reviewing");
    return;
  }
  applyStandingCrewActivity(limbs, clk, actor.activity || "briefing");
}

function applyLeisurePose(limbs, clk, activity, isSeated) {
  const hipBend = isSeated ? -1.38 : 0;
  const kneeBend = isSeated ? 1.30 + Math.sin(clk * 2.2) * 0.07 : 0;
  if (limbs.bodyPivot) {
    limbs.bodyPivot.position.y = isSeated ? -0.17 : Math.sin(clk * 2.5) * 0.015;
    limbs.bodyPivot.rotation.set(activity === "pool" ? 0.30 : activity === "arcade" ? 0.14 : 0, 0, 0);
  }
  setRot(limbs.legL, hipBend);
  setRot(limbs.legR, hipBend);
  setRot(limbs.shinL, kneeBend);
  setRot(limbs.shinR, isSeated ? 1.30 - Math.sin(clk * 2.2) * 0.07 : 0);

  if (activity === "pool") {
    const thrust = Math.sin(clk * 4.2) * 0.22;
    setRot(limbs.armL, -0.95, 0.25);
    setRot(limbs.forearmL, -0.35);
    setRot(limbs.armR, -0.78 + thrust, -0.10);
    setRot(limbs.forearmR, -0.45 - thrust * 0.4);
  } else if (activity === "arcade") {
    setRot(limbs.armL, -0.92);
    setRot(limbs.forearmL, -0.52 + Math.sin(clk * 15) * 0.14);
    setRot(limbs.armR, -0.92);
    setRot(limbs.forearmR, -0.52 - Math.sin(clk * 18) * 0.14);
  } else if (activity === "pingpong") {
    const swing = Math.sin(clk * 6.5) * 0.55;
    setRot(limbs.armL, -0.35);
    setRot(limbs.forearmL, -0.4);
    setRot(limbs.armR, -0.82, swing);
    setRot(limbs.forearmR, -0.48 + swing * 0.3);
  } else if (activity === "foosball") {
    const twist = Math.sin(clk * 11) * 0.32;
    setRot(limbs.armL, -0.82);
    setRot(limbs.forearmL, -0.48 + twist);
    setRot(limbs.armR, -0.82);
    setRot(limbs.forearmR, -0.48 - twist);
  } else if (activity === "bbq") {
    const flip = Math.max(0, Math.sin(clk * 2.4)) * 0.32;
    setRot(limbs.armL, -0.2);
    setRot(limbs.forearmL, -0.3);
    setRot(limbs.armR, -0.92 - flip * 0.25);
    setRot(limbs.forearmR, -0.48 - flip * 0.5);
  } else if (activity === "coffee") {
    const sip = Math.max(0, Math.sin(clk * 1.4 - 1.2)) * 0.45;
    setRot(limbs.armL, isSeated ? -0.45 : 0.08);
    setRot(limbs.forearmL, -0.4);
    setRot(limbs.armR, -0.72 - sip * 0.35);
    setRot(limbs.forearmR, -0.78 - sip * 0.35);
  } else {
    setRot(limbs.armL, isSeated ? -0.4 : Math.sin(clk * 1.8) * 0.08);
    setRot(limbs.forearmL, -0.25);
    setRot(limbs.armR, isSeated ? -0.4 : -Math.sin(clk * 1.8) * 0.08);
    setRot(limbs.forearmR, -0.25);
  }
  setRot(limbs.head, 0, Math.sin(clk * 1.25) * 0.22);
}

function applyDonePose(limbs, clk) {
  const hop = Math.abs(Math.sin(clk * 7.2)) * 0.28;
  if (limbs.bodyPivot) {
    limbs.bodyPivot.position.y = hop;
    limbs.bodyPivot.rotation.set(0, 0, Math.sin(clk * 7.2) * 0.08);
  }
  setRot(limbs.legL, -hop * 0.8);
  setRot(limbs.legR, -hop * 0.8);
  setRot(limbs.shinL, hop * 1.2);
  setRot(limbs.shinR, hop * 1.2);
  setRot(limbs.armL, -2.55 + Math.sin(clk * 10) * 0.25);
  setRot(limbs.forearmL, -0.25);
  setRot(limbs.armR, -2.55 - Math.sin(clk * 10) * 0.25);
  setRot(limbs.forearmR, -0.25);
  setRot(limbs.head, -0.1, Math.sin(clk * 5) * 0.2);
}

export function animateArticulatedActor(actor) {
  const { limbs } = actor;
  if (!limbs.root) {
    return;
  }
  limbs.root.position.set(actor.x, actor.y, actor.z);
  limbs.root.rotation.y = actor.yaw;

  const activeProp = resolveHeldProp(actor);
  syncPropsVisibility(limbs, activeProp);

  if (actor.motion === "walking") {
    applyWalkPose(limbs, actor.clock, actor.isClimbing, actor.doorPushTimer > 0, activeProp);
    return;
  }
  if (actor.state === "done") {
    applyDonePose(limbs, actor.clock);
    return;
  }
  if (actor.state === "working" || actor.state === "reviewing") {
    if (actor.isCrew) {
      applyCrewStationPose(limbs, actor.clock, actor);
      return;
    }
    applyTypingPose(limbs, actor.clock, actor.state === "reviewing");
    return;
  }
  applyLeisurePose(limbs, actor.clock, actor.activity || "stand", actor.motion === "seated");
}

export function animateArticulatedCorgi(mascot, isMoving) {
  if (!mascot.node) {
    return;
  }
  mascot.node.position.set(mascot.x, mascot.y, mascot.z);
  mascot.node.rotation.y = mascot.yaw;

  if (mascot.tail) {
    mascot.tail.rotation.y = Math.sin(mascot.clock * (isMoving ? 14 : 9)) * 0.52;
  }
  if (isMoving) {
    const trot = Math.sin(mascot.clock * 14) * 0.58;
    if (mascot.bodyPivot) {
      mascot.bodyPivot.position.y = Math.abs(Math.sin(mascot.clock * 14)) * 0.06;
      mascot.bodyPivot.rotation.set(0, 0, 0);
    }
    setRot(mascot.legFL, trot);
    setRot(mascot.legBR, trot);
    setRot(mascot.legFR, -trot);
    setRot(mascot.legBL, -trot);
    setRot(mascot.head, 0, Math.sin(mascot.clock * 3) * 0.12);
    return;
  }
  if (mascot.bodyPivot) {
    mascot.bodyPivot.position.y = -0.04;
    mascot.bodyPivot.rotation.set(-0.22, 0, 0);
  }
  setRot(mascot.legFL, 0.2);
  setRot(mascot.legFR, 0.2);
  setRot(mascot.legBL, -0.75);
  setRot(mascot.legBR, -0.75);
  setRot(mascot.head, 0.15, Math.sin(mascot.clock * 1.8) * 0.25, Math.sin(mascot.clock * 1.4) * 0.12);
}
