import {
  haloOf,
  iso,
  joinPaths,
  lineOnTop,
  pathOf,
  planOutline,
  segment,
  slabOf,
  type Flat,
  type Plane,
  type Point3,
  type SolidPaths,
} from "@/components/iso/iso-kit";
import {
  circleOf,
  disc,
  frameOf,
  planePoly,
  pointOf,
  prismOf,
  solidOf,
  spokesOf,
} from "@/components/iso/lathe";
import type { VehicleIconKey } from "@/config/site.config";
import { FY, P, WHEEL_BASE_Z, at } from "./view";

export interface WheelArt {
  tire: SolidPaths;
  rimOuter: string;
  spokes: string;
  hub: SolidPaths;
  caliper: string;
}

export interface SolidLayer {
  paths: SolidPaths;
  tone: "hi" | "mid" | "lo";
  crease?: "faint" | "lo" | "none";
  zone?: "engine" | "body" | "cabin" | "electric" | "suspension" | "paint";
}

export interface LineLayer {
  d: string;
  tone: "hi" | "mid" | "lo" | "faint";
  zone?: "engine" | "body" | "cabin" | "electric" | "ac" | "paint" | "suspension";
  free?: boolean | "start" | "end";
}

export interface VehicleGeometry {
  id: VehicleIconKey;
  label: string;
  usesCenterTrack?: boolean;
  halo: string;
  farWheels: WheelArt[];
  underbody: SolidLayer[];
  farAccessories: SolidLayer[];
  bodyBack: SolidLayer[];
  bodyBackLines: LineLayer[];
  bodyMain: SolidLayer[];
  grilleFill: string;
  wheelArches: string[];
  bodyLines: LineLayer[];
  cabin: SolidLayer[];
  cabinGlass: Array<{ d: string; zone?: "ac" | "cabin" }>;
  cabinLines: LineLayer[];
  roofAccessories: SolidLayer[];
  nearAccessories: SolidLayer[];
  nearWheels: WheelArt[];
  frontOverlay: SolidLayer[];
  headlightGlows: string[];
  hoodHighlight: string;
  washSheen: string;
  washSparkles: Flat[];
  obdPort: Point3;
  engineAnchor: Point3;
}

type CurveVertex = [number, number, number?]; // [x, z, optional fillet radius]

/**
 * Smoothly rounds corners of any convex 2D (X, Z) profile using tangent quadratic Bézier arcs.
 * Preserves strict convexity so Anatomy's `prismOf` renders sleek modern curved silhouettes
 * without boxy 1980s sharp creases.
 */
function smoothPoly(vertices: CurveVertex[], steps = 6): Plane[] {
  const n = vertices.length;
  const out: Plane[] = [];
  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n]!;
    const curr = vertices[i]!;
    const next = vertices[(i + 1) % n]!;
    const r = curr[2] ?? 0;
    if (r <= 0.05) {
      out.push([curr[0], curr[1]]);
      continue;
    }
    const dx1 = prev[0] - curr[0];
    const dz1 = prev[1] - curr[1];
    const len1 = Math.hypot(dx1, dz1) || 1;
    const dx2 = next[0] - curr[0];
    const dz2 = next[1] - curr[1];
    const len2 = Math.hypot(dx2, dz2) || 1;
    const d = Math.min(r, len1 * 0.44, len2 * 0.44);
    const ax = curr[0] + (dx1 / len1) * d;
    const az = curr[1] + (dz1 / len1) * d;
    const bx = curr[0] + (dx2 / len2) * d;
    const bz = curr[1] + (dz2 / len2) * d;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      out.push([
        mt * mt * ax + 2 * mt * t * curr[0] + t * t * bx,
        mt * mt * az + 2 * mt * t * curr[1] + t * t * bz,
      ]);
    }
  }
  return out;
}

/** Modern sculpted curved wheel-arch recess on the near (+Y) body side behind a wheel */
function wheelArchCutout(wx: number, halfW: number, wz: number, archR: number, zSill: number): string {
  const pts: Plane[] = [];
  const count = 18;
  for (let i = 0; i <= count; i++) {
    const ang = (i / count) * Math.PI;
    const px = wx + Math.cos(ang) * archR;
    const pz = Math.max(zSill, wz + Math.sin(ang) * archR);
    pts.push([px, pz]);
  }
  pts.push([wx - archR, zSill]);
  pts.push([wx + archR, zSill]);
  return planePoly(FY, halfW + 0.08, pts, P, true);
}

