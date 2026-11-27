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
  type Projection,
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
import { FY, P, WHEEL_BASE_Z } from "./view";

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
  grilleFills: string[];
  trimFills: string[];
  wheelArches: string[];
  wheelArchLips: string[];
  wheelPortals: string[];
  bodyLines: LineLayer[];
  cabin: SolidLayer[];
  cabinGlass: Array<{ d: string; zone?: "ac" | "cabin" }>;
  cabinLines: LineLayer[];
  roofAccessories: SolidLayer[];
  nearAccessories: SolidLayer[];
  nearWheels: WheelArt[];
  frontOverlay: SolidLayer[];
  headlightGlows: string[];
  taillightGlows: string[];
  hoodHighlight: string;
  washSheen: string;
  washSparkles: Flat[];
  obdPort: Point3;
  engineAnchor: Point3;
}

type CurveVertex = [number, number, number?];

/** Smoothly rounds corners of any convex 2D (X, Z) profile */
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

/** Curved wheel-arch recess on the near (+Y) body side */
function wheelArchCutout(
  wx: number,
  halfW: number,
  wz: number,
  archR: number,
  zSill: number,
  proj: Projection,
  squared = false,
): string {
  const pts: Plane[] = [];
  if (squared) {
    pts.push(
      [wx + archR, zSill],
      [wx + archR * 0.9, wz + archR * 0.72],
      [wx + archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.9, wz + archR * 0.72],
      [wx - archR, zSill],
    );
  } else {
    const count = 18;
    for (let i = 0; i <= count; i++) {
      const ang = (i / count) * Math.PI;
      const px = wx + Math.cos(ang) * archR;
      const pz = Math.max(zSill, wz + Math.sin(ang) * archR);
      pts.push([px, pz]);
    }
    pts.push([wx - archR, zSill], [wx + archR, zSill]);
  }
  return planePoly(FY, halfW + 0.08, pts, proj, true);
}

/** Upper fender lip arc drawn cleanly over the clipped wheel */
function wheelArchLip(
  wx: number,
  halfW: number,
  wz: number,
  archR: number,
  zSill: number,
  proj: Projection,
  squared = false,
): string {
  const pts: Plane[] = [];
  if (squared) {
    pts.push(
      [wx + archR, zSill],
      [wx + archR * 0.9, wz + archR * 0.72],
      [wx + archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.9, wz + archR * 0.72],
      [wx - archR, zSill],
    );
  } else {
    const count = 18;
    for (let i = 0; i <= count; i++) {
      const ang = (i / count) * Math.PI;
      pts.push([wx + Math.cos(ang) * archR, Math.max(zSill, wz + Math.sin(ang) * archR)]);
    }
  }
  return planePoly(FY, halfW + 0.12, pts, proj, false);
}

/** Clipping portal extending from ground up through the fender arch */
function wheelWellPortal(
  wx: number,
  halfW: number,
  wz: number,
  archR: number,
  zSill: number,
  proj: Projection,
  squared = false,
): string {
  const pts: Plane[] = [];
  if (squared) {
    pts.push(
      [wx + archR, zSill],
      [wx + archR * 0.9, wz + archR * 0.72],
      [wx + archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.56, wz + archR * 0.96],
      [wx - archR * 0.9, wz + archR * 0.72],
      [wx - archR, zSill],
    );
  } else {
    const count = 18;
    for (let i = 0; i <= count; i++) {
      const ang = (i / count) * Math.PI;
      pts.push([wx + Math.cos(ang) * archR, Math.max(zSill, wz + Math.sin(ang) * archR)]);
    }
  }
  pts.push([wx - archR, -1.5], [wx + archR, -1.5]);
  return planePoly(FY, halfW + 0.8, pts, proj, true);
}

/** Dark fender flare band wrapping around a wheel arch (crossover SUV look) */
function fenderFlare(wx: number, halfW: number, wz: number, rIn: number, rOut: number, zSill: number, proj: Projection): string {
  const pts: Plane[] = [];
  const count = 16;
  for (let i = 0; i <= count; i++) {
    const ang = (i / count) * Math.PI;
    pts.push([wx + Math.cos(ang) * rOut, Math.max(zSill, wz + Math.sin(ang) * rOut)]);
  }
  for (let i = count; i >= 0; i--) {
    const ang = (i / count) * Math.PI;
    pts.push([wx + Math.cos(ang) * rIn, Math.max(zSill, wz + Math.sin(ang) * rIn)]);
  }
  return planePoly(FY, halfW + 0.06, pts, proj, true);
}

