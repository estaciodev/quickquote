"use client";

import * as React from "react";
import "@/components/iso/iso.css";
import "./vehicle.css";
import { Dots, FaceText, IsoFigure, Line, Solid, Wire } from "@/components/iso/react/draw";
import { follow, spring, useLoop, type Spring } from "@/components/iso/react/live";
import { topMatrix } from "@/components/iso/iso-kit";
import type { VehicleIconKey } from "@/config/site.config";
import type { QuoteData } from "@/lib/quote";
import { buildBaseArt, buildLiftJacks } from "./bay";
import { buildVehicleGeometry, type SolidLayer, type WheelArt } from "./vehicles";
import {
  DEFAULT_AZIMUTH,
  MAX_AZIMUTH_DELTA,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  at,
  liftTransform,
  makeProjection,
} from "./view";

export interface VehicleAnatomyFigureProps {
  quote: QuoteData;
  hoveredVehicle?: VehicleIconKey | null;
  compact?: boolean;
}

const DRAG_THRESHOLD_PX = 5;
const DEG_PER_PX = 0.24;

function renderWheel(
  wheel: WheelArt,
  key: string,
  { brakesHot, tiresHot, near }: { brakesHot: boolean; tiresHot: boolean; near: boolean },
) {
  return (
    <g key={key}>
      <Solid paths={wheel.tire} tone="hi" crease="faint" className="vq-tire" lit={tiresHot} />
      {near && (
        <>
          <Line d={wheel.rimOuter} tone={tiresHot ? "lit" : "hi"} className={tiresHot ? "vq-rim-hot" : undefined} />
          {wheel.caliper && <path className="vq-caliper" data-hot={brakesHot ? "true" : "false"} d={wheel.caliper} />}
          <Line d={wheel.spokes} tone={tiresHot ? "lit" : "mid"} />
          <Solid paths={wheel.hub} tone="hi" crease="faint" />
        </>
      )}
    </g>
  );
}

function renderSolidLayer(
  layer: SolidLayer,
  key: string,
  activeZones: { engine: boolean; paint: boolean; electric: boolean; suspension: boolean },
) {
  const isLit =
    (layer.zone === "engine" && activeZones.engine) ||
    (layer.zone === "paint" && activeZones.paint) ||
    (layer.zone === "electric" && activeZones.electric) ||
    (layer.zone === "suspension" && activeZones.suspension);

  return (
    <Solid
      key={key}
      paths={layer.paths}
      tone={layer.tone}
      crease={layer.crease ?? "faint"}
      lit={isLit}
    />
  );
}

function SparkleStar({ cx, cy }: { cx: number; cy: number }) {
  const r = 4.6;
  const ir = 1.4;
  const d = `M${cx} ${cy - r} L${cx + ir} ${cy - ir} L${cx + r} ${cy} L${cx + ir} ${cy + ir} L${cx} ${cy + r} L${cx - ir} ${cy + ir} L${cx - r} ${cy} L${cx - ir} ${cy - ir} Z`;
  return <path className="vq-sparkle" d={d} />;
}

/** Subtle low-opacity intuitive hand gesture cue (replaces lift instruction text) */
function SubtleHandCue({ interacted }: { interacted: boolean }) {
  return (
    <span className="vq-hand-cue" data-interacted={interacted ? "true" : "false"} aria-hidden="true">
      <svg
        viewBox="0 0 32 24"
        width="28"
        height="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.5 9.5L2 12l2.5 2.5" strokeOpacity="0.65" />
        <path d="M27.5 9.5L30 12l-2.5 2.5" strokeOpacity="0.65" />
        <path d="M12.2 5.2a3.8 3.8 0 0 1 5.6 0" strokeOpacity="0.55" />
        <path d="M15 6.8v7.2" />
        <path d="M15 6.8a1.4 1.4 0 0 1 2.8 0v4.7" />
        <path d="M17.8 10.6a1.35 1.35 0 0 1 2.7 0v1.4" />
        <path d="M20.5 11.4a1.3 1.3 0 0 1 2.6 0v3.8c0 3.1-2.2 5.3-5.2 5.3h-1.8c-2.3 0-4.1-1.2-5.1-3.2l-1.3-2.6a1.35 1.35 0 0 1 2.3-1.4l1.2 1.5V6.8A1.4 1.4 0 0 1 15 6.8Z" />
      </svg>
    </span>
  );
}