/** Modern low-profile sport alloy wheel (chamfered tire + large alloy rim + twin-5-spoke star + caliper) */
function buildModernWheel(
  wx: number,
  y0: number,
  y1: number,
  wz: number,
  r: number,
  spokeCount: number,
  showFace: boolean,
  lowProfile = true,
): WheelArt {
  const F = frameOf([wx, 0, wz], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const ch = Math.min(1.8, (y1 - y0) * 0.18);
  const tire = solidOf(
    [
      [y0, r - ch],
      [y0 + ch, r],
      [y1 - ch, r],
      [y1, r - ch],
    ],
    F,
    P,
    { steps: 36 },
  );

  if (!showFace) {
    return {
      tire,
      rimOuter: "",
      spokes: "",
      hub: disc(y0, y0 + 0.5, 0.5, F, P, { steps: 10 }),
      caliper: "",
    };
  }

  const faceY = y1;
  const rimR = r * (lowProfile ? 0.7 : 0.65);
  const rimOuter = circleOf(F, faceY, rimR, P, 30);
  // Crisp twin-spoke modern alloy geometry landing flush on the outer alloy rim
  const spokes = joinPaths([
    spokesOf(F, faceY, r * 0.2, rimR, spokeCount, P, { phase: 0.2 }),
    spokesOf(F, faceY, r * 0.2, rimR, spokeCount, P, { phase: 0.42 }),
  ]);
  const hub = disc(faceY - 0.3, faceY + 1.0, r * 0.21, F, P, { steps: 18 });

  // Modern painted brake caliper tucked cleanly behind spokes
  const calPts: Flat[] = [];
  for (let i = 0; i <= 7; i++) {
    const t = -0.52 + (i / 7) * 1.04;
    calPts.push(iso(pointOf(F, faceY + 0.08, rimR * 0.78, t), P));
  }
  for (let i = 7; i >= 0; i--) {
    const t = -0.52 + (i / 7) * 1.04;
    calPts.push(iso(pointOf(F, faceY + 0.08, rimR * 0.52, t), P));
  }
  const caliper = pathOf(calPts, true);

  return { tire, rimOuter, spokes, hub, caliper };
}

function quad3(a: Point3, b: Point3, c: Point3, d: Point3): string {
  return pathOf([at(a), at(b), at(c), at(d)], true);
}

/**
 * Modern 2025 front fascia: wide hexagonal/trapezoidal grille + slim swept LED blade headlights
 * lying flush on the vehicle's sloped nose plane.
 */
function modernFascia(
  xBot: number,
  xTop: number,
  halfW: number,
  zBot: number,
  zTop: number,
  { slats = 2, slimLamp = true } = {},
): { grilleFill: string; grilleLines: string; lights: [string, string] } {
  const xAt = (z: number) => xBot + ((xTop - xBot) * (z - zBot)) / (zTop - zBot || 1);

  // Wide trapezoidal modern grille (wider at top or bottom)
  const gTopW = halfW * 0.52;
  const gBotW = halfW * 0.42;
  const zg0 = zBot + 1.2;
  const zg1 = zTop - 1.6;
  const xg0 = xAt(zg0);
  const xg1 = xAt(zg1);
  const grilleFill = quad3(
    [xg0, -gBotW, zg0],
    [xg0, gBotW, zg0],
    [xg1, gTopW, zg1],
    [xg1, -gTopW, zg1],
  );

  const gLines: string[] = [];
  for (let i = 1; i <= slats; i++) {
    const f = i / (slats + 1);
    const z = zg0 + (zg1 - zg0) * f;
    const w = gBotW + (gTopW - gBotW) * f;
    const xz = xAt(z);
    gLines.push(segment([xz, -w, z], [xz, w, z], P));
  }

  // Slim swept modern LED blade headlamps angled outward/upward
  const lIn = gTopW + 1.6;
  const lOut = halfW - 2.2;
  const lampH = slimLamp ? 2.8 : 3.8;
  const zlIn0 = zTop - lampH - 0.6;
  const zlIn1 = zTop - 0.8;
  const zlOut0 = zTop - lampH + 0.5;
  const zlOut1 = zTop + 0.1;

  const lightL = quad3(
    [xAt(zlOut0), -lOut, zlOut0],
    [xAt(zlIn0), -lIn, zlIn0],
    [xAt(zlIn1), -lIn, zlIn1],
    [xAt(zlOut1), -lOut, zlOut1],
  );
  const lightR = quad3(
    [xAt(zlIn0), lIn, zlIn0],
    [xAt(zlOut0), lOut, zlOut0],
    [xAt(zlOut1), lOut, zlOut1],
    [xAt(zlIn1), lIn, zlIn1],
  );

  return { grilleFill, grilleLines: joinPaths(gLines), lights: [lightL, lightR] };
}

/** Flush panoramic sloped windshield quad */
function slopedWindshield(xBot: number, zBot: number, xTop: number, zTop: number, halfW: number): string {
  const t0 = 0.08;
  const t1 = 0.9;
  const w = halfW - 2.6;
  const xb = xBot + (xTop - xBot) * t0;
  const zb = zBot + (zTop - zBot) * t0;
  const xt = xBot + (xTop - xBot) * t1;
  const zt = zBot + (zTop - zBot) * t1;
  return quad3([xb, -w, zb], [xb, w, zb], [xt, w - 1.5, zt], [xt, -(w - 1.5), zt]);
}

/** Sleek aerodynamic modern wing mirror */
function modernMirror(x: number, yBase: number, z: number, side: -1 | 1): SolidLayer[] {
  const capY = side > 0 ? yBase + 1.2 : yBase - 6.8;
  const poly = smoothPoly([
    [x - 3.2, z],
    [x + 2.6, z + 0.4, 1.4],
    [x + 1.8, z + 3.6, 1.6],
    [x - 3.0, z + 3.4, 1.4],
  ], 3);
  return [{ paths: prismOf(FY, poly, capY, capY + 5.6, P), tone: "hi", crease: "none" }];
}

// ============================================================
// 1. AUTO / SEDÁN (Modern 2025 Sport Fastback — Mazda 3 / Kia K5 / Elantra)
// ============================================================
function buildSedan(): VehicleGeometry {
  const r = 14;
  const wz = WHEEL_BASE_Z + r;
  const xR = -49;
  const xF = 49;
  const halfW = 31;
  const cabW = 26;

  // Sculpted low-slung modern fastback lower body with smooth aerodynamic nose & tail
  const bodyPoly = smoothPoly([
    [-77, 13, 4],
    [-73, 9.5, 3],
    [73, 9.5, 4],
    [80, 14, 4.5],
    [77, 22, 6],
    [34, 28.5, 10],
    [-68, 30, 8],
    [-78, 25, 5],
  ], 6);

  // Flowing coupe-fastback curved greenhouse (sweeping arched roofline!)
  const cabPoly = smoothPoly([
    [-58, 28.8, 4],
    [35, 28.2, 4],
    [4, 48.2, 18],
    [-28, 48.2, 22],
  ], 7);

  const front = modernFascia(79.5, 74.5, halfW - 1.5, 13.5, 23, { slats: 2, slimLamp: true });
  const ws = slopedWindshield(34, 28.4, 7, 46.8, cabW);

  // Continuous sleek tapered fastback side glass (DLO) with subtle upward kick at rear
  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-46, 31.2, 4],
      [27, 30.2, 3],
      [5, 45.2, 9],
      [-23, 45.2, 11],
    ], 5),
    P,
    true,
  );
  // Crisp flush B-pillar dividing front & rear doors inside the DLO
  const bPillar = segment([-7, cabW + 0.14, 30.6], [-5, cabW + 0.14, 45.2], P);

  // Dynamic rising side character crease rooted directly onto front & rear wheel arches
  const sideLines = joinPaths([
    segment([xR + r + 2.2, halfW, 22.8], [xF - r - 2.2, halfW, 21.2], P),
    segment([-7, halfW, 9.5], [-7, halfW, 28.8], P),
  ]);

  const hoodPanel = planOutline({ x: 38, y: -23, w: 33, d: 46, r: 6 }, 26.8, P, 5);
  const washSheen = planOutline({ x: -25, y: -19, w: 30, d: 38, r: 6 }, 48.4, P, 5);

  return {
    id: "auto",
    label: "Auto / Sedán",
    halo: haloOf({ x: -78, y: -31, w: 158, d: 62, r: 16 }, 0.3, 2, P),
    farWheels: [
      buildModernWheel(xR, -halfW - 1, -halfW + 10, wz, r, 5, false),
      buildModernWheel(xF, -halfW - 1, -halfW + 10, wz, r, 5, false),
    ],
    underbody: [
      // Sleek dark lower front aero chin splitter
      { paths: slabOf({ x: 64, y: -29, w: 16.5, d: 58, r: 5 }, 8.6, 2.2, P, 4), tone: "lo", crease: "none" },
    ],
    farAccessories: modernMirror(18, -halfW, 29, -1),
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, bodyPoly, -halfW, halfW, P), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFill: front.grilleFill,
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 2.8, 9.6),
      wheelArchCutout(xF, halfW, wz, r + 2.8, 9.6),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, P), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: bPillar, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, [[-31, 47.4], [-22, 47.6], [-29, 51.8]], -1.1, 1.1, P), tone: "mid", crease: "none" },
    ],
    nearAccessories: modernMirror(18, halfW, 29, 1),
    nearWheels: [
      buildModernWheel(xR, halfW - 10, halfW + 1.8, wz, r, 5, true),
      buildModernWheel(xF, halfW - 10, halfW + 1.8, wz, r, 5, true),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [at([-16, -8, 51]), at([12, 14, 50]), at([52, 12, 30])],
    obdPort: [22, halfW - 4, 31],
    engineAnchor: [54, 0, 27],
  };
}

