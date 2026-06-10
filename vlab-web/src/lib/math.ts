export function calculateDiscriminant(a: number, b: number, c: number): number {
  return b * b - 4 * a * c;
}

export function findQuadraticRoots(
  a: number,
  b: number,
  c: number
): { root1: number | null; root2: number | null; type: 'distinct' | 'repeated' | 'complex' } {
  const delta = calculateDiscriminant(a, b, c);

  if (delta < 0) {
    return { root1: null, root2: null, type: 'complex' };
  }

  if (delta === 0) {
    const root = -b / (2 * a);
    return { root1: root, root2: root, type: 'repeated' };
  }

  const sqrt = Math.sqrt(delta);
  const root1 = (-b - sqrt) / (2 * a);
  const root2 = (-b + sqrt) / (2 * a);

  return {
    root1: Math.min(root1, root2),
    root2: Math.max(root1, root2),
    type: 'distinct',
  };
}

export function findParabolaVertex(
  a: number,
  b: number,
  c: number
): { x: number; y: number } {
  const x = -b / (2 * a);
  const y = a * x * x + b * x + c;
  return { x, y };
}

export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function calculateTrigRatios(angle: number): {
  sin: number;
  cos: number;
  tan: number;
  cot: number;
  sec: number;
  cosec: number;
} {
  const rad = degreesToRadians(angle);
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const tan = sin / cos;

  return {
    sin,
    cos,
    tan,
    cot: 1 / tan,
    sec: 1 / cos,
    cosec: 1 / sin,
  };
}

export function calculateDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

export function findMidpoint(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { x: number; y: number } {
  return {
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
  };
}

export function calculateSlope(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number | null {
  if (x2 === x1) return null;
  return (y2 - y1) / (x2 - x1);
}

export function arePointsCollinear(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number
): boolean {
  const slope1 = calculateSlope(x1, y1, x2, y2);
  const slope2 = calculateSlope(x2, y2, x3, y3);
  return slope1 === slope2 || (slope1 === null && slope2 === null);
}

export function calculateMean(data: number[]): number {
  if (data.length === 0) return 0;
  return data.reduce((a, b) => a + b, 0) / data.length;
}

export function calculateMedian(data: number[]): number {
  const sorted = [...data].sort((a, b) => a - b);
  const n = sorted.length;
  if (n % 2 === 0) {
    return (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  }
  return sorted[Math.floor(n / 2)];
}

export function calculateMode(data: number[]): number[] {
  const counts = new Map<number, number>();
  data.forEach((val) => {
    counts.set(val, (counts.get(val) || 0) + 1);
  });

  const maxCount = Math.max(...counts.values());
  return [...counts.entries()]
    .filter(([, count]) => count === maxCount)
    .map(([val]) => val);
}

export function calculateStandardDeviation(data: number[]): number {
  const mean = calculateMean(data);
  const variance =
    data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
  return Math.sqrt(variance);
}

export function calculateVariance(data: number[]): number {
  const mean = calculateMean(data);
  return data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
}