export default function VehicleAnatomyFigure({
  quote,
  hoveredVehicle = null,
  compact = false,
}: VehicleAnatomyFigureProps) {
  const activeKey = (hoveredVehicle || quote.vehicleType || null) as VehicleIconKey | null;
  const rawUid = React.useId();
  const clipUid = React.useMemo(() => rawUid.replace(/[^a-zA-Z0-9_-]/g, ""), [rawUid]);

  const services = quote.services;
  const hasEngine =
    services.includes("abc-motor") ||
    services.includes("aceite") ||
    services.includes("embrague") ||
    services.includes("distribucion");
  const hasBrakes =
    services.includes("frenos") ||
    services.includes("rectificacion") ||
    services.includes("zapatas") ||
    services.includes("servofreno");
  const hasSuspension = services.includes("suspension");
  const hasTires =
    services.includes("llantas") ||
    services.includes("camber-caster") ||
    services.includes("venta-llantas");
  const hasScanner = services.includes("escaner");
  const hasElectric = services.includes("electricidad") || services.includes("pre-rtv");
  const hasAC = services.includes("aire");
  const hasPaint = services.includes("pintura");
  const hasWash = services.includes("lavado");
  const hasRTV = services.includes("pre-rtv") || services.includes("pre-compra");
  const isUrgent = quote.urgency === "urgente";

  const [manualLift, setManualLift] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [interacted, setInteracted] = React.useState(false);

  // Bounded horizontal 40° sweep (DEFAULT_AZIMUTH ± 20°) that springs back smoothly on release
  const [azimuth, setAzimuth] = React.useState<number>(DEFAULT_AZIMUTH);
  const isDraggingRef = React.useRef(false);
  const dragTargetAzRef = React.useRef<number>(DEFAULT_AZIMUTH);
  const azSpring = React.useRef<Spring>({ at: DEFAULT_AZIMUTH, rate: 0 });
  const keyReturnTimer = React.useRef<number | null>(null);

  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const targetLiftZ = React.useMemo(() => {
    if (manualLift) return 14;
    if (!activeKey) return 0;
    if (hasSuspension) return 14;
    if (hasBrakes || hasTires) return 6;
    return 0;
  }, [manualLift, activeKey, hasSuspension, hasBrakes, hasTires]);

  const [liftZ, setLiftZ] = React.useState(0);
  const liftSpring = React.useRef<Spring>({ at: 0, rate: 0 });

  const kick = useLoop((dt, calm) => {
    const liftSettled = spring(liftSpring.current, targetLiftZ, dt, 180, 22, calm);
    const roundedLift = Math.round(liftSpring.current.at * 20) / 20;
    setLiftZ((prev) => (prev !== roundedLift ? roundedLift : prev));

    let azSettled: boolean;
    if (isDraggingRef.current) {
      const next = follow(azSpring.current.at, dragTargetAzRef.current, dt, 0.045, calm);
      azSpring.current.rate = (next - azSpring.current.at) / Math.max(dt, 1 / 120);
      azSpring.current.at = next;
      azSettled = Math.abs(dragTargetAzRef.current - next) < 0.04;
    } else {
      // Smooth elastic spring animation back to initial resting pose (54°)
      azSettled = spring(azSpring.current, DEFAULT_AZIMUTH, dt, 115, 16, calm);
    }

    const roundedAz = Math.round(azSpring.current.at * 20) / 20;
    setAzimuth((prev) => (prev !== roundedAz ? roundedAz : prev));

    return !liftSettled || !azSettled;
  }, true);

  React.useEffect(() => {
    kick();
  }, [targetLiftZ, kick]);

  React.useEffect(() => {
    return () => {
      if (keyReturnTimer.current !== null) window.clearTimeout(keyReturnTimer.current);
    };
  }, []);

  const proj = React.useMemo(() => makeProjection(azimuth), [azimuth]);
  const baseArt = React.useMemo(() => buildBaseArt(proj), [proj]);
  const vehicle = React.useMemo(
    () => (activeKey ? buildVehicleGeometry(activeKey, proj) : null),
    [activeKey, proj],
  );
  const jacks = React.useMemo(() => buildLiftJacks(liftZ, proj), [liftZ, proj]);
  const liftTx = React.useMemo(() => liftTransform(liftZ, proj), [liftZ, proj]);
  const plateTextMatrix = React.useMemo(() => topMatrix([52, 26], 0.5, proj, "x"), [proj]);

  const activeZones = {
    engine: hasEngine,
    paint: hasPaint,
    electric: hasElectric,
    suspension: hasSuspension,
  };

  const engravedPlate = quote.plate.trim().toUpperCase();

  const statusText = React.useMemo(() => {
    const parts: string[] = [];
    if (vehicle) {
      const bm = [quote.brand.trim(), quote.model.trim()].filter(Boolean).join(" ");
      parts.push((bm || vehicle.label).toUpperCase());
    } else {
      parts.push("ELIGE UN VEHÍCULO");
    }
    if (engravedPlate) parts.push(engravedPlate);
    if (isUrgent) parts.push("URGENTE");
    return parts.join(" · ");
  }, [vehicle, quote.brand, quote.model, engravedPlate, isUrgent]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (keyReturnTimer.current !== null) {
      window.clearTimeout(keyReturnTimer.current);
      keyReturnTimer.current = null;
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (!st.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
      if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx) * 1.2) {
        dragRef.current = null;
        return;
      }
      st.moved = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      setInteracted(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture error
      }
    }

    // Smooth rubber-band clamp strictly inside ±20° (40° total horizontal arc)
    const offset = MAX_AZIMUTH_DELTA * Math.tanh((dx * DEG_PER_PX) / MAX_AZIMUTH_DELTA);
    dragTargetAzRef.current = DEFAULT_AZIMUTH + offset;
    kick();
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>, allowTap: boolean) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (st.moved) {
      isDraggingRef.current = false;
      setIsDragging(false);
      // Automatically spring back smoothly to initial pose (DEFAULT_AZIMUTH = 54°)
      dragTargetAzRef.current = DEFAULT_AZIMUTH;
      kick();
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release error
      }
      return;
    }

    if (allowTap && activeKey) {
      setInteracted(true);
      setManualLift((v) => !v);
    }
  };

  const nudgeKeyboard = (delta: number) => {
    setInteracted(true);
    isDraggingRef.current = true;
    dragTargetAzRef.current = Math.max(
      DEFAULT_AZIMUTH - MAX_AZIMUTH_DELTA,
      Math.min(DEFAULT_AZIMUTH + MAX_AZIMUTH_DELTA, dragTargetAzRef.current + delta),
    );
    kick();
    if (keyReturnTimer.current !== null) window.clearTimeout(keyReturnTimer.current);
    keyReturnTimer.current = window.setTimeout(() => {
      isDraggingRef.current = false;
      dragTargetAzRef.current = DEFAULT_AZIMUTH;
      kick();
      keyReturnTimer.current = null;
    }, 550);
  };

  return (
    <div className={`iso qq-anatomy h-full w-full ${compact ? "qq-compact" : ""}`} data-theme="light">
      <div
        className="vq-canvas"
        data-dragging={isDragging ? "true" : "false"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finishPointer(e, true)}
        onPointerCancel={(e) => finishPointer(e, false)}
        role={vehicle ? "button" : undefined}
        tabIndex={vehicle ? 0 : undefined}
        aria-label={vehicle ? "Arrastra horizontalmente para girar el vehículo o presiona para elevar" : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            nudgeKeyboard(-14);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            nudgeKeyboard(14);
          } else if (vehicle && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setInteracted(true);
            setManualLift((v) => !v);
          }
        }}
      >
        <IsoFigure
          width={VIEW_WIDTH}
          height={VIEW_HEIGHT}
          label={
            vehicle
              ? `Vista isométrica de ${vehicle.label}`
              : "Plataforma lista para mostrar el vehículo seleccionado"
          }
        >
          {/* 1. SLEEK MINIMAL PLINTH BASE */}
          <g key="plinth-base">
            <path className="iso-halo" d={baseArt.halo} />
            <Solid paths={baseArt.slab} tone="mid" crease="faint" />
            <Line d={baseArt.groove} tone="faint" />
            {hasRTV && <Line d={baseArt.rtvFrame} tone="lit" dashed />}
            {engravedPlate && (
              <FaceText transform={plateTextMatrix} size={7.5} tone="hi">
                {engravedPlate}
              </FaceText>
            )}
          </g>

          {/* 2. FAR HYDRAULIC JACKS */}
          {jacks.far.length > 0 && (
            <g key="jacks-far">
              {jacks.far.map((rod, idx) => (
                <Solid key={idx} paths={rod} tone="mid" crease="none" lit={hasSuspension} />
              ))}
            </g>
          )}

          {/* 3. CENTER RAIL FOR MOTO */}
          {vehicle?.usesCenterTrack && (
            <g key="moto-track" transform={liftTx}>
              <Solid paths={baseArt.motoTrack} tone="mid" crease="faint" />
              <Solid paths={baseArt.motoChock} tone="mid" crease="faint" />
            </g>
          )}

          {/* 4. NEAR HYDRAULIC JACKS */}
          {jacks.near.length > 0 && (
            <g key="jacks-near">
              {jacks.near.map((rod, idx) => (
                <Solid key={idx} paths={rod} tone="mid" crease="none" lit={hasSuspension} />
              ))}
            </g>
          )}

          {/* 5. VEHICLE ASSEMBLY */}
          <g key="vehicle-stage" transform={liftTx}>
            {!vehicle && (
              <g key="empty-guide">
                <Line d={baseArt.emptyGuide} tone="mid" dashed />
                <Line d={baseArt.emptyCross} tone="lo" />
              </g>
            )}

            {vehicle && (
              <g key={vehicle.id} data-vehicle={vehicle.id}>
                {!vehicle.usesCenterTrack && vehicle.wheelPortals.length > 0 && (
                  <defs>
                    {vehicle.wheelPortals.map((d, idx) => (
                      <clipPath key={`cp-${idx}`} id={`${clipUid}-wp-${idx}`}>
                        <path d={d} />
                      </clipPath>
                    ))}
                  </defs>
                )}

                <path className="iso-halo" d={vehicle.halo} />

                {/* Far-side wheels + under-chassis base of near wheels */}
                {vehicle.farWheels.map((w, idx) =>
                  renderWheel(w, `fw-${idx}`, {
                    brakesHot: hasBrakes,
                    tiresHot: hasTires,
                    near: Boolean(vehicle.usesCenterTrack),
                  }),
                )}
                {!vehicle.usesCenterTrack &&
                  vehicle.nearWheels.map((w, idx) =>
                    renderWheel(w, `uw-${idx}`, {
                      brakesHot: hasBrakes,
                      tiresHot: hasTires,
                      near: false,
                    }),
                  )}

                {/* Bumper / underbody */}
                {vehicle.underbody.map((layer, idx) => renderSolidLayer(layer, `ub-${idx}`, activeZones))}

                {/* Far-side mirrors / rails */}
                {vehicle.farAccessories.map((layer, idx) => renderSolidLayer(layer, `fa-${idx}`, activeZones))}

                {/* Back body sub-assemblies (pickup open bed, moto swingarm) */}
                {vehicle.bodyBack.map((layer, idx) => renderSolidLayer(layer, `bb-${idx}`, activeZones))}
                {vehicle.bodyBackLines.map((ln, idx) => (
                  <Line key={`bbl-${idx}`} d={ln.d} tone={ln.tone} free={ln.free} />
                ))}

                {/* Main sculpted lower body hull */}
                {vehicle.bodyMain.map((layer, idx) => renderSolidLayer(layer, `bm-${idx}`, activeZones))}

                {/* Dark protective trim cladding / SUV fender flares / Van side molding */}
                {vehicle.trimFills.map((d, idx) => (
                  <path key={`tr-${idx}`} className="vq-trim" d={d} />
                ))}

                {/* Modern dark front grille & vents + recessed curved wheel-well arches */}
                {vehicle.grilleFills.map((d, idx) => (
                  <path key={`gf-${idx}`} className="vq-grille-fill" d={d} />
                ))}
                {vehicle.wheelArches.map((d, idx) => (
                  <path key={`wa-${idx}`} className="vq-well" d={d} />
                ))}

                {/* Panel lines & grille slats */}
                {vehicle.bodyLines.map((ln, idx) => {
                  const isZoneLit =
                    (ln.zone === "engine" && hasEngine) ||
                    (ln.zone === "electric" && hasElectric) ||
                    (ln.zone === "paint" && hasPaint);
                  return <Line key={`bl-${idx}`} d={ln.d} tone={isZoneLit ? "lit" : ln.tone} free={ln.free} />;
                })}

                {/* Sleek LED headlights & subtle red rear taillight corner */}
                {vehicle.headlightGlows.map((d, idx) => (
                  <path key={`hl-${idx}`} className="vq-lamp" data-on={hasElectric ? "true" : "false"} d={d} />
                ))}
                {vehicle.taillightGlows.map((d, idx) => (
                  <path key={`tl-${idx}`} className="vq-taillamp" data-on={hasBrakes || hasElectric ? "true" : "false"} d={d} />
                ))}

                {/* Engine highlight */}
                {hasEngine && (
                  <g key="engine-highlight">
                    <path className="vq-engine-scan" d={vehicle.hoodHighlight} />
                    <Dots points={[at(vehicle.engineAnchor, proj)]} size={2.6} tone="hi" pulse />
                  </g>
                )}

                {/* Cabin / Greenhouse */}
                {vehicle.cabin.map((layer, idx) => renderSolidLayer(layer, `cb-${idx}`, activeZones))}

                {/* Tinted flush glass panes */}
                {vehicle.cabinGlass.map((g, idx) => (
                  <path
                    key={`gl-${idx}`}
                    className="vq-glass"
                    data-active={hasAC && g.zone === "ac" ? "ac" : undefined}
                    d={g.d}
                  />
                ))}

                {/* Flush dark B/C window pillars */}
                {vehicle.cabinLines.map((ln, idx) => (
                  <Line key={`cl-${idx}`} d={ln.d} tone={ln.tone} free={ln.free} />
                ))}

                {/* Roof rails / spoiler / antenna */}
                {vehicle.roofAccessories.map((layer, idx) => renderSolidLayer(layer, `rf-${idx}`, activeZones))}

                {/* Near-side wheels clipped cleanly inside fender wheel-well portals */}
                {vehicle.usesCenterTrack
                  ? vehicle.nearWheels.map((w, idx) =>
                      renderWheel(w, `nw-${idx}`, {
                        brakesHot: hasBrakes,
                        tiresHot: hasTires,
                        near: true,
                      }),
                    )
                  : vehicle.nearWheels.map((w, idx) => (
                      <g key={`nw-portal-${idx}`}>
                        <g clipPath={`url(#${clipUid}-wp-${idx})`}>
                          {renderWheel(w, `nw-${idx}`, {
                            brakesHot: hasBrakes,
                            tiresHot: hasTires,
                            near: true,
                          })}
                        </g>
                        {vehicle.wheelArchLips[idx] && <Line d={vehicle.wheelArchLips[idx]!} tone="hi" />}
                      </g>
                    ))}

                {/* Near-side mirrors / moto exhaust */}
                {vehicle.nearAccessories.map((layer, idx) => renderSolidLayer(layer, `na-${idx}`, activeZones))}

                {/* Front overlay (moto fork leg & front fender) */}
                {vehicle.frontOverlay.map((layer, idx) => renderSolidLayer(layer, `fo-${idx}`, activeZones))}

                {/* Lavado rápido / Express sheen & clean sparkles */}
                {hasWash && (
                  <g key="wash-highlight">
                    <path className="vq-wash-sheen" d={vehicle.washSheen} />
                    {vehicle.washSparkles.map(([sx, sy], idx) => (
                      <SparkleStar key={idx} cx={sx} cy={sy} />
                    ))}
                  </g>
                )}
              </g>
            )}
          </g>

          {/* 6. OBD-II DIAGNOSTIC WIRE */}
          {vehicle && hasScanner && (
            <Wire
              key="obd-wire"
              from={at([-84, 32, 0.5], proj)}
              via={[
                at([-52, 34, 14 + liftZ * 0.4], proj),
                at([vehicle.obdPort[0] - 20, vehicle.obdPort[1] + 4, vehicle.obdPort[2] + liftZ], proj),
              ]}
              to={at([vehicle.obdPort[0], vehicle.obdPort[1], vehicle.obdPort[2] + liftZ], proj)}
              tone="lit"
              flow
              ends="both"
              size={2.0}
            />
          )}
        </IsoFigure>

        {vehicle && <SubtleHandCue interacted={interacted} />}

        {!compact && (
          <div className="vq-readout" aria-hidden="true">
            <span data-readout="" className={isUrgent ? "text-red-600 font-bold" : "text-slate-600 font-semibold"}>
              {statusText}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
