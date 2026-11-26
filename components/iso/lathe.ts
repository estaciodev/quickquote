import { cameraOf, iso, pathOf, type Flat, type Plane, type Point3, type Projection, type SolidPaths } from "./iso-kit";

const TAU = Math.PI * 2;
const LIGHT_UP = 1.2;
const BANDS = [0, 0.2, 0.42, 0.62];

export interface Frame {
  o: Point3;
  a: Point3;
  u: Point3;
  v: Point3;
}

export type MeridianPoint = [number, number] | [number, number, number];

export const dot3 = (a: Point3, b: Point3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add3 = (a: Point3, b: Point3): Point3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub3 = (a: Point3, b: Point3): Point3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul3 = (a: Point3, k: number): Point3 => [a[0] * k, a[1] * k, a[2] * k];
export const len3 = (a: Point3): number => Math.hypot(a[0], a[1], a[2]);
export const unit3 = (a: Point3): Point3 => {
  const length = len3(a) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};
export const cross3 = (a: Point3, b: Point3): Point3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const lerp3 = (a: Point3, b: Point3, t: number): Point3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export function viewOf(P: Projection): Point3 {
  const { sinA, cosA, sinE, cosE } = cameraOf(P);
  return [cosA * cosE, sinA * cosE, sinE];
}

export function lightOf(P: Projection): Point3 {
  const { sinA, cosA } = cameraOf(P);
  return unit3([-sinA, cosA, LIGHT_UP]);
}

export const scaleOf = (P: Projection): number => cameraOf(P).k;

export function bandOf(score: number): number {
  let tone = 0;
  while (tone < BANDS.length && score >= BANDS[tone]!) tone++;
  return tone;
}

export const toneOf = (normal: Point3, P: Projection): number => bandOf(dot3(unit3(normal), lightOf(P)));

export function frameAlong(o: Point3, a: Point3): Frame {
  const axis = unit3(a);
  const helper: Point3 = Math.abs(axis[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  const u = unit3(cross3(helper, axis));
  const v = cross3(axis, u);
  return { o, a: axis, u, v };
}

export const frameOf = (o: Point3, a: Point3, u: Point3, v: Point3): Frame => ({
  o,
  a: unit3(a),
  u: unit3(u),
  v: unit3(v),
});

export function pointOf(F: Frame, s: number, r: number, angle: number): Point3 {
  const c = Math.cos(angle);
  const n = Math.sin(angle);
  return [
    F.o[0] + F.a[0] * s + r * (c * F.u[0] + n * F.v[0]),
    F.o[1] + F.a[1] * s + r * (c * F.u[1] + n * F.v[1]),
    F.o[2] + F.a[2] * s + r * (c * F.u[2] + n * F.v[2]),
  ];
}

export const radialOf = (F: Frame, angle: number): Point3 => {
  const c = Math.cos(angle);
  const n = Math.sin(angle);
  return [c * F.u[0] + n * F.v[0], c * F.u[1] + n * F.v[1], c * F.u[2] + n * F.v[2]];
};

interface TaggedPoint {
  p: Flat;
  ring?: number;
}

function hullTagged(points: TaggedPoint[]): TaggedPoint[] {
  const sorted = [...points].sort((a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: TaggedPoint, a: TaggedPoint, b: TaggedPoint) =>
    (a.p[0] - o.p[0]) * (b.p[1] - o.p[1]) - (a.p[1] - o.p[1]) * (b.p[0] - o.p[0]);
  const lower: TaggedPoint[] = [];
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, point) <= 1e-9) lower.pop();
    lower.push(point);
  }
  const upper: TaggedPoint[] = [];
  for (let index = sorted.length - 1; index >= 0; index--) {
    const point = sorted[index]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, point) <= 1e-9) upper.pop();
    upper.push(point);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export const hullOf = (points: Flat[]): Flat[] => hullTagged(points.map((p) => ({ p }))).map(({ p }) => p);

function signedArea(points: Flat[] | Plane[]): number {
  let area = 0;
  for (let index = 0; index < points.length; index++) {
    const [x, y] = points[index]!;
    const [nx, ny] = points[(index + 1) % points.length]!;
    area += x * ny - nx * y;
  }
  return area;
}

const oriented = <T extends Flat | Plane>(points: T[]): T[] => (signedArea(points) < 0 ? [...points].reverse() : points);

function groupsOf(keys: Array<number | null>): Array<{ key: number; run: number[] }> {
  const count = keys.length;
  const out: Array<{ key: number; run: number[] }> = [];
  const start = keys.findIndex((key, index) => key !== keys[(index + count - 1) % count]);
  if (start < 0) {
    if (keys[0] !== null && keys[0] !== undefined) {
      out.push({ key: keys[0], run: Array.from({ length: count + 1 }, (_, index) => index % count) });
    }
    return out;
  }
  let current: { key: number | null; run: number[] } | null = null;
  for (let step = 0; step < count; step++) {
    const index = (start + step) % count;
    const key = keys[index]!;
    if (current && current.key === key) {
      current.run.push((index + 1) % count);
      continue;
    }
    if (current && current.key !== null) out.push({ key: current.key, run: current.run });
    current = { key, run: [index, (index + 1) % count] };
  }
  if (current && current.key !== null) out.push({ key: current.key, run: current.run });
  return out;
}

export const stepsFor = (radius: number, least = 16, most = 112, scale = 0): number =>
  Math.max(least, Math.min(most, scale ? Math.ceil((TAU * radius * scale) / 3) : Math.round((radius * 1.3) / 4) * 4));

export function prismOf(F: Frame, polygon: Plane[], s0: number, s1: number, P: Projection): SolidPaths {
  const V = viewOf(P);
  const L = lightOf(P);
  const ring = oriented(polygon.map(([x, y]): Plane => [x, y]));
  const n = ring.length;
  const at = (s: number, [x, y]: Plane): Point3 => [
    F.o[0] + F.a[0] * s + F.u[0] * x + F.v[0] * y,
    F.o[1] + F.a[1] * s + F.u[1] * x + F.v[1] * y,
    F.o[2] + F.a[2] * s + F.u[2] * x + F.v[2] * y,
  ];
  const low = ring.map((point) => iso(at(s0, point), P));
  const high = ring.map((point) => iso(at(s1, point), P));
  const buckets: string[][] = [[], [], [], [], []];
  const seen: boolean[] = [];
  for (let j = 0; j < n; j++) {
    const [x0, y0] = ring[j]!;
    const [x1, y1] = ring[(j + 1) % n]!;
    const normal = unit3(add3(mul3(F.u, y1 - y0), mul3(F.v, -(x1 - x0))));
    const visible = dot3(normal, V) > 1e-6;
    seen.push(visible);
    if (visible) {
      buckets[bandOf(dot3(normal, L))]!.push(pathOf([low[j]!, low[(j + 1) % n]!, high[(j + 1) % n]!, high[j]!], true));
    }
  }
  const ends: Array<[number, Flat[], Point3]> = [
    [s0, low, mul3(F.a, -1)],
    [s1, high, F.a],
  ];
  const capSeen = ends.map(([, , normal]) => dot3(normal, V) > 1e-6);
  ends.forEach(([, points, normal], index) => {
    if (capSeen[index]) buckets[bandOf(dot3(normal, L))]!.push(pathOf(points, true));
  });
  const hull = hullOf([...low, ...high]);
  const creases: string[] = [];
  for (let j = 0; j < n; j++) {
    const prev = (j - 1 + n) % n;
    const a: Plane = [ring[j]![0] - ring[prev]![0], ring[j]![1] - ring[prev]![1]];
    const b: Plane = [ring[(j + 1) % n]![0] - ring[j]![0], ring[(j + 1) % n]![1] - ring[j]![1]];
    const sharp = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]) || 1) < Math.cos(0.35);
    if (sharp && seen[j] && seen[prev]) creases.push(pathOf([low[j]!, high[j]!]));
    ends.forEach(([, points], index) => {
      if (capSeen[index] && seen[j]) creases.push(pathOf([points[j]!, points[(j + 1) % n]!]));
    });
  }
  return {
    fill: pathOf(hull, true),
    outline: pathOf(hull, true),
    crease: creases.join(""),
    top: buckets[4]!.join(""),
    shades: buckets.slice(0, 4).map((list) => list.join("")),
  };
}

