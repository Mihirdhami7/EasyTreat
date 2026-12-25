/** Point clouds for <Particles>. Coordinates run from -1 to 1 (y points down); a 4th value is the color number. */
const rand = (a, b) => a + Math.random() * (b - a);

const fill = (n, pick) => {
  const points = [];
  while (points.length < n) {
    const p = pick();
    if (p) points.push(p);
  }
  return points;
};

// limbs as thick lines: x1, y1, x2, y2, radius (the left side is mirrored)
const SIDE = [[0.12, -0.5, 0.08, -0.02, 0.11], [0, -0.54, 0.2, -0.54, 0.07], [0.26, -0.52, 0.34, -0.15, 0.052], [0.34, -0.15, 0.38, 0.14, 0.04], [0.385, 0.18, 0.39, 0.24, 0.042], [0.1, 0.05, 0.12, 0.48, 0.082], [0.12, 0.48, 0.12, 0.88, 0.055], [0.12, 0.92, 0.17, 0.95, 0.04]];
const LIMBS = [[0, -0.87, 0, -0.8, 0.105], [0, -0.7, 0, -0.6, 0.05], [0, -0.5, 0, 0.02, 0.13], ...SIDE];
const insideLimb = (x, y, [x1, y1, x2, y2, r]) => {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return r - Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
};
export const body = (n) => fill(n, () => {
  const x = rand(-0.45, 0.45), y = rand(-1, 1);
  const inside = Math.max(...LIMBS.map((l) => insideLimb(Math.abs(x), y, l)));
  if (inside < 0 || (inside > 0.035 && Math.random() < 0.45)) return null; // denser near the outline
  const depth = Math.sqrt(inside) * 0.35;
  return [x, y, Math.random() < 0.5 ? depth : -depth];
});

// color number: blue at the top left, green at the bottom right
const tone = (x, y) => {
  const mix = (x + y) / 2.2 + 0.5 + rand(-0.12, 0.12);
  return mix < 0.38 ? 0 : mix < 0.66 ? 1 : 2;
};

// A solid, rounded 3D heart: dots spread evenly over its surface, each with the direction the surface faces.
const solid = (x, y, z) => x * x + 2 * z * z + y * y - 1 - 1.18 * y * Math.cbrt(x * x + 0.1 * z * z);
export const heart = (n) => fill(n, () => {
  const up = rand(-1, 1), a = rand(0, Math.PI * 2), flat = Math.sqrt(1 - up * up);
  const dir = [flat * Math.cos(a), up, flat * Math.sin(a)];
  let near = 0, far = 1.6;
  for (let i = 0; i < 22; i += 1) {
    const mid = (near + far) / 2;
    if (solid(...dir.map((d) => d * mid)) < 0) near = mid; else far = mid;
  }
  const [x, y, z] = dir.map((d) => d * near * 0.998), e = 0.0005;
  const slope = [solid(x + e, y, z) - solid(x - e, y, z), solid(x, y + e, z) - solid(x, y - e, z), solid(x, y, z + e) - solid(x, y, z - e)];
  const length = Math.hypot(...slope) || 1, [nx, ny, nz] = slope.map((v) => v / length);
  if (Math.random() > (near * near) / Math.max(0.3, nx * dir[0] + ny * dir[1] + nz * dir[2]) / 3) return null;
  const px = x * 0.78, py = -y * 0.78 + 0.1;
  return [px, py, z * 0.78, tone(px, py), [nx, -ny, nz]];
});
