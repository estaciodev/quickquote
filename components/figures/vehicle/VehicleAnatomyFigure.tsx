"use client";

import * as React from "react";
import "@/components/iso/iso.css";
import "./vehicle.css";
import { Dots, FaceText, IsoFigure, Line, Solid, Wire } from "@/components/iso/react/draw";
import { spring, useLoop, type Spring } from "@/components/iso/react/live";
import { topMatrix } from "@/components/iso/iso-kit";
import type { VehicleIconKey } from "@/config/site.config";
import type { QuoteData } from "@/lib/quote";
import { BASE_ART, buildLiftJacks } from "./bay";
import { VEHICLE_GEOMETRIES, type SolidLayer, type WheelArt } from "./vehicles";
import { P, VIEW_HEIGHT, VIEW_WIDTH, at, liftTransform } from "./view";

export interface VehicleAnatomyFigureProps {
  quote: QuoteData;
  hoveredVehicle?: VehicleIconKey | null;
  compact?: boolean;
}

const PLATE_TEXT_MATRIX = topMatrix([52, 26], 0.5, P, "x");

function renderWheel(
  wheel: WheelArt,
  key: string,
  { brakesHot, tiresHot, near }: { brakesHot: boolean; tiresHot: boolean; near: boolean },
) {
  return (
    <g key={key}>
      <Solid
        paths={wheel.tire}
        tone="hi"
        crease="faint"
        className="vq-tire"
        lit={tiresHot}
      />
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

export default function VehicleAnatomyFigure({
  quote,
  hoveredVehicle = null,
  compact = false,
}: VehicleAnatomyFigureProps) {
  const activeKey = (hoveredVehicle || quote.vehicleType || null) as VehicleIconKey | null;
  const vehicle = activeKey ? VEHICLE_GEOMETRIES[activeKey] : null;

  const services = quote.services;
  const hasEngine = services.includes("abc-motor");
  const hasBrakes = services.includes("frenos");
  const hasSuspension = services.includes("suspension");
  const hasTires = services.includes("llantas");
  const hasScanner = services.includes("escaner");
  const hasElectric = services.includes("electricidad") || services.includes("pre-rtv");
  const hasAC = services.includes("aire");
  const hasPaint = services.includes("pintura");
  const hasWash = services.includes("lavado");
  const hasRTV = services.includes("pre-rtv");
  const isUrgent = quote.urgency === "urgente";

  const [manualLift, setManualLift] = React.useState(false);

  const targetLiftZ = React.useMemo(() => {
    if (manualLift) return 14;
    if (!vehicle) return 0;
    if (hasSuspension) return 14;
    if (hasBrakes || hasTires) return 6;
    return 0;
  }, [manualLift, vehicle, hasSuspension, hasBrakes, hasTires]);

  const [liftZ, setLiftZ] = React.useState(0);
  const liftSpring = React.useRef<Spring>({ at: 0, rate: 0 });

  const kick = useLoop((dt, calm) => {
    const settled = spring(liftSpring.current, targetLiftZ, dt, 180, 22, calm);
    const rounded = Math.round(liftSpring.current.at * 20) / 20;
    setLiftZ((prev) => (prev !== rounded ? rounded : prev));
    return !settled;
  }, true);

  React.useEffect(() => {
    kick();
  }, [targetLiftZ, kick]);

  const jacks = React.useMemo(() => buildLiftJacks(liftZ), [liftZ]);
  const liftTx = liftTransform(liftZ);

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

  return (
    <div className={`iso qq-anatomy h-full w-full ${compact ? "qq-compact" : ""}`} data-theme="light">
      <div
        className="vq-canvas"
        onClick={() => vehicle && setManualLift((v) => !v)}
        role={vehicle ? "button" : undefined}
        tabIndex={vehicle ? 0 : undefined}
        aria-label={vehicle ? "Alternar elevador del vehículo" : undefined}
        onKeyDown={(e) => {
          if (vehicle && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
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
            <path className="iso-halo" d={BASE_ART.halo} />
            <Solid paths={BASE_ART.slab} tone="mid" crease="faint" />
            <Line d={BASE_ART.groove} tone="faint" />
            {hasRTV && <Line d={BASE_ART.rtvFrame} tone="lit" dashed />}
            {engravedPlate && (
              <FaceText transform={PLATE_TEXT_MATRIX} size={7.5} tone="hi">
                {engravedPlate}
              </FaceText>
            )}
          </g>

          {/* 2. FAR HYDRAULIC JACKS (only shown when lifted) */}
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
              <Solid paths={BASE_ART.motoTrack} tone="mid" crease="faint" />
              <Solid paths={BASE_ART.motoChock} tone="mid" crease="faint" />
            </g>
          )}

          {/* 4. NEAR HYDRAULIC JACKS (only shown when lifted) */}
          {jacks.near.length > 0 && (
            <g key="jacks-near">
              {jacks.near.map((rod, idx) => (
                <Solid key={idx} paths={rod} tone="mid" crease="none" lit={hasSuspension} />
              ))}
            </g>
          )}

          {/* 5. VEHICLE ASSEMBLY (or clean waiting footprint) */}
          <g key="vehicle-stage" transform={liftTx}>
            {!vehicle && (
              <g key="empty-guide">
                <Line d={BASE_ART.emptyGuide} tone="mid" dashed />
                <Line d={BASE_ART.emptyCross} tone="lo" />
              </g>
            )}

            {vehicle && (
              <g key={vehicle.id} data-vehicle={vehicle.id}>
                <path className="iso-halo" d={vehicle.halo} />

                {/* Far-side wheels */}
                {vehicle.farWheels.map((w, idx) =>
                  renderWheel(w, `fw-${idx}`, {
                    brakesHot: hasBrakes,
                    tiresHot: hasTires,
                    near: Boolean(vehicle.usesCenterTrack),
                  }),
                )}

                {/* Rear bumper / underbody */}
                {vehicle.underbody.map((layer, idx) => renderSolidLayer(layer, `ub-${idx}`, activeZones))}

                {/* Far-side mirrors / rails */}
                {vehicle.farAccessories.map((layer, idx) => renderSolidLayer(layer, `fa-${idx}`, activeZones))}

                {/* Back body sub-assemblies (pickup open bed + roll bar, moto swingarm) */}
                {vehicle.bodyBack.map((layer, idx) => renderSolidLayer(layer, `bb-${idx}`, activeZones))}
                {vehicle.bodyBackLines.map((ln, idx) => (
                  <Line key={`bbl-${idx}`} d={ln.d} tone={ln.tone} free={ln.free} />
                ))}

                {/* Main sculpted lower body hull */}
                {vehicle.bodyMain.map((layer, idx) => renderSolidLayer(layer, `bm-${idx}`, activeZones))}

                {/* Modern dark front grille & recessed curved wheel-well arches */}
                {vehicle.grilleFill && <path className="vq-grille-fill" d={vehicle.grilleFill} />}
                {vehicle.wheelArches.map((d, idx) => (
                  <path key={`wa-${idx}`} className="vq-well" d={d} />
                ))}

                {/* Clean essential panel lines & grille slats */}
                {vehicle.bodyLines.map((ln, idx) => {
                  const isZoneLit =
                    (ln.zone === "engine" && hasEngine) ||
                    (ln.zone === "electric" && hasElectric) ||
                    (ln.zone === "paint" && hasPaint);
                  return <Line key={`bl-${idx}`} d={ln.d} tone={isZoneLit ? "lit" : ln.tone} free={ln.free} />;
                })}

                {/* Sleek LED headlights */}
                {vehicle.headlightGlows.map((d, idx) => (
                  <path key={`hl-${idx}`} className="vq-lamp" data-on={hasElectric ? "true" : "false"} d={d} />
                ))}

                {/* Engine highlight */}
                {hasEngine && (
                  <g key="engine-highlight">
                    <path className="vq-engine-scan" d={vehicle.hoodHighlight} />
                    <Dots points={[at(vehicle.engineAnchor)]} size={2.6} tone="hi" pulse />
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

                {/* Roof rails / cargo rack / antenna */}
                {vehicle.roofAccessories.map((layer, idx) => renderSolidLayer(layer, `rf-${idx}`, activeZones))}

                {/* Near-side running boards, mirrors, moto exhaust */}
                {vehicle.nearAccessories.map((layer, idx) => renderSolidLayer(layer, `na-${idx}`, activeZones))}

                {/* Near-side wheels */}
                {vehicle.nearWheels.map((w, idx) =>
                  renderWheel(w, `nw-${idx}`, {
                    brakesHot: hasBrakes,
                    tiresHot: hasTires,
                    near: true,
                  }),
                )}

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

          {/* 6. OBD-II DIAGNOSTIC WIRE (clean floor edge to OBD port when scanner active) */}
          {vehicle && hasScanner && (
            <Wire
              key="obd-wire"
              from={at([-84, 32, 0.5])}
              via={[at([-52, 34, 14 + liftZ * 0.4]), at([vehicle.obdPort[0] - 20, vehicle.obdPort[1] + 4, vehicle.obdPort[2] + liftZ])]}
              to={at([vehicle.obdPort[0], vehicle.obdPort[1], vehicle.obdPort[2] + liftZ])}
              tone="lit"
              flow
              ends="both"
              size={2.0}
            />
          )}
        </IsoFigure>

        {!compact && (
          <div className="vq-readout" aria-hidden="true">
            <span>{vehicle ? (manualLift ? "CLIC PARA BAJAR" : "CLIC PARA ELEVAR") : ""}</span>
            <span data-readout="" className={isUrgent ? "text-red-600 font-bold" : "text-slate-600 font-semibold"}>
              {statusText}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