export function sphereOf(centre: Point3, r: number, P: Projection, { steps = 48 } = {}): SolidPaths {
  const V = viewOf(P);
  const L = lightOf(P);
  const F = frameAlong(centre, V);
  const flat = (p: Point3) => iso(p, P);
  const rim = Array.from({ length: steps }, (_, index) => pointOf(F, 0, r, (index / steps) * TAU));
  const outline = pathOf(rim.map(flat), true);
  const capOf = (threshold: number) => {
    const points = rim.filter((p) => dot3(sub3(p, centre), L) / r >= threshold).map(flat);
    const c = dot3(L, V);
    const LF = frameAlong(add3(centre, mul3(L, r * threshold)), L);
    const radius = r * Math.sqrt(Math.max(0, 1 - threshold * threshold));
    for (let index = 0; index < steps; index++) {
      const p = pointOf(LF, 0, radius, (index / steps) * TAU);
      if (dot3(sub3(p, centre), V) >= -1e-9) points.push(flat(p));
    }
    if (c > threshold) points.push(flat(add3(centre, mul3(V, r))));
    return points.length > 2 ? pathOf(hullOf(points), true) : "";
  };
  const shades = [outline, capOf(BANDS[1]!), capOf(BANDS[2]!), capOf(BANDS[3]!)];
  return { fill: outline, outline, crease: "", top: "", shades, seamless: true };
}