// ============================================================
// 2. SUV / 4x4 (Modern 2025 Athletic Crossover — Sportage / Tucson / RAV4)
// ============================================================
function buildSUV(): VehicleGeometry {
  const r = 16;
  const wz = WHEEL_BASE_Z + r;
  const xR = -48;
  const xF = 48;
  const halfW = 33;
  const cabW = 28.5;

  // Sculpted athletic crossover body with curved nose & high shoulder line
  const bodyPoly = smoothPoly([
    [-77, 17, 5],
    [-72, 13, 3],
    [72, 13, 4],
    [80, 18, 5],
    [77, 30, 7],
    [34, 35, 10],
    [-75, 36.5, 6],
  ], 6);

  // Sloping aerodynamic SUV roofline with sleek rear spoiler lip
  const cabPoly = smoothPoly([
    [-71, 35.5, 4],
    [35, 34.5, 4],
    [10, 58.8, 14],
    [-64, 57.5, 12],
  ], 6);

  // Subtle integrated modern aero rear roof spoiler lip
  const spoilerPoly = smoothPoly([
    [-66.5, 56.2, 1.2],
    [-56, 56.2, 1],
    [-56, 58.6, 1.2],
    [-67.5, 58.2, 1.2],
  ], 3);

  const front = modernFascia(79.5, 75, halfW - 1.5, 18.5, 31.5, { slats: 3, slimLamp: true });
  const ws = slopedWindshield(34, 34.8, 12, 57.4, cabW);

  // Sleek continuous rising crossover side glass graphic (DLO)
  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-62, 41.2, 4],
      [28, 37.2, 3],
      [11, 55.2, 7],
      [-56, 54.4, 7],
    ], 5),
    P,
    true,
  );
  const suvPillars = joinPaths([
    segment([-3, cabW + 0.14, 38.6], [-2, cabW + 0.14, 55.0], P),
    segment([-35, cabW + 0.14, 40.0], [-32, cabW + 0.14, 54.7], P),
  ]);

  const sideLines = joinPaths([
    segment([-74, halfW, 29], [75, halfW, 26], P),
    segment([-4, halfW, 13.2], [-4, halfW, 35.4], P),
  ]);

  const hoodPanel = planOutline({ x: 37, y: -25, w: 35, d: 50, r: 6 }, 33.8, P, 5);
  const washSheen = planOutline({ x: -50, y: -21, w: 54, d: 42, r: 6 }, 59.0, P, 5);

  return {
    id: "suv",
    label: "SUV / 4x4",
    halo: haloOf({ x: -78, y: -33, w: 158, d: 66, r: 16 }, 0.3, 2, P),
    farWheels: [
      buildModernWheel(xR, -halfW - 1.5, -halfW + 11.5, wz, r, 5, false),
      buildModernWheel(xF, -halfW - 1.5, -halfW + 11.5, wz, r, 5, false),
    ],
    underbody: [
      // Sleek silver/dark front aero skid plate valance
      { paths: slabOf({ x: 64, y: -30, w: 16, d: 60, r: 5 }, 11.8, 2.8, P, 4), tone: "mid", crease: "none" },
    ],
    farAccessories: [
      ...modernMirror(20, -halfW, 35.5, -1),
      // Low-profile flush far roof rail
      { paths: slabOf({ x: -56, y: -24.5, w: 62, d: 2.2, r: 1 }, 58.6, 1.8, P, 2), tone: "mid", crease: "none" },
    ],
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, bodyPoly, -halfW, halfW, P), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFill: front.grilleFill,
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 3.2, 13.2),
      wheelArchCutout(xF, halfW, wz, r + 3.2, 13.2),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, P), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: suvPillars, tone: "hi" }],
    roofAccessories: [
      // Integrated aero rear spoiler + flush low-profile near roof rail + shark fin
      { paths: prismOf(FY, spoilerPoly, -cabW + 2, cabW - 2, P), tone: "hi", crease: "none" },
      { paths: slabOf({ x: -56, y: 22.3, w: 62, d: 2.2, r: 1 }, 58.6, 1.8, P, 2), tone: "hi", crease: "none" },
      { paths: prismOf(FY, [[-50, 58.2], [-42, 58.2], [-48, 62]], -1.1, 1.1, P), tone: "mid", crease: "none" },
    ],
    nearAccessories: [
      // Sleek integrated aero side sill step
      { paths: slabOf({ x: -27, y: halfW - 1, w: 54, d: 4.6, r: 1.8 }, 11.4, 2.2, P, 3), tone: "mid", crease: "none" },
      ...modernMirror(20, halfW, 35.5, 1),
    ],
    nearWheels: [
      buildModernWheel(xR, halfW - 11.5, halfW + 2.2, wz, r, 5, true),
      buildModernWheel(xF, halfW - 11.5, halfW + 2.2, wz, r, 5, true),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [at([-36, -12, 63]), at([2, 16, 63]), at([54, 14, 38])],
    obdPort: [24, halfW - 4, 38],
    engineAnchor: [55, 0, 34],
  };
}