/** Modern sport alloy wheel (chamfered tire + large alloy rim + twin-5-spoke + brake caliper) */
function buildModernWheel(
  wx: number,
  y0: number,
  y1: number,
  wz: number,
  r: number,
  spokeCount: number,
  showFace: boolean,
  proj: Projection,
  lowProfile = true,
): WheelArt {
  const F = frameOf([wx, 0, wz], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const ch = Math.min(1.6, (y1 - y0) * 0.18);
  const tire = solidOf(
    [
      [y0, r - ch],
      [y0 + ch, r],
      [y1 - ch, r],
      [y1, r - ch],
    ],
    F,
    proj,
    { steps: 32 },
  );

  if (!showFace) {
    return {
      tire,
      rimOuter: "",
      spokes: "",
      hub: disc(y0, y0 + 0.5, 0.5, F, proj, { steps: 10 }),
      caliper: "",
    };
  }

  const faceY = y1;
  const rimR = r * (lowProfile ? 0.72 : 0.62);
  const rimOuter = circleOf(F, faceY, rimR, proj, 28);
  const spokes = joinPaths([
    spokesOf(F, faceY, r * 0.2, rimR, spokeCount, proj, { phase: 0.2 }),
    spokesOf(F, faceY, r * 0.2, rimR, spokeCount, proj, { phase: 0.42 }),
  ]);
  const hub = disc(faceY - 0.3, faceY + 0.9, r * 0.21, F, proj, { steps: 16 });

  const calPts: Flat[] = [];
  for (let i = 0; i <= 7; i++) {
    const t = -0.52 + (i / 7) * 1.04;
    calPts.push(iso(pointOf(F, faceY + 0.08, rimR * 0.78, t), proj));
  }
  for (let i = 7; i >= 0; i--) {
    const t = -0.52 + (i / 7) * 1.04;
    calPts.push(iso(pointOf(F, faceY + 0.08, rimR * 0.52, t), proj));
  }
  const caliper = pathOf(calPts, true);

  return { tire, rimOuter, spokes, hub, caliper };
}

function quad3(a: Point3, b: Point3, c: Point3, d: Point3, proj: Projection): string {
  return pathOf([iso(a, proj), iso(b, proj), iso(c, proj), iso(d, proj)], true);
}

/** Hexagonal / modern automotive front fascia with grille, optional lower vents, and swept LED headlamps */
function modernFascia(
  xBot: number,
  xTop: number,
  halfW: number,
  zBot: number,
  zTop: number,
  proj: Projection,
  {
    slats = 3,
    slimLamp = true,
    wideGrille = false,
    lowerVents = false,
  } = {},
): { grilleFills: string[]; grilleLines: string; lights: [string, string] } {
  const xAt = (z: number) => xBot + ((xTop - xBot) * (z - zBot)) / (zTop - zBot || 1);

  const gTopW = halfW * (wideGrille ? 0.62 : 0.48);
  const gMidW = halfW * (wideGrille ? 0.64 : 0.52);
  const gBotW = halfW * (wideGrille ? 0.56 : 0.38);
  const zg0 = zBot + 0.9;
  const zgMid = zBot + (zTop - zBot) * 0.58;
  const zg1 = zTop - 1.2;

  const grilleMain = pathOf(
    [
      iso([xAt(zg0), -gBotW, zg0], proj),
      iso([xAt(zg0), gBotW, zg0], proj),
      iso([xAt(zgMid), gMidW, zgMid], proj),
      iso([xAt(zg1), gTopW, zg1], proj),
      iso([xAt(zg1), -gTopW, zg1], proj),
      iso([xAt(zgMid), -gMidW, zgMid], proj),
    ],
    true,
  );

  const grilleFills = [grilleMain];
  if (lowerVents) {
    const vIn = gBotW + 2.2;
    const vOut = halfW - 2.6;
    const vz0 = zBot + 1.0;
    const vz1 = zBot + (zTop - zBot) * 0.42;
    grilleFills.push(
      quad3([xAt(vz0), -vOut, vz0], [xAt(vz0), -vIn, vz0], [xAt(vz1), -vIn, vz1], [xAt(vz1), -vOut, vz1], proj),
      quad3([xAt(vz0), vIn, vz0], [xAt(vz0), vOut, vz0], [xAt(vz1), vOut, vz1], [xAt(vz1), vIn, vz1], proj),
    );
  }

  const gLines: string[] = [];
  for (let i = 1; i <= slats; i++) {
    const f = i / (slats + 1);
    const z = zg0 + (zg1 - zg0) * f;
    const w = gBotW + (gTopW - gBotW) * f;
    const xz = xAt(z);
    gLines.push(segment([xz, -w, z], [xz, w, z], proj));
  }

  const lIn = gTopW + 1.4;
  const lOut = halfW - 1.8;
  const lampH = slimLamp ? 2.9 : 4.2;
  const zlIn0 = zTop - lampH - 0.5;
  const zlIn1 = zTop - 0.6;
  const zlOut0 = zTop - lampH + 0.5;
  const zlOut1 = zTop + 0.2;

  const lightL = quad3(
    [xAt(zlOut0), -lOut, zlOut0],
    [xAt(zlIn0), -lIn, zlIn0],
    [xAt(zlIn1), -lIn, zlIn1],
    [xAt(zlOut1), -lOut, zlOut1],
    proj,
  );
  const lightR = quad3(
    [xAt(zlIn0), lIn, zlIn0],
    [xAt(zlOut0), lOut, zlOut0],
    [xAt(zlOut1), lOut, zlOut1],
    [xAt(zlIn1), lIn, zlIn1],
    proj,
  );

  return { grilleFills, grilleLines: joinPaths(gLines), lights: [lightL, lightR] };
}

/** Flush panoramic sloped windshield quad */
function slopedWindshield(xBot: number, zBot: number, xTop: number, zTop: number, halfW: number, proj: Projection): string {
  const t0 = 0.08;
  const t1 = 0.91;
  const w = halfW - 2.4;
  const xb = xBot + (xTop - xBot) * t0;
  const zb = zBot + (zTop - zBot) * t0;
  const xt = xBot + (xTop - xBot) * t1;
  const zt = zBot + (zTop - zBot) * t1;
  return quad3([xb, -w, zb], [xb, w, zb], [xt, w - 1.5, zt], [xt, -(w - 1.5), zt], proj);
}

/** Sleek aerodynamic wing mirror */
function modernMirror(x: number, halfW: number, z: number, side: -1 | 1, proj: Projection, tall = false): SolidLayer[] {
  const capY = side > 0 ? halfW + 1.1 : -halfW - (tall ? 6.6 : 6.2);
  const w = tall ? 5.5 : 5.1;
  const h = tall ? 6.6 : 3.5;
  const poly = smoothPoly([
    [x - 2.8, z],
    [x + 2.4, z + 0.4, 1.2],
    [x + 1.8, z + h, 1.4],
    [x - 2.6, z + h - 0.2, 1.2],
  ], 3);
  return [{ paths: prismOf(FY, poly, capY, capY + w, proj), tone: "hi", crease: "none" }];
}

// ============================================================
// 1. AUTO / SEDÁN (Ref: Audi A3 Modern 4-Door Executive Sedan)
// ============================================================
function buildSedan(proj: Projection): VehicleGeometry {
  const r = 14.5;
  const wz = WHEEL_BASE_Z + r;
  const xR = -48;
  const xF = 49;
  const halfW = 31;
  const cabW = 26;

  // Classic crisp 3-box modern sedan lower body with sculpted hood & short trunk deck
  const bodyPoly = smoothPoly([
    [-77, 13, 3.5],
    [-73, 9.5, 2.5],
    [73, 9.5, 3.5],
    [80, 14, 4],
    [77.5, 23, 5.5],
    [33, 28.5, 9],
    [-55, 29.5, 6],
    [-75, 28.8, 4.5],
    [-78, 23, 4],
  ], 6);

  // Clean 4-door sedan greenhouse (distinct rear deck behind C-pillar!)
  const cabPoly = smoothPoly([
    [-55, 29.0, 3],
    [34, 28.3, 3],
    [5, 48.2, 14],
    [-31, 48.2, 13],
  ], 7);

  const front = modernFascia(79.5, 75.5, halfW - 1.2, 12.8, 23.5, proj, {
    slats: 3,
    slimLamp: true,
    lowerVents: true,
  });
  const ws = slopedWindshield(33, 28.5, 6, 46.8, cabW, proj);

  // Sleek 4-door side window graphic (DLO) with subtle Hofmeister kink at C-pillar
  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-45, 31.2, 3],
      [26, 30.2, 2.5],
      [5, 45.4, 7],
      [-28, 45.4, 7],
    ], 5),
    proj,
    true,
  );
  const pillars = joinPaths([
    segment([-8, cabW + 0.14, 30.6], [-6, cabW + 0.14, 45.4], proj),
    segment([-34, cabW + 0.14, 31.0], [-28, cabW + 0.14, 45.2], proj),
  ]);

  // Crisp shoulder crease + door cut + subtle door handles
  const sideLines = joinPaths([
    segment([xR + r + 2.5, halfW, 24.4], [xF - r - 2.5, halfW, 22.8], proj),
    segment([-8, halfW, 9.6], [-8, halfW, 28.8], proj),
    segment([-20, halfW + 0.05, 25.4], [-14, halfW + 0.05, 25.2], proj),
    segment([8, halfW + 0.05, 24.8], [14, halfW + 0.05, 24.6], proj),
  ]);

  const rearLamp = planePoly(FY, halfW + 0.08, [[-76, 23.5], [-68, 24.5], [-68, 27.6], [-76.5, 27.2]], proj, true);
  const hoodPanel = planOutline({ x: 38, y: -23, w: 34, d: 46, r: 6 }, 26.8, proj, 5);
  const washSheen = planOutline({ x: -28, y: -19, w: 32, d: 38, r: 6 }, 48.5, proj, 5);

  return {
    id: "auto",
    label: "Auto / Sedán",
    halo: haloOf({ x: -78, y: -31, w: 158, d: 62, r: 16 }, 0.3, 2, proj),
    farWheels: [
      buildModernWheel(xR, -halfW - 0.4, -halfW + 10, wz, r, 5, false, proj),
      buildModernWheel(xF, -halfW - 0.4, -halfW + 10, wz, r, 5, false, proj),
    ],
    underbody: [
      { paths: slabOf({ x: 64, y: -29, w: 16.5, d: 58, r: 5 }, 8.6, 2.0, proj, 4), tone: "lo", crease: "none" },
    ],
    farAccessories: modernMirror(17, halfW, 29, -1, proj),
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, bodyPoly, -halfW, halfW, proj), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFills: front.grilleFills,
    trimFills: [],
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 2.6, 9.6, proj),
      wheelArchCutout(xF, halfW, wz, r + 2.6, 9.6, proj),
    ],
    wheelArchLips: [
      wheelArchLip(xR, halfW, wz, r + 2.6, 9.6, proj),
      wheelArchLip(xF, halfW, wz, r + 2.6, 9.6, proj),
    ],
    wheelPortals: [
      wheelWellPortal(xR, halfW, wz, r + 2.6, 9.6, proj),
      wheelWellPortal(xF, halfW, wz, r + 2.6, 9.6, proj),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, proj), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: pillars, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, [[-34, 47.4], [-26, 47.6], [-32, 51.4]], -1.0, 1.0, proj), tone: "mid", crease: "none" },
    ],
    nearAccessories: modernMirror(17, halfW, 29, 1, proj),
    nearWheels: [
      buildModernWheel(xR, halfW - 10, halfW + 0.5, wz, r, 5, true, proj),
      buildModernWheel(xF, halfW - 10, halfW + 0.5, wz, r, 5, true, proj),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    taillightGlows: [rearLamp],
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [iso([-16, -8, 51], proj), iso([12, 14, 50], proj), iso([52, 12, 30], proj)],
    obdPort: [22, halfW - 4, 31],
    engineAnchor: [54, 0, 27],
  };
}

