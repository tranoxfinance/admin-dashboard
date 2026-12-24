import { geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import land from "world-atlas/land-110m.json";
import { ATLAS_VIEW, CORRIDOR_CITIES } from "@/lib/atlas";

const LABEL_OFFSET = 14;

function buildGlobe() {
  const projection = geoOrthographic()
    .scale(ATLAS_VIEW.radius)
    .translate([ATLAS_VIEW.centerX, ATLAS_VIEW.centerY])
    .rotate(ATLAS_VIEW.rotation)
    .clipAngle(90)
    .precision(0.3);
  const path = geoPath(projection);
  const topology = land as unknown as Topology<{ land: GeometryCollection }>;
  const landShape = feature(topology, topology.objects.land);

  const [from, to] = CORRIDOR_CITIES;
  const interpolate = geoInterpolate(from.coordinates, to.coordinates);
  const [startX, startY] = projection(from.coordinates) ?? [0, 0];
  const [endX, endY] = projection(to.coordinates) ?? [0, 0];
  const arcHeight =
    Math.hypot(endX - startX, endY - startY) * ATLAS_VIEW.arcHeightRatio;
  const arcPoints: string[] = [];
  for (let step = 0; step <= ATLAS_VIEW.arcSamples; step += 1) {
    const t = step / ATLAS_VIEW.arcSamples;
    const projected = projection(interpolate(t));
    if (!projected) continue;
    const y = projected[1] - arcHeight * Math.sin(Math.PI * t);
    arcPoints.push(`${projected[0].toFixed(1)} ${y.toFixed(1)}`);
  }
  const arc = `M ${arcPoints.join(" L ")}`;
  const arcBack = `M ${[...arcPoints].reverse().join(" L ")}`;

  const cities = CORRIDOR_CITIES.map((city) => {
    const [x, y] = projection(city.coordinates) ?? [0, 0];
    return { ...city, x, y };
  });

  return {
    sphere: path({ type: "Sphere" }) ?? "",
    graticule: path(geoGraticule10()) ?? "",
    land: path(landShape) ?? "",
    arc,
    arcBack,
    cities,
  };
}

const globe = buildGlobe();

export function AtlasGlobe({ className }: { className?: string }) {
  const { width, height, centerX, centerY, radius, pulseSeconds } = ATLAS_VIEW;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden
      className={className}
    >
      <defs>
        <radialGradient
          id="atlas-glow"
          cx={centerX}
          cy={centerY}
          r={radius * 1.12}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.86" className="[stop-color:var(--color-brand)] [stop-opacity:0.28]" />
          <stop offset="1" className="[stop-color:var(--color-brand)] [stop-opacity:0]" />
        </radialGradient>
        <radialGradient
          id="atlas-sphere"
          cx={centerX - radius * 0.35}
          cy={centerY - radius * 0.45}
          r={radius * 1.4}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" className="[stop-color:var(--color-brand)] [stop-opacity:0.22]" />
          <stop offset="1" className="[stop-color:var(--color-navy)] [stop-opacity:0]" />
        </radialGradient>
        <linearGradient id="atlas-arc" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className="[stop-color:var(--color-brand-bright)]" />
          <stop offset="1" className="[stop-color:var(--color-gold)]" />
        </linearGradient>
      </defs>

      <circle cx={centerX} cy={centerY} r={radius * 1.12} fill="url(#atlas-glow)" />
      <path d={globe.sphere} fill="url(#atlas-sphere)" className="stroke-brand-bright/40" strokeWidth={1} />
      <path d={globe.graticule} fill="none" className="stroke-white/10" strokeWidth={0.75} />
      <path d={globe.land} className="fill-white/[0.07] stroke-brand-bright/35" strokeWidth={0.8} />

      <path
        d={globe.arc}
        fill="none"
        stroke="url(#atlas-arc)"
        strokeWidth={2}
        strokeLinecap="round"
        pathLength={1}
        className="atlas-arc"
      />

      <g className="motion-reduce:hidden">
        <circle r={3.5} className="fill-brand-bright">
          <animateMotion dur={`${pulseSeconds}s`} repeatCount="indefinite" path={globe.arc} />
        </circle>
        <circle r={3.5} className="fill-gold">
          <animateMotion
            dur={`${pulseSeconds}s`}
            begin={`${pulseSeconds / 2}s`}
            repeatCount="indefinite"
            path={globe.arcBack}
          />
        </circle>
      </g>

      {globe.cities.map((city) => (
        <g key={city.name} transform={`translate(${city.x} ${city.y})`}>
          <circle r={14} className="atlas-ping fill-brand-bright/25" />
          <circle r={5} className="fill-white stroke-brand" strokeWidth={2} />
          <text
            x={city.labelSide === "left" ? -LABEL_OFFSET : LABEL_OFFSET}
            y={LABEL_OFFSET * 2}
            textAnchor={city.labelSide === "left" ? "end" : "start"}
            className="fill-white font-mono text-sm font-medium"
          >
            {city.name}
            <tspan className="fill-white/55"> {city.currency}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