export interface LatheOptions {
  steps?: number;
  bevel?: number;
  hole?: [number, number] | null;
}

export function lathe(meridian: MeridianPoint[], F: Frame, P: Projection, options: LatheOptions = {}): SolidPaths {
  const maxR = Math.max(...meridian.map(([, r]) => r));
  const n = options.steps ?? stepsFor(maxR, 32, 128, scaleOf(P));
  const bevel = options.bevel ?? 0;
  const hole = options.hole ?? null;
  const V = viewOf(P);
  const L = lightOf(P);
  const aV = dot3(F.a, V);
  const uV = dot3(F.u, V);
  const vV = dot3(F.v, V);
  const aL = dot3(F.a, L);
  const uL = dot3(F.u, L);
  const vL = dot3(F.v, L);
  const m = meridian.length;
  const rings = meridian.map(([s, r]) => Array.from({ length: n }, (_, j) => iso(pointOf(F, s, r, (j / n) * TAU), P)));
  const midC: number[] = [];
  const midS: number[] = [];
  for (let j = 0; j < n; j++) {
    const t = ((j + 0.5) / n) * TAU;
    midC.push(Math.cos(t));
    midS.push(Math.sin(t));
  }
  const seen: boolean[][] = [];
  const tones: number[][] = [];
  for (let i = 0; i < m - 1; i++) {
    const ds = meridian[i + 1]![0] - meridian[i]![0];
    const dr = meridian[i + 1]![1] - meridian[i]![1];
    const length = Math.hypot(ds, dr);
    const row: boolean[] = [];
    const toneRow: number[] = [];
    for (let j = 0; j < n; j++) {
      if (length < 1e-9) {
        row.push(false);
        toneRow.push(0);
        continue;
      }
      const facing = ds * (midC[j]! * uV + midS[j]! * vV) - dr * aV;
      const lit = (ds * (midC[j]! * uL + midS[j]! * vL) - dr * aL) / length;
      row.push(facing > 1e-6 * length);
      toneRow.push(bandOf(lit));
    }
    seen.push(row);
    tones.push(toneRow);
  }
  const buckets: string[][] = [[], [], [], [], []];
  for (let i = 0; i < m - 1; i++) {
    const keys = seen[i]!.map((visible, j) => (visible ? tones[i]![j]! : null));
    for (const { key, run } of groupsOf(keys)) {
      const a = run.map((j) => rings[i]![j]!);
      const b = run.map((j) => rings[i + 1]![j]!).reverse();
      buckets[key]!.push(pathOf(oriented([...a, ...b]), true));
    }
  }
  const phi = Math.atan2(vV, uV);
  const flatV = Math.hypot(uV, vV);
  const rangeOf = (i: number): [number, number] | null => {
    const ds = meridian[i + 1]![0] - meridian[i]![0];
    const dr = meridian[i + 1]![1] - meridian[i]![1];
    if (Math.hypot(ds, dr) < 1e-9) return null;
    if (Math.abs(ds) < 1e-9 || flatV < 1e-9) return -dr * aV > 1e-9 ? [-1, 1] : null;
    const c = (dr * aV) / (ds * flatV);
    return ds > 0 ? [Math.max(-1, c), 1] : [-1, Math.min(1, c)];
  };
  const arcsOf = (ranges: Array<[number, number] | null>): Array<[number, number]> => {
    if (ranges.some((range) => !range)) return [];
    const valid = ranges as Array<[number, number]>;
    const lo = Math.max(...valid.map(([x]) => x));
    const hi = Math.min(...valid.map(([, x]) => x));
    if (lo >= hi - 1e-9) return [];
    const near = Math.acos(Math.min(1, hi));
    const far = Math.acos(Math.max(-1, lo));
    if (hi >= 1 && lo <= -1) return [[phi, phi + TAU]];
    if (hi >= 1) return [[phi - far, phi + far]];
    if (lo <= -1) return [[phi + near, phi + TAU - near]];
    return [
      [phi + near, phi + far],
      [phi - far, phi - near],
    ];
  };
  const along = (s: number, r: number, [from, to]: [number, number]): Flat[] => {
    const count = Math.max(2, Math.ceil(((to - from) * Math.max(r, 1e-6) * scaleOf(P)) / 1.5));
    return Array.from({ length: count + 1 }, (_, j) => iso(pointOf(F, s, r, from + ((to - from) * j) / count), P));
  };
  const creases: string[] = [];
  for (let i = 1; i < m - 1; i++) {
    if (meridian[i]![2] || meridian[i]![1] <= 1e-9) continue;
    for (const arc of arcsOf([rangeOf(i - 1), rangeOf(i)])) creases.push(pathOf(along(meridian[i]![0], meridian[i]![1], arc)));
  }
  let bevelPath = "";
  if (bevel > 0 && m > 2) {
    const ends: Array<[number, number, number]> = [];
    if (meridian[0]![1] <= 1e-9) ends.push([0, 1, 1]);
    if (meridian[m - 1]![1] <= 1e-9) ends.push([m - 2, m - 2, m - 3]);
    for (const [cap, rim, side] of ends) {
      const [s, r] = meridian[rim]!;
      for (const arc of arcsOf([rangeOf(cap), rangeOf(side)])) {
        const inset = along(s, Math.max(0, r - bevel), arc);
        const edge = along(s, r, arc);
        bevelPath += pathOf([edge[0]!, ...inset.slice(1, -1), edge[edge.length - 1]!]);
      }
    }
  }
  const around = Math.min(240, Math.max(n, Math.ceil((TAU * maxR * scaleOf(P)) / 1.5)));
  const tagged: TaggedPoint[] = [];
  meridian.forEach(([s, r], index) => {
    for (let j = 0; j < around; j++) tagged.push({ p: iso(pointOf(F, s, r, (j / around) * TAU), P), ring: index });
  });
  const hull = hullTagged(tagged);
  const holePath = hole
    ? pathOf(
        Array.from({ length: around }, (_, j) => iso(pointOf(F, hole[0], hole[1], (j / around) * TAU), P)),
        true,
      )
    : "";
  const hullPath = pathOf(hull.map(({ p }) => p), true) + holePath;
  return {
    fill: hullPath,
    outline: hullPath,
    crease: creases.join(""),
    top: buckets[4]!.join(""),
    shades: buckets.slice(0, 4).map((list) => list.join("")),
    bevel: bevelPath || undefined,
  };
}