// ============================================================
// 2. SUV / 4x4 (Ref: Athletic Crossover — Encore GX / Sportage)
// ============================================================
function buildSUV(proj: Projection): VehicleGeometry {
  const r = 16;
  const wz = WHEEL_BASE_Z + r;
  const xR = -48;
  const xF = 48;
  const halfW = 33;
  const cabW = 28.5;

  const bodyPoly = smoothPoly([
    [-77, 17, 5],
    [-72, 13.2, 3],
    [72, 13.2, 4],
    [80, 18.5, 5],
    [77, 30.5, 7],
    [33, 35.2, 10],
    [-75, 37, 6],
  ], 6);

  const cabPoly = smoothPoly([
    [-71, 36.0, 4],
    [34, 34.8, 4],
    [9, 58.6, 14],
    [-62, 57.2, 12],
  ], 6);

  // Integrated rear roof spoiler lip
  const spoilerPoly = smoothPoly([
    [-67, 55.8, 1.2],
    [-55, 55.8, 1],
    [-55, 58.4, 1.2],
    [-68, 57.8, 1.2],
  ], 3);

  const front = modernFascia(79.5, 75, halfW - 1.5, 18.5, 31.8, proj, {
    slats: 3,
    slimLamp: true,
    lowerVents: true,
  });
  const ws = slopedWindshield(33, 35.0, 11, 57.2, cabW, proj);

  // Rising crossover side window graphic (DLO) with rear quarter-window kick
  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-60, 42.2, 3.5],
      [27, 37.4, 3],
      [10, 55.0, 7],
      [-52, 54.0, 7],
    ], 5),
    proj,
    true,
  );
  const suvPillars = joinPaths([
    segment([-3, cabW + 0.14, 39.2], [-2, cabW + 0.14, 54.8], proj),
    segment([-36, cabW + 0.14, 40.8], [-32, cabW + 0.14, 54.4], proj),
  ]);

  // Dark crossover protective rocker cladding + wheel arch flares (just like Image 2!)
  const rockerTrim = planePoly(
    FY,
    halfW + 0.06,
    [
      [xR + r + 3.6, 13.3],
      [xF - r - 3.6, 13.3],
      [xF - r - 3.6, 17.4],
      [xR + r + 3.6, 17.4],
    ],
    proj,
    true,
  );
  const rearFlare = fenderFlare(xR, halfW, wz, r + 2.8, r + 5.2, 13.3, proj);
  const frontFlare = fenderFlare(xF, halfW, wz, r + 2.8, r + 5.2, 13.3, proj);
  const rearTailWrap = planePoly(
    FY,
    halfW + 0.08,
    [[-76, 33.2], [-66, 34.4], [-66, 38.4], [-75.5, 37.8]],
    proj,
    true,
  );

  const sideLines = joinPaths([
    segment([xR + r + 4.5, halfW, 30.2], [xF - r - 4.5, halfW, 28.0], proj),
    segment([-4, halfW, 17.4], [-4, halfW, 35.6], proj),
    segment([-18, halfW + 0.05, 31.6], [-12, halfW + 0.05, 31.4], proj),
    segment([8, halfW + 0.05, 30.8], [14, halfW + 0.05, 30.6], proj),
  ]);

  const hoodPanel = planOutline({ x: 37, y: -25, w: 35, d: 50, r: 6 }, 33.8, proj, 5);
  const washSheen = planOutline({ x: -50, y: -21, w: 54, d: 42, r: 6 }, 59.0, proj, 5);

  return {
    id: "suv",
    label: "SUV / 4x4",
    halo: haloOf({ x: -78, y: -33, w: 158, d: 66, r: 16 }, 0.3, 2, proj),
    farWheels: [
      buildModernWheel(xR, -halfW - 0.4, -halfW + 11.5, wz, r, 5, false, proj),
      buildModernWheel(xF, -halfW - 0.4, -halfW + 11.5, wz, r, 5, false, proj),
    ],
    underbody: [
      { paths: slabOf({ x: 64, y: -30, w: 16, d: 60, r: 5 }, 11.8, 2.8, proj, 4), tone: "mid", crease: "none" },
    ],
    farAccessories: [
      ...modernMirror(19, halfW, 35.6, -1, proj),
      { paths: slabOf({ x: -55, y: -24.5, w: 60, d: 2.2, r: 1 }, 58.4, 1.6, proj, 2), tone: "mid", crease: "none" },
    ],
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, bodyPoly, -halfW, halfW, proj), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFills: front.grilleFills,
    trimFills: [rockerTrim, rearFlare, frontFlare],
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 2.8, 13.3, proj),
      wheelArchCutout(xF, halfW, wz, r + 2.8, 13.3, proj),
    ],
    wheelArchLips: [
      wheelArchLip(xR, halfW, wz, r + 2.8, 13.3, proj),
      wheelArchLip(xF, halfW, wz, r + 2.8, 13.3, proj),
    ],
    wheelPortals: [
      wheelWellPortal(xR, halfW, wz, r + 2.8, 13.3, proj),
      wheelWellPortal(xF, halfW, wz, r + 2.8, 13.3, proj),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, proj), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: suvPillars, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, spoilerPoly, -cabW + 2, cabW - 2, proj), tone: "hi", crease: "none" },
      { paths: slabOf({ x: -55, y: 22.3, w: 60, d: 2.2, r: 1 }, 58.4, 1.6, proj, 2), tone: "hi", crease: "none" },
      // Sleek rear angled roof whip/fin antenna
      { paths: prismOf(FY, [[-48, 57.6], [-45.5, 57.6], [-52, 65.5], [-53.5, 65.0]], -0.7, 0.7, proj), tone: "mid", crease: "none" },
    ],
    nearAccessories: modernMirror(19, halfW, 35.6, 1, proj),
    nearWheels: [
      buildModernWheel(xR, halfW - 11.5, halfW + 0.5, wz, r, 5, true, proj),
      buildModernWheel(xF, halfW - 11.5, halfW + 0.5, wz, r, 5, true, proj),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    taillightGlows: [rearTailWrap],
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [iso([-36, -12, 63], proj), iso([2, 16, 63], proj), iso([54, 14, 38], proj)],
    obdPort: [24, halfW - 4, 38],
    engineAnchor: [55, 0, 34],
  };
}