// ============================================================
// 3. CAMIONETA (Modern 2025 Double-Cab 4x4 — Hilux Revo / Ford Ranger / D-Max)
// ============================================================
function buildPickup(): VehicleGeometry {
  const r = 16.5;
  const wz = WHEEL_BASE_Z + r;
  const xR = -52;
  const xF = 53;
  const halfW = 33;
  const cabW = 28.5;

  // Sculpted modern raked pickup front cab & curved muscular hood
  const frontBodyPoly = smoothPoly([
    [-18, 13.5],
    [76, 13.5, 4],
    [84, 19.5, 5],
    [81, 32.5, 7],
    [39, 36.2, 10],
    [-18, 36.2],
  ], 6);

  // Aerodynamic curved modern double-cab greenhouse
  const cabPoly = smoothPoly([
    [-17, 36, 2],
    [39, 35.8, 4],
    [16, 59.5, 13],
    [-15, 59.5, 9],
  ], 6);

  // Modern sculpted aerodynamic Sport Bar (Wildtrak / Hilux GR style sail flowing smoothly into bed!)
  const sailBarPoly = smoothPoly([
    [-54, 36.2, 2],
    [-17, 36.2, 1],
    [-17, 58.2, 5],
    [-25, 58.2, 6],
  ], 5);

  const front = modernFascia(83.5, 79, halfW - 1.5, 19.5, 33, { slats: 3, slimLamp: true });
  const ws = slopedWindshield(38, 36.0, 18, 58.2, cabW);

  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-12, 39.2, 3],
      [32, 38.2, 3],
      [17, 56.2, 6],
      [-11, 56.2, 5],
    ], 5),
    P,
    true,
  );
  const cabPillar = segment([7, cabW + 0.14, 38.7], [7.5, cabW + 0.14, 56.2], P);

  const bedRibs = joinPaths([-16, 0, 16].map((y) => lineOnTop([-79, y], [-20, y], 19.5, P)));

  const sideLines = joinPaths([
    segment([-82, halfW, 28.5], [80, halfW, 26.5], P),
    segment([7, halfW, 13.8], [7, halfW, 36.2], P),
    segment([-18, halfW, 13.8], [-18, halfW, 36.2], P),
  ]);

  const hoodPanel = planOutline({ x: 42, y: -25, w: 35, d: 50, r: 6 }, 35.0, P, 5);
  const washSheen = planOutline({ x: -10, y: -20, w: 25, d: 40, r: 6 }, 59.7, P, 5);

  return {
    id: "camioneta",
    label: "Camioneta",
    halo: haloOf({ x: -84, y: -33, w: 169, d: 66, r: 14 }, 0.3, 2, P),
    farWheels: [
      buildModernWheel(xR, -halfW - 1.5, -halfW + 11.5, wz, r, 5, false, false),
      buildModernWheel(xF, -halfW - 1.5, -halfW + 11.5, wz, r, 5, false, false),
    ],
    underbody: [
      // Front bash skid plate + sleek rear bumper
      { paths: slabOf({ x: -86, y: -32, w: 7, d: 64, r: 3 }, 13, 6.5, P, 3), tone: "mid", crease: "none" },
      { paths: slabOf({ x: 67, y: -29, w: 17, d: 58, r: 5 }, 12, 3, P, 4), tone: "mid", crease: "none" },
    ],
    farAccessories: modernMirror(26, -halfW, 36.5, -1),
    bodyBack: [
      // Open cargo bed rear tailgate, far sidewall, ribbed floor
      { paths: slabOf({ x: -84, y: -halfW, w: 5.5, d: halfW * 2, r: 2.2 }, 13.8, 22.4, P, 3), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -83, y: -halfW, w: 65, d: 5.5, r: 2 }, 13.8, 22.4, P, 3), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -79, y: -halfW + 5, w: 61, d: (halfW - 5) * 2, r: 1 }, 13.8, 5.7, P, 2), tone: "lo", crease: "none" },
      // Modern aerodynamic sculpted sport bar (far sail, roof bridge, near sail)
      { paths: prismOf(FY, sailBarPoly, -30, -26.2, P), tone: "mid", crease: "none" },
      { paths: slabOf({ x: -24, y: -29.5, w: 6.5, d: 59, r: 2 }, 55.8, 2.8, P, 3), tone: "hi", crease: "none" },
      { paths: prismOf(FY, sailBarPoly, 26.2, 30, P), tone: "hi", crease: "none" },
    ],
    bodyBackLines: [{ d: bedRibs, tone: "lo" }],
    bodyMain: [
      { paths: prismOf(FY, frontBodyPoly, -halfW, halfW, P), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -83, y: halfW - 5.5, w: 65, d: 5.5, r: 2 }, 13.8, 22.4, P, 3), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFill: front.grilleFill,
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 3.2, 13.8),
      wheelArchCutout(xF, halfW, wz, r + 3.2, 13.8),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, P), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: cabPillar, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, [[-12, 59.2], [-5, 59.2], [-10, 62.5]], -1.1, 1.1, P), tone: "mid", crease: "none" },
    ],
    nearAccessories: [
      { paths: slabOf({ x: -16, y: halfW - 1, w: 46, d: 4.8, r: 1.8 }, 11.6, 2.2, P, 3), tone: "mid", crease: "none" },
      ...modernMirror(26, halfW, 36.5, 1),
    ],
    nearWheels: [
      buildModernWheel(xR, halfW - 11.5, halfW + 2.2, wz, r, 5, true, false),
      buildModernWheel(xF, halfW - 11.5, halfW + 2.2, wz, r, 5, true, false),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [at([-2, -10, 63]), at([14, 15, 62]), at([60, 12, 39])],
    obdPort: [30, halfW - 4, 39],
    engineAnchor: [60, 0, 35],
  };
}

