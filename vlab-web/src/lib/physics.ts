export function calculatePendulumPeriod(
  length: number,
  gravity: number = 9.8
): number {
  return 2 * Math.PI * Math.sqrt(length / gravity);
}

export function calculatePendulumEnergy(
  mass: number,
  length: number,
  velocity: number,
  angle: number,
  gravity: number = 9.8
): { ke: number; pe: number; total: number } {
  const height = length * (1 - Math.cos(angle));
  const ke = 0.5 * mass * velocity * velocity;
  const pe = mass * gravity * height;
  return { ke, pe, total: ke + pe };
}

export function calculateProjectileTrajectory(
  initialVelocity: number,
  angle: number,
  initialHeight: number = 0,
  gravity: number = 9.8
): {
  timeOfFlight: number;
  maxHeight: number;
  range: number;
} {
  const angleRad = (angle * Math.PI) / 180;
  const vx = initialVelocity * Math.cos(angleRad);
  const vy = initialVelocity * Math.sin(angleRad);

  const timeOfFlight = (vy + Math.sqrt(vy * vy + 2 * gravity * initialHeight)) / gravity;
  const maxHeight = initialHeight + (vy * vy) / (2 * gravity);
  const range = vx * timeOfFlight;

  return { timeOfFlight, maxHeight, range };
}

export function getProjectilePosition(
  initialVelocity: number,
  angle: number,
  time: number,
  initialHeight: number = 0,
  gravity: number = 9.8
): { x: number; y: number; vx: number; vy: number } {
  const angleRad = (angle * Math.PI) / 180;
  const vx = initialVelocity * Math.cos(angleRad);
  const vy = initialVelocity * Math.sin(angleRad);

  const x = vx * time;
  const y = initialHeight + vy * time - 0.5 * gravity * time * time;
  const vyAtT = vy - gravity * time;

  return { x, y, vx, vy: vyAtT };
}

export function calculateFrictionForce(
  normalForce: number,
  coefficientOfFriction: number
): number {
  return coefficientOfFriction * normalForce;
}

export function calculateNetForceOnIncline(
  mass: number,
  angle: number,
  coefficientOfFriction: number,
  gravity: number = 9.8
): { normal: number; friction: number; net: number; acceleration: number } {
  const angleRad = (angle * Math.PI) / 180;
  const weight = mass * gravity;

  const normal = weight * Math.cos(angleRad);
  const gravityComponent = weight * Math.sin(angleRad);
  const friction = calculateFrictionForce(normal, coefficientOfFriction);
  const net = gravityComponent - friction;
  const acceleration = net / mass;

  return { normal, friction, net, acceleration };
}

export function calculateBuoyantForce(
  fluidDensity: number,
  volume: number,
  gravity: number = 9.8
): number {
  return fluidDensity * volume * gravity;
}

export function determineFloating(
  objectDensity: number,
  fluidDensity: number
): 'sinks' | 'neutral' | 'floats' {
  if (objectDensity > fluidDensity) return 'sinks';
  if (objectDensity < fluidDensity) return 'floats';
  return 'neutral';
}

export function calculateCurrent(voltage: number, resistance: number): number {
  if (resistance === 0) return Infinity;
  return voltage / resistance;
}

export function calculatePower(
  voltage: number,
  current: number
): number {
  return voltage * current;
}