// ============================================================
// 3. CAMIONETA (Ref: Modern Silverado / Hilux Clean Upright Pickup)
// ============================================================
function buildPickup(proj: Projection): VehicleGeometry {
  const r = 16.5;
  const wz = WHEEL_BASE_Z + r;
  const xR = -52;
  const xF = 54;
  const halfW = 33.5;
  const cabW = 29;

  // Bold upright muscular front hood & cab lower body (Silverado style)
  const frontBodyPoly = smoothPoly([
    [-16, 14],
    [78, 14, 3],
    [84, 19, 3.5],
    [83.5, 35, 4.5],
    [36, 37.2, 7],
    [-16, 37.2],
  ], 5);

  // Crisp pickup cab greenhouse
  const cabPoly = smoothPoly([
    [-15, 37, 2],
    [36, 36.8, 3],
    [15, 61.2, 9],
    [-13.5, 61.2, 6],
  ], 6);

  // Wide upright two-tier pickup grille + bold front lamps
  const front = modernFascia(83.8, 82.8, halfW - 1.5, 20.5, 35.2, proj, {
    slats: 2,
    slimLamp: false,
    wideGrille: true,
  });
  const ws = slopedWindshield(35, 37.0, 17, 59.8, cabW, proj);

  const dloGlass = planePoly(
    FY,
    cabW + 0.1,
    smoothPoly([
      [-10, 40.0, 2.5],
      [29, 39.2, 2.5],
      [16, 57.6, 5],
      [-9, 57.6, 4],
    ], 5),
    proj,
    true,
  );
  const cabPillar = segment([8, cabW + 0.14, 39.6], [8.5, cabW + 0.14, 57.6], proj);

  const bedRibs = joinPaths([-16, 0, 16].map((y) => lineOnTop([-80, y], [-18, y], 20.0, proj)));
  const rearTailWrap = planePoly(
    FY,
    halfW + 0.08,
    [[-83.5, 24], [-78.5, 24], [-78.5, 35.5], [-83.5, 35.5]],
    proj,
    true,
  );

  const sideLines = joinPaths([
    segment([-82, halfW, 30.2], [82, halfW, 29.8], proj),
    segment([8, halfW, 14.2], [8, halfW, 37.0], proj),
    segment([-16, halfW, 14.2], [-16, halfW, 37.0], proj),
    segment([-4, halfW + 0.05, 32.0], [2, halfW + 0.05, 32.0], proj),
  ]);

  const hoodPanel = planOutline({ x: 40, y: -25, w: 39, d: 50, r: 5 }, 36.2, proj, 5);
  const washSheen = planOutline({ x: -10, y: -20, w: 25, d: 40, r: 5 }, 61.4, proj, 5);

  return {
    id: "camioneta",
    label: "Camioneta",
    halo: haloOf({ x: -84, y: -33.5, w: 171, d: 67, r: 12 }, 0.3, 2, proj),
    farWheels: [
      buildModernWheel(xR, -halfW - 0.4, -halfW + 11.5, wz, r, 5, false, proj, false),
      buildModernWheel(xF, -halfW - 0.4, -halfW + 11.5, wz, r, 5, false, proj, false),
    ],
    underbody: [
      // Rear bumper + bold protruding chrome-style front pickup bumper
      { paths: slabOf({ x: -86, y: -32.5, w: 6.5, d: 65, r: 2.5 }, 13.2, 6.2, proj, 3), tone: "mid", crease: "none" },
      { paths: slabOf({ x: 74, y: -33, w: 12.5, d: 66, r: 3.5 }, 12.6, 7.6, proj, 4), tone: "hi", crease: "faint" },
    ],
    farAccessories: modernMirror(23, halfW, 38, -1, proj),
    bodyBack: [
      // Clean open pickup cargo bed (tailgate, far wall, ribbed bed floor — no bulky sport bar!)
      { paths: slabOf({ x: -84, y: -halfW, w: 5.2, d: halfW * 2, r: 2 }, 14.2, 23.0, proj, 3), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -83, y: -halfW, w: 67, d: 5.2, r: 2 }, 14.2, 23.0, proj, 3), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -80, y: -halfW + 4.8, w: 64, d: (halfW - 4.8) * 2, r: 1 }, 14.2, 5.8, proj, 2), tone: "lo", crease: "none" },
    ],
    bodyBackLines: [{ d: bedRibs, tone: "lo" }],
    bodyMain: [
      { paths: prismOf(FY, frontBodyPoly, -halfW, halfW, proj), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: -83, y: halfW - 5.2, w: 67, d: 5.2, r: 2 }, 14.2, 23.0, proj, 3), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFills: front.grilleFills,
    trimFills: [],
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 3.2, 14.2, proj, true),
      wheelArchCutout(xF, halfW, wz, r + 3.2, 14.2, proj, true),
    ],
    wheelArchLips: [
      wheelArchLip(xR, halfW, wz, r + 3.2, 14.2, proj, true),
      wheelArchLip(xF, halfW, wz, r + 3.2, 14.2, proj, true),
    ],
    wheelPortals: [
      wheelWellPortal(xR, halfW, wz, r + 3.2, 14.2, proj, true),
      wheelWellPortal(xF, halfW, wz, r + 3.2, 14.2, proj, true),
    ],
    bodyLines: [
      { d: sideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [
      { paths: prismOf(FY, cabPoly, -cabW, cabW, proj), tone: "hi", crease: "lo", zone: "cabin" },
    ],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: dloGlass, zone: "ac" },
    ],
    cabinLines: [{ d: cabPillar, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, [[7, 60.8], [13, 60.8], [9, 63.8]], -1.0, 1.0, proj), tone: "mid", crease: "none" },
    ],
    nearAccessories: modernMirror(23, halfW, 38, 1, proj),
    nearWheels: [
      buildModernWheel(xR, halfW - 11.5, halfW + 0.5, wz, r, 5, true, proj, false),
      buildModernWheel(xF, halfW - 11.5, halfW + 0.5, wz, r, 5, true, proj, false),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    taillightGlows: [rearTailWrap],
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [iso([-2, -10, 64], proj), iso([14, 15, 63], proj), iso([60, 12, 40], proj)],
    obdPort: [30, halfW - 4, 39],
    engineAnchor: [60, 0, 36],
  };
}