// ============================================================
// 4. MOTO (Modern 2025 Naked Streetfighter — Yamaha MT-07 / KTM Duke)
// ============================================================
function buildMoto(): VehicleGeometry {
  const r = 19;
  const wz = WHEEL_BASE_Z + 2 + r;
  const xR = -44;
  const xF = 44;

  const rearWheel = buildModernWheel(xR, -4.6, 4.6, wz, r, 5, true, true);
  const frontWheel = buildModernWheel(xF, -3.8, 3.8, wz, r, 5, true, true);

  const swingarm = smoothPoly([[xR - 2, wz - 2.2], [-8, 22], [-8, 27.5], [xR - 2, wz + 2.4]], 3);
  const bellyPan = smoothPoly([[-14, 14, 3], [19, 13.5, 4], [22, 22, 4], [-12, 24, 3]], 4);
  const enginePoly = smoothPoly([[-13, 19, 2], [17, 19, 2], [22, 34, 4], [4, 41, 4], [-11, 36, 3]], 4);

  // Muscular modern sculpted streetfighter tank + forward radiator shrouds
  const tankPoly = smoothPoly([
    [-12, 37.5, 4],
    [25, 36.5, 5],
    [32, 46, 7],
    [14, 56, 11],
    [-6, 51, 8],
  ], 6);

  // Sharp upswept modern split sport tail
  const tailPoly = smoothPoly([
    [-58, 45, 3],
    [-34, 37, 4],
    [-6, 36.5, 3],
    [-6, 41.5, 3],
    [-25, 44, 5],
    [-55, 51, 4],
  ], 5);

  // Aggressive angled compact LED streetfighter headlamp mask + flyscreen
  const cowlPoly = smoothPoly([
    [32, 40, 3],
    [42, 42.5, 3],
    [39, 54.5, 5],
    [30, 56, 4],
  ], 5);

  // Inverted modern USD front fork tubes
  const forkPoly: Plane[] = [[xF - 2.4, wz], [xF + 2.4, wz], [29, 57], [24.2, 57]];

  // Compact modern stubby under-slung exhaust
  const mufflerPoly = smoothPoly([[-32, 20, 2], [-9, 15.5, 2], [-8, 20.5, 2], [-30, 25.5, 2.5]], 4);

  // Sleek angled LED DRL lamp face on front of cowl
  const ledFace = quad3([40.6, -4.6, 42.8], [40.6, 4.6, 42.8], [39.3, 3.8, 48.8], [39.3, -3.8, 48.8]);

  const tankHighlight = planePoly(FY, 10.1, smoothPoly([[-6, 39.5, 3], [22, 40, 4], [14, 53, 6], [-4, 49, 4]], 4), P, true);

  return {
    id: "moto",
    label: "Moto",
    usesCenterTrack: true,
    halo: haloOf({ x: -62, y: -14, w: 124, d: 28, r: 14 }, 0.3, 2, P),
    farWheels: [rearWheel],
    underbody: [{ paths: prismOf(FY, bellyPan, -7.2, 7.2, P), tone: "mid", crease: "none", zone: "engine" }],
    farAccessories: [
      { paths: prismOf(FY, forkPoly, -6.4, -3.6, P), tone: "mid", crease: "none" },
      { paths: slabOf({ x: 20, y: -20, w: 3.6, d: 12, r: 1.5 }, 55.5, 3.2, P, 3), tone: "mid", crease: "none" },
    ],
    bodyBack: [
      { paths: prismOf(FY, swingarm, 4.7, 6.8, P), tone: "mid", crease: "none" },
    ],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, enginePoly, -8, 8, P), tone: "mid", crease: "faint", zone: "engine" },
      { paths: prismOf(FY, tailPoly, -7.2, 7.2, P), tone: "hi", crease: "lo", zone: "paint" },
      { paths: prismOf(FY, tankPoly, -10, 10, P), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: 21, y: -14, w: 3.2, d: 28, r: 1.4 }, 55.8, 2.8, P, 3), tone: "hi", crease: "none" },
      { paths: prismOf(FY, cowlPoly, -5.8, 5.8, P), tone: "hi", crease: "lo", zone: "electric" },
    ],
    grilleFill: "",
    wheelArches: [],
    bodyLines: [
      { d: segment([-3, 8.1, 27], [17, 8.1, 29], P), tone: "mid", zone: "engine", free: true },
      { d: segment([-2, 8.1, 31], [18, 8.1, 33], P), tone: "mid", zone: "engine", free: true },
    ],
    cabin: [],
    cabinGlass: [],
    cabinLines: [],
    roofAccessories: [],
    nearAccessories: [
      { paths: prismOf(FY, mufflerPoly, 5.8, 10.6, P), tone: "mid", crease: "faint", zone: "engine" },
      { paths: slabOf({ x: 20, y: 8, w: 3.6, d: 12, r: 1.5 }, 55.5, 3.2, P, 3), tone: "hi", crease: "none" },
    ],
    nearWheels: [frontWheel],
    frontOverlay: [
      { paths: prismOf(FY, forkPoly, 3.6, 6.4, P), tone: "hi", crease: "none", zone: "suspension" },
      { paths: prismOf(FY, smoothPoly([[32, 38, 2], [53, 36.5, 3], [52, 41.5, 3], [34, 42.5, 2]], 4), -5, 5, P), tone: "hi", crease: "none" },
    ],
    headlightGlows: [ledFace],
    hoodHighlight: tankHighlight,
    washSheen: tankHighlight,
    washSparkles: [at([10, 0, 59]), at([-36, 4, 53]), at([42, 6, 46])],
    obdPort: [-14, 6, 39],
    engineAnchor: [4, 0, 28],
  };
}

