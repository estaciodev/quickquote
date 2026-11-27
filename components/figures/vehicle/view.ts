import { boxCorners, fitProjection, iso, translateAlong, type Flat, type Plan, type Point3, type Projection } from "@/components/iso/iso-kit";
import { frameOf } from "@/components/iso/lathe";

export const VIEW_WIDTH = 500;
export const VIEW_HEIGHT = 285;

export const DEFAULT_AZIMUTH = 54;
export const DEFAULT_ELEVATION = 24;
/** Half-span in degrees: ±20° around 54° = 40° total smooth horizontal sweep ([34°, 74°]) */
export const MAX_AZIMUTH_DELTA = 20;

/** Sleek, tight-fitting plinth directly under the vehicle so the car fills ~80% of the frame */
export const BAY_PLAN: Plan = { x: -94, y: -42, w: 188, d: 84, r: 10 };

export const WHEEL_BASE_Z = 0; // Tires rest cleanly on top of the plinth (z = 0)

export const BAY_BOUNDS: Point3[] = [
  ...boxCorners(BAY_PLAN, -8, 76),
  [-86, -34, 78],
  [88, 34, 74],
];

export const P: Projection = fitProjection(BAY_BOUNDS, VIEW_WIDTH, VIEW_HEIGHT, {
  pad: 10,
  headroom: 4,
  azimuth: DEFAULT_AZIMUTH,
  elevation: DEFAULT_ELEVATION,
});

/** Returns a horizontal-orbit projection with locked origin, scale, and elevation */
export function makeProjection(azimuth: number = DEFAULT_AZIMUTH): Projection {
  return {
    origin: P.origin,
    scale: P.scale,
    azimuth,
    elevation: DEFAULT_ELEVATION,
  };
}

/** Frame for vehicle side profiles extruded along Y (u = +X vehicle length, v = +Z height, a = +Y width) */
export const FY = frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

export const at = (p: Point3, proj: Projection = P): Flat => iso(p, proj);

export const liftTransform = (dz: number, proj: Projection = P): string => translateAlong(proj, [0, 0, dz]);
