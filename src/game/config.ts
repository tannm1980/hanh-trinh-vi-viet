export const GAME_WIDTH = 450;
export const GAME_HEIGHT = 800;
export const GROUND_HEIGHT = 76;
export const PLAYABLE_HEIGHT = GAME_HEIGHT - GROUND_HEIGHT;
export const PLAYER_X = 104;

export const PHYSICS = {
  // Smooth, casual-friendly "rice-leaf glide" flight physics
  gravity: 580,
  flapVelocity: -265,
  maxFallSpeed: 310,
  playerHitboxRadius: 14,
  rainExtraGravity: 65,
  windGustVerticalForce: 95,
  invincibilityMs: 1500,
  crashPauseMs: 520,
  respawnInputLockMs: 350,
  obstacleWidth: 66
} as const;
