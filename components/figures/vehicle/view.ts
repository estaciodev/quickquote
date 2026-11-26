import { boxCorners, fitProjection, iso, translateAlong, type Flat, type Plan, type Point3, type Projection } from "@/components/iso/iso-kit";
import { frameOf } from "@/components/iso/lathe";

export const VIEW_WIDTH = 500;
export const VIEW_HEIGHT = 285;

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
  azimuth: 54,
  elevation: 24,
});

/** Frame for vehicle side profiles extruded along Y (u = +X vehicle length, v = +Z height, a = +Y width) */
export const FY = frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

export const at = (p: Point3): Flat => iso(p, P);

export const liftTransform = (dz: number): string => translateAlong(P, [0, 0, dz]);