// ============================================================
// 4. MOTO (Modern Naked Streetfighter)
// ============================================================
function buildMoto(proj: Projection): VehicleGeometry {
  const r = 19;
  const wz = WHEEL_BASE_Z + 2 + r;
  const xR = -44;
  const xF = 44;

  const rearWheel = buildModernWheel(xR, -4.6, 4.6, wz, r, 5, true, proj, true);
  const frontWheel = buildModernWheel(xF, -3.8, 3.8, wz, r, 5, true, proj, true);

  const swingarm = smoothPoly([[xR - 2, wz - 2.2], [-8, 22], [-8, 27.5], [xR - 2, wz + 2.4]], 3);
  const bellyPan = smoothPoly([[-14, 14, 3], [19, 13.5, 4], [22, 22, 4], [-12, 24, 3]], 4);
  const enginePoly = smoothPoly([[-13, 19, 2], [17, 19, 2], [22, 34, 4], [4, 41, 4], [-11, 36, 3]], 4);

  const tankPoly = smoothPoly([
    [-12, 37.5, 4],
    [25, 36.5, 5],
    [32, 46, 7],
    [14, 56, 11],
    [-6, 51, 8],
  ], 6);

  const tailPoly = smoothPoly([
    [-58, 45, 3],
    [-34, 37, 4],
    [-6, 36.5, 3],
    [-6, 41.5, 3],
    [-25, 44, 5],
    [-55, 51, 4],
  ], 5);

  const cowlPoly = smoothPoly([
    [32, 40, 3],
    [42, 42.5, 3],
    [39, 54.5, 5],
    [30, 56, 4],
  ], 5);

  const forkPoly: Plane[] = [[xF - 2.4, wz], [xF + 2.4, wz], [29, 57], [24.2, 57]];
  const mufflerPoly = smoothPoly([[-32, 20, 2], [-9, 15.5, 2], [-8, 20.5, 2], [-30, 25.5, 2.5]], 4);

  const ledFace = quad3([40.6, -4.6, 42.8], [40.6, 4.6, 42.8], [39.3, 3.8, 48.8], [39.3, -3.8, 48.8], proj);
  const tankHighlight = planePoly(FY, 10.1, smoothPoly([[-6, 39.5, 3], [22, 40, 4], [14, 53, 6], [-4, 49, 4]], 4), proj, true);

  return {
    id: "moto",
    label: "Moto",
    usesCenterTrack: true,
    halo: haloOf({ x: -62, y: -14, w: 124, d: 28, r: 14 }, 0.3, 2, proj),
    farWheels: [rearWheel],
    underbody: [{ paths: prismOf(FY, bellyPan, -7.2, 7.2, proj), tone: "mid", crease: "none", zone: "engine" }],
    farAccessories: [
      { paths: prismOf(FY, forkPoly, -6.4, -3.6, proj), tone: "mid", crease: "none" },
      { paths: slabOf({ x: 20, y: -20, w: 3.6, d: 12, r: 1.5 }, 55.5, 3.2, proj, 3), tone: "mid", crease: "none" },
    ],
    bodyBack: [{ paths: prismOf(FY, swingarm, 4.7, 6.8, proj), tone: "mid", crease: "none" }],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, enginePoly, -8, 8, proj), tone: "mid", crease: "faint", zone: "engine" },
      { paths: prismOf(FY, tailPoly, -7.2, 7.2, proj), tone: "hi", crease: "lo", zone: "paint" },
      { paths: prismOf(FY, tankPoly, -10, 10, proj), tone: "hi", crease: "lo", zone: "paint" },
      { paths: slabOf({ x: 21, y: -14, w: 3.2, d: 28, r: 1.4 }, 55.8, 2.8, proj, 3), tone: "hi", crease: "none" },
      { paths: prismOf(FY, cowlPoly, -5.8, 5.8, proj), tone: "hi", crease: "lo", zone: "electric" },
    ],
    grilleFills: [],
    trimFills: [],
    wheelArches: [],
    wheelArchLips: [],
    wheelPortals: [],
    bodyLines: [
      { d: segment([-3, 8.1, 27], [17, 8.1, 29], proj), tone: "mid", zone: "engine", free: true },
      { d: segment([-2, 8.1, 31], [18, 8.1, 33], proj), tone: "mid", zone: "engine", free: true },
    ],
    cabin: [],
    cabinGlass: [],
    cabinLines: [],
    roofAccessories: [],
    nearAccessories: [
      { paths: prismOf(FY, mufflerPoly, 5.8, 10.6, proj), tone: "mid", crease: "faint", zone: "engine" },
      { paths: slabOf({ x: 20, y: 8, w: 3.6, d: 12, r: 1.5 }, 55.5, 3.2, proj, 3), tone: "hi", crease: "none" },
    ],
    nearWheels: [frontWheel],
    frontOverlay: [
      { paths: prismOf(FY, forkPoly, 3.6, 6.4, proj), tone: "hi", crease: "none", zone: "suspension" },
      { paths: prismOf(FY, smoothPoly([[32, 38, 2], [53, 36.5, 3], [52, 41.5, 3], [34, 42.5, 2]], 4), -5, 5, proj), tone: "hi", crease: "none" },
    ],
    headlightGlows: [ledFace],
    taillightGlows: [],
    hoodHighlight: tankHighlight,
    washSheen: tankHighlight,
    washSparkles: [iso([10, 0, 59], proj), iso([-36, 4, 53], proj), iso([42, 6, 46], proj)],
    obdPort: [-14, 6, 39],
    engineAnchor: [4, 0, 28],
  };
}