export const disc = (s0: number, s1: number, r: number, F: Frame, P: Projection, options: LatheOptions = {}): SolidPaths =>
  lathe(
    [
      [s0, 0],
      [s0, r],
      [s1, r],
      [s1, 0],
    ],
    F,
    P,
    { steps: stepsFor(r, 28, 112, scaleOf(P)), ...options },
  );

export const ringBand = (s0: number, s1: number, rIn: number, rOut: number, F: Frame, P: Projection, options: LatheOptions = {}): SolidPaths =>
  lathe(
    [
      [s0, rIn],
      [s0, rOut],
      [s1, rOut],
      [s1, rIn],
    ],
    F,
    P,
    { steps: stepsFor(rOut, 28, 112, scaleOf(P)), hole: null, ...options },
  );

export function solidOf(profile: MeridianPoint[], F: Frame, P: Projection, options: LatheOptions = {}): SolidPaths {
  const first = profile[0]!;
  const last = profile[profile.length - 1]!;
  const meridian: MeridianPoint[] = [[first[0], 0], ...profile, [last[0], 0]];
  const most = Math.max(...profile.map(([, r]) => r));
  return lathe(meridian, F, P, { steps: stepsFor(most, 28, 112, scaleOf(P)), ...options });
}

export function circleOf(F: Frame, s: number, r: number, P: Projection, steps = 0): string {
  const count = steps || stepsFor(r, 24, 96, scaleOf(P));
  return pathOf(
    Array.from({ length: count }, (_, j) => iso(pointOf(F, s, r, (j / count) * TAU), P)),
    true,
  );
}

