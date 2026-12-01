// Tuning constants for Emberwing — Glowmoth Run. One place holds every number
// the rules read, so difficulty and feel can be balanced without touching logic.
export const FIELD = { width: 960, height: 640 };
export const STEP = 1 / 60;

export const MOTH = {
  radius: 16,
  speed: 340,
  startLives: 3,
  pulseRadius: 130,
  pulseCooldownSeconds: 1.6,
  invulnerableSeconds: 1.8,
};

export const WISP = {
  radius: 15,
  baseSpeed: 55,
  speedPerWave: 14,
  maxSpeed: 210,
  spawnIntervalSeconds: 1.5,
  minSpawnIntervalSeconds: 0.45,
};

export const SPARK = {
  radius: 9,
  fallSpeed: 42,
  basePoints: 10,
  grazePoints: 15,
  grazeDistance: 46,
};

export const SCORING = {
  wispPulsePoints: 25,
  comboStep: 0.5,
  maxCombo: 5,
  waveClearBonus: 100,
};

export const WAVES = {
  wispsPerWave: 10,
  wispsAddedPerWave: 4,
  sparksPerWave: 14,
};