// ============================================================
// 5. FURGONETA (Ref: Modern Ford Transit Passenger/Cargo Van)
// ============================================================
function buildVan(proj: Projection): VehicleGeometry {
  const r = 15.5;
  const wz = WHEEL_BASE_Z + r;
  const xR = -52;
  const xF = 54;
  const halfW = 34;

  // Ford Transit cab-forward short-nose + tall long passenger roof silhouette
  const vanPoly = smoothPoly([
    [-82, 16, 4.5],
    [-77, 12.2, 3],
    [76, 12.2, 3.5],
    [85, 19, 5],
    [83, 34, 7],
    [66, 40.5, 10],
    [40, 69, 14],
    [-76, 69, 9],
    [-83, 62, 5],
  ], 7);

  const front = modernFascia(84.5, 81.2, halfW - 1.8, 18.8, 34.5, proj, {
    slats: 3,
    slimLamp: false,
    lowerVents: true,
  });
  const ws = slopedWindshield(66, 40.5, 42, 67.4, halfW - 2, proj);

  // Drop-beltline Transit cab door window + continuous flush long side passenger glass strip!
  const cabWin = planePoly(
    FY,
    halfW + 0.1,
    smoothPoly([
      [27, 41.5, 3],
      [62, 39.8, 4],
      [42, 64.2, 6],
      [27, 64.2, 3.5],
    ], 5),
    proj,
    true,
  );
  const passengerGlassBand = planePoly(
    FY,
    halfW + 0.1,
    smoothPoly([
      [-76, 43.2, 3],
      [19, 43.2, 3],
      [19, 64.2, 3],
      [-76, 64.2, 3],
    ], 4),
    proj,
    true,
  );
  const glassDividers = joinPaths([
    segment([-13, halfW + 0.14, 43.2], [-13, halfW + 0.14, 64.2], proj),
    segment([-45, halfW + 0.14, 43.2], [-45, halfW + 0.14, 64.2], proj),
  ]);

  // Iconic wide dark Transit lower protective body side molding between the wheels (Image 4!)
  const sideMolding = planePoly(
    FY,
    halfW + 0.06,
    [
      [xR + r + 3.4, 14.2],
      [xF - r - 3.4, 14.2],
      [xF - r - 3.4, 24.4],
      [xR + r + 3.4, 24.4],
    ],
    proj,
    true,
  );
  const rearMolding = planePoly(
    FY,
    halfW + 0.06,
    [
      [-81, 14.8],
      [xR - r - 3.4, 14.2],
      [xR - r - 3.4, 24.4],
      [-81, 24.4],
    ],
    proj,
    true,
  );

  const vanSideLines = joinPaths([
    segment([23, halfW, 12.4], [23, halfW, 68.5], proj),
    segment([-22, halfW, 12.4], [-22, halfW, 43.0], proj),
    segment([-81, halfW, 37.5], [-22, halfW, 37.5], proj),
    segment([29, halfW + 0.05, 36.5], [35, halfW + 0.05, 36.5], proj),
  ]);

  const hoodPanel = planOutline({ x: 67, y: -25, w: 14, d: 50, r: 4 }, 37.2, proj, 4);
  const washSheen = planOutline({ x: -70, y: -25, w: 106, d: 50, r: 6 }, 69.2, proj, 5);

  return {
    id: "furgoneta",
    label: "Furgoneta",
    halo: haloOf({ x: -83, y: -34, w: 168, d: 68, r: 15 }, 0.3, 2, proj),
    farWheels: [
      buildModernWheel(xR, -halfW - 0.4, -halfW + 10.5, wz, r, 5, false, proj, false),
      buildModernWheel(xF, -halfW - 0.4, -halfW + 10.5, wz, r, 5, false, proj, false),
    ],
    underbody: [
      { paths: slabOf({ x: 70, y: -32, w: 15.5, d: 64, r: 4.5 }, 11.2, 4.2, proj, 4), tone: "mid", crease: "none" },
    ],
    farAccessories: modernMirror(47, halfW, 41.5, -1, proj, true),
    bodyBack: [],
    bodyBackLines: [],
    bodyMain: [
      { paths: prismOf(FY, vanPoly, -halfW, halfW, proj), tone: "hi", crease: "lo", zone: "paint" },
    ],
    grilleFills: front.grilleFills,
    trimFills: [sideMolding, rearMolding],
    wheelArches: [
      wheelArchCutout(xR, halfW, wz, r + 3.0, 12.4, proj),
      wheelArchCutout(xF, halfW, wz, r + 3.0, 12.4, proj),
    ],
    wheelArchLips: [
      wheelArchLip(xR, halfW, wz, r + 3.0, 12.4, proj),
      wheelArchLip(xF, halfW, wz, r + 3.0, 12.4, proj),
    ],
    wheelPortals: [
      wheelWellPortal(xR, halfW, wz, r + 3.0, 12.4, proj),
      wheelWellPortal(xF, halfW, wz, r + 3.0, 12.4, proj),
    ],
    bodyLines: [
      { d: vanSideLines, tone: "mid", zone: "paint" },
      { d: front.grilleLines, tone: "hi", zone: "engine" },
    ],
    cabin: [],
    cabinGlass: [
      { d: ws, zone: "ac" },
      { d: cabWin, zone: "ac" },
      { d: passengerGlassBand, zone: "ac" },
    ],
    cabinLines: [{ d: glassDividers, tone: "hi" }],
    roofAccessories: [
      { paths: prismOf(FY, [[36, 68.5], [38, 68.5], [34, 75.5], [33, 75.2]], -0.6, 0.6, proj), tone: "mid", crease: "none" },
    ],
    nearAccessories: modernMirror(47, halfW, 41.5, 1, proj, true),
    nearWheels: [
      buildModernWheel(xR, halfW - 10.5, halfW + 0.5, wz, r, 5, true, proj, false),
      buildModernWheel(xF, halfW - 10.5, halfW + 0.5, wz, r, 5, true, proj, false),
    ],
    frontOverlay: [],
    headlightGlows: front.lights,
    taillightGlows: [],
    hoodHighlight: hoodPanel,
    washSheen,
    washSparkles: [iso([-42, -10, 74], proj), iso([6, 14, 74], proj), iso([58, 12, 46], proj)],
    obdPort: [52, halfW - 4, 43],
    engineAnchor: [73, 0, 35],
  };
}

export function buildVehicleGeometry(key: VehicleIconKey, proj: Projection = P): VehicleGeometry {
  switch (key) {
    case "auto":
      return buildSedan(proj);
    case "suv":
      return buildSUV(proj);
    case "camioneta":
      return buildPickup(proj);
    case "moto":
      return buildMoto(proj);
    case "furgoneta":
      return buildVan(proj);
  }
}

export const VEHICLE_GEOMETRIES: Record<VehicleIconKey, VehicleGeometry> = {
  auto: buildSedan(P),
  suv: buildSUV(P),
  camioneta: buildPickup(P),
  moto: buildMoto(P),
  furgoneta: buildVan(P),
};