export function spokesOf(
  F: Frame,
  s: number,
  r0: number,
  r1: number,
  count: number,
  P: Projection,
  { phase = 0, sweep = 0, from = 0, to = TAU } = {},
): string {
  const lines: string[] = [];
  for (let index = 0; index < count; index++) {
    const t = phase + from + (index / count) * (to - from);
    lines.push(pathOf([iso(pointOf(F, s, r0, t), P), iso(pointOf(F, s, r1, t + sweep), P)]));
  }
  return lines.join("");
}

export function dotsOf(
  F: Frame,
  s: number,
  r: number,
  count: number,
  P: Projection,
  { phase = 0, all = false } = {},
): Flat[] {
  const V = viewOf(P);
  const out: Flat[] = [];
  for (let index = 0; index < count; index++) {
    const t = phase + (index / count) * TAU;
    if (!all && dot3(radialOf(F, t), V) < 0.08) continue;
    out.push(iso(pointOf(F, s, r, t), P));
  }
  return out;
}

export function arcOf(
  F: Frame,
  s: number,
  r: number,
  P: Projection,
  { steps = 0, least = 0.02, trim = 0.3 } = {},
): string {
  const V = viewOf(P);
  const uV = dot3(F.u, V);
  const vV = dot3(F.v, V);
  const flat = Math.hypot(uV, vV);
  const phi = Math.atan2(vV, uV);
  if (flat < 1e-9) return "";
  const c = least / flat;
  if (c >= 1) return "";
  const at = (t: number) => iso(pointOf(F, s, r, t), P);
  if (c <= -1) return circleOf(F, s, r, P, steps);
  const half = Math.acos(c);
  const lo = phi - half;
  const hi = phi + half;
  const speed = (t: number) => {
    const a = at(t - 1e-3);
    const b = at(t + 1e-3);
    return Math.hypot(b[0] - a[0], b[1] - a[1]) / 2e-3;
  };
  const span = hi - lo;
  const t0 = lo + Math.min(span * 0.25, trim / (speed(lo) || 1));
  const t1 = hi - Math.min(span * 0.25, trim / (speed(hi) || 1));
  const n = Math.max(4, steps || Math.ceil(((t1 - t0) * r * scaleOf(P)) / 1.5));
  return pathOf(Array.from({ length: n + 1 }, (_, j) => at(t0 + ((t1 - t0) * j) / n)));
}

export function planePoly(F: Frame, s: number, polygon: Plane[], P: Projection, closed = true): string {
  return pathOf(
    polygon.map(([x, y]) =>
      iso(
        [
          F.o[0] + F.a[0] * s + F.u[0] * x + F.v[0] * y,
          F.o[1] + F.a[1] * s + F.u[1] * x + F.v[1] * y,
          F.o[2] + F.a[2] * s + F.u[2] * x + F.v[2] * y,
        ],
        P,
      ),
    ),
    closed,
  );
}
