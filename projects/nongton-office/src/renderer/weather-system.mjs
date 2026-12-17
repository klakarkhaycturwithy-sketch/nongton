export const WEATHER_MODES = Object.freeze(["auto", "clear", "rain", "fireflies"]);

const RAIN_DROP_COUNT = 420;
const FIREFLY_SPARK_COUNT = 36;
const RAIN_SPAN_X = 56;
const RAIN_SPAN_Z = 50;
const RAIN_CEILING_Y = 20;

export function resolveEffectiveWeather(weatherMode, activePhase) {
  if (weatherMode && weatherMode !== "auto") {
    return weatherMode;
  }
  return activePhase === "night" ? "fireflies" : "clear";
}

function createRainPoints(THREE) {
  const positions = new Float32Array(RAIN_DROP_COUNT * 3);
  const fallSpeeds = new Float32Array(RAIN_DROP_COUNT);
  for (let idx = 0; idx < RAIN_DROP_COUNT; idx += 1) {
    positions[idx * 3] = (Math.random() - 0.5) * RAIN_SPAN_X;
    positions[idx * 3 + 1] = Math.random() * RAIN_CEILING_Y + 0.5;
    positions[idx * 3 + 2] = (Math.random() - 0.5) * RAIN_SPAN_Z;
    fallSpeeds[idx] = 10.5 + Math.random() * 5.5;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0x93c5fd,
    size: 0.28,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  points.visible = false;
  points.frustumCulled = false;
  return { points, positions, fallSpeeds };
}

function createFireflySparkPoints(THREE) {
  const positions = new Float32Array(FIREFLY_SPARK_COUNT * 3);
  const seeds = [];
  for (let idx = 0; idx < FIREFLY_SPARK_COUNT; idx += 1) {
    const baseX = (Math.random() - 0.5) * 44;
    const baseY = 1.2 + Math.random() * 4.8;
    const baseZ = (Math.random() - 0.5) * 38;
    positions[idx * 3] = baseX;
    positions[idx * 3 + 1] = baseY;
    positions[idx * 3 + 2] = baseZ;
    seeds.push({ baseX, baseY, baseZ, phase: Math.random() * Math.PI * 2 });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.34,
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  points.visible = false;
  points.frustumCulled = false;
  return { points, positions, seeds, material };
}

export function createVillageWeatherSystem(THREE, scene, existingFireflies = []) {
  const rain = createRainPoints(THREE);
  const fireflySparks = createFireflySparkPoints(THREE);
  scene.add(rain.points);
  scene.add(fireflySparks.points);
  let activeWeather = "clear";

  function applyWeatherState(weatherMode, activePhase) {
    activeWeather = resolveEffectiveWeather(weatherMode, activePhase);
    const showRain = activeWeather === "rain";
    const showFireflies = activeWeather === "fireflies";
    rain.points.visible = showRain;
    fireflySparks.points.visible = showFireflies;
    for (const firefly of existingFireflies) {
      if (firefly.mesh) {
        firefly.mesh.visible = showFireflies;
      }
    }
    return activeWeather;
  }

  function stepWeather(dt, timeSec) {
    if (activeWeather === "rain") {
      for (let idx = 0; idx < RAIN_DROP_COUNT; idx += 1) {
        let nextY = rain.positions[idx * 3 + 1] - rain.fallSpeeds[idx] * dt;
        let nextX = rain.positions[idx * 3] - 1.35 * dt;
        if (nextY < 0.25) {
          nextY = RAIN_CEILING_Y;
          nextX = (Math.random() - 0.5) * RAIN_SPAN_X;
        }
        rain.positions[idx * 3] = nextX;
        rain.positions[idx * 3 + 1] = nextY;
      }
      rain.points.geometry.attributes.position.needsUpdate = true;
      return;
    }
    if (activeWeather === "fireflies") {
      fireflySparks.material.opacity = 0.58 + 0.34 * Math.sin(timeSec * 2.6);
      for (let idx = 0; idx < FIREFLY_SPARK_COUNT; idx += 1) {
        const seed = fireflySparks.seeds[idx];
        fireflySparks.positions[idx * 3] = seed.baseX + Math.sin(timeSec * 0.75 + seed.phase) * 1.1;
        fireflySparks.positions[idx * 3 + 1] = seed.baseY + Math.sin(timeSec * 1.45 + seed.phase) * 0.45;
        fireflySparks.positions[idx * 3 + 2] = seed.baseZ + Math.cos(timeSec * 0.65 + seed.phase) * 1.1;
      }
      fireflySparks.points.geometry.attributes.position.needsUpdate = true;
    }
  }

  return {
    applyWeatherState,
    stepWeather,
    getActiveWeather: () => activeWeather
  };
}