// ============================================================
// 5. FURGONETA (Modern 2025 Aero Van — Transit Custom / Sprinter / Staria)
// ============================================================
function buildVan(): VehicleGeometry {
  const r = 15.5;
  const wz = WHEEL_BASE_Z + r;
  const xR = -51;
  const xF = 53;
  const halfW = 34;

  // Smooth aerodynamic bullet-nose modern high-roof van silhouette!
  const vanPoly = smoothPoly([
    [-82, 16, 5],
    [-77, 12, 3],
    [75, 12, 4],
    [85, 18.5, 6],
    [83, 33, 9],
    [68, 41, 12],
    [41, 69, 18],
    [-75, 69, 11],
    [-83, 62, 6],
  ], 7);

  const front = modernFascia(84.5, 80.5, halfW - 2, 18.5, 34, { slats: 3, slimLamp: true });
  const ws = slopedWindshield(68, 41, 43, 67.5, halfW - 2);

  // Modern drop-beltline flush cab window (Sprinter / Transit Custom style!)
  const cabWin = planePoly(
    FY,
    halfW + 0.1,
    smoothPoly([
      [27, 42.5, 3],
      [63, 40.5, 4],
      [43, 64.5, 7],
      [27, 64.5, 4],
    ], 5),
    P,
    true,
  );

  // Clean modern flush side lines + subtle sliding door track
  const vanSideLines = joinPaths([
    segment([24, halfW, 12.2], [24, halfW, 68.5], P),
    segment([-26, halfW, 12.2], [-26, halfW, 68.5], P),
    segment([-81, halfW, 38], [-26, halfW, 38], P),
    segment([-81, halfW, 25], [82, halfW, 24], P),
    planePoly(FY, halfW + 0.1, smoothPoly([[-22, 43, 3], [20, 43, 3], [20, 64, 3], [-22, 64, 3]], 3), P, true),
    planePoly(FY, halfW + 0.1, smoothPoly([[-75, 43, 3], [-31, 43, 3], [-31, 64, 3], [-75, 64, 3]], 3), P, true),
  ]);

  const hoodPanel = planOutline({ x: 69, y: -25, w: 12, d: 50, r: 4 }, 37.5, P, 4);
  const washSheen = planOutline({ x: -70, y: -25, w: 106, d: 50, r: 6 }, 69.2, P, 5);

  return {
    id: "furgoneta",
    label: "Furgoneta",
    halo: haloOf({ x: -83, y: -34, w: 168, d: 68, r: 15 }, 0.3, 2, P),
    farWheels: [
      buildModernWheel(xR, -halfW - 1.5, -halfW + 10.5, wz, r, 5, false, false),
      buildModernWheel(xF, -halfW - 1.5, -halfW + 10.5, wz, r, 5, false, false),
    ],
    underbody: [
      { paths: slabOf({ x: 70, y: -31, w: 15, d: 62, r: 5 }, 10.8, 2.6, P, 4), tone: "mid", crease: "none" },
    ],
    farAccessories: modernMirror(49, -halfW, 43, -1),
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, vanPoly, -halfW, halfW, P), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFill: front.grilleFill,
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 3.0, 12.2),
      wheelArchCutout(xF, halfW, wz, r + 3.0, 12.2),
    ],
    bodyLines: [
      { d: vanSideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: cabWin, zone: "ac" },
    ],
    cabinLines: [],
    roofAccessories: [
      // Sleek low-profile integrated aero commercial roof rails + 2 bars
      { paths: slabOf({ x: -68, y: -27, w: 98, d: 2.2, r: 1 }, 70.6, 1.8, P, 2), tone: "mid", crease: "none" },
      { paths: slabOf({ x: -56, y: -27, w: 3.2, d: 54, r: 1 }, 69, 2.0, P, 2), tone: "mid", crease: "none" },
      { paths: slabOf({ x: 14, y: -27, w: 3.2, d: 54, r: 1 }, 69, 2.0, P, 2), tone: "mid", crease: "none" },
      { paths: slabOf({ x: -68, y: 24.8, w: 98, d: 2.2, r: 1 }, 70.6, 1.8, P, 2), tone: "hi", crease: "none" },
    ],
    nearAccessories: modernMirror(49, halfW, 43, 1),
    nearWheels: [
      buildModernWheel(xR, halfW - 10.5, halfW + 2.0, wz, r, 5, true, false),
      buildModernWheel(xF, halfW - 10.5, halfW + 2.0, wz, r, 5, true, false),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [at([-42, -10, 74]), at([6, 14, 74]), at([58, 12, 46])],
    obdPort: [52, halfW - 4, 43],
    engineAnchor: [73, 0, 35],
  };
}

export const VEHICLE_GEOMETRIES: Record<VehicleIconKey, VehicleGeometry> = {
  auto: buildSedan(),
  suv: buildSUV(),
  camioneta: buildPickup(),
  moto: buildMoto(),
  furgoneta: buildVan(),
};
