import {
  cylinder,
  depthOf,
  haloOf,
  insetPlan,
  joinPaths,
  lineOnTop,
  planOutline,
  slabOf,
  type Plan,
  type Projection,
  type SolidPaths,
} from "@/components/iso/iso-kit";
import { BAY_PLAN, P } from "./view";

// Clean minimal beveled plinth platform under the vehicle
const MOTO_TRACK: Plan = { x: -58, y: -6.5, w: 116, d: 13, r: 2 };
const MOTO_CHOCK: Plan = { x: 48, y: -5.5, w: 7, d: 11, r: 1.5 };

const RAW_JACKS: Array<{ x: number; y: number; side: "far" | "near" }> = [
  { x: -46, y: -22, side: "far" },
  { x: 46, y: -22, side: "far" },
  { x: -46, y: 22, side: "near" },
  { x: 46, y: 22, side: "near" },
];

export interface BaseArt {
  halo: string;
  slab: SolidPaths;
  groove: string;
  emptyGuide: string;
  emptyCross: string;
  rtvFrame: string;
  motoTrack: SolidPaths;
  motoChock: SolidPaths;
}

export function buildBaseArt(proj: Projection = P): BaseArt {
  return {
    halo: haloOf(BAY_PLAN, -9, 6, proj),
    slab: slabOf(BAY_PLAN, -6, 6, proj, 8, 1.0),
    groove: planOutline(insetPlan(BAY_PLAN, 5.5), 0, proj, 7),
    emptyGuide: planOutline({ x: -72, y: -29, w: 144, d: 58, r: 10 }, 0.4, proj, 6),
    emptyCross: joinPaths([
      lineOnTop([-12, 0], [12, 0], 0.4, proj),
      lineOnTop([0, -9], [0, 9], 0.4, proj),
    ]),
    rtvFrame: planOutline(insetPlan(BAY_PLAN, 3), 0.35, proj, 7),
    motoTrack: slabOf(MOTO_TRACK, 0, 2, proj, 3, 0.3),
    motoChock: slabOf(MOTO_CHOCK, 2, 8.5, proj, 2, 0.4),
  };
}

/** Builds sleek hydraulic lift cylinders rising from the plinth only when the vehicle is elevated */
export function buildLiftJacks(liftZ: number, proj: Projection = P): { far: SolidPaths[]; near: SolidPaths[] } {
  if (liftZ <= 0.4) return { far: [], near: [] };
  const h = Math.max(0.8, liftZ + 6);
  const sorted = [...RAW_JACKS].sort((a, b) => depthOf([a.x, a.y, 0], proj) - depthOf([b.x, b.y, 0], proj));
  const far: SolidPaths[] = [];
  const near: SolidPaths[] = [];
  for (const j of sorted) {
    const rod = cylinder(j.x, j.y, 3.0, 0, h, proj, 18);
    if (j.side === "far") far.push(rod);
    else near.push(rod);
  }
  return { far, near };
}
