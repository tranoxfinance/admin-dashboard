export interface AtlasCity {
  name: string;
  currency: string;
  coordinates: [number, number];
  labelSide: "left" | "right";
}

export const CORRIDOR_CITIES: [AtlasCity, AtlasCity] = [
  {
    name: "Abidjan",
    currency: "XOF",
    coordinates: [-4.0083, 5.36],
    labelSide: "left",
  },
  {
    name: "Lagos",
    currency: "NGN",
    coordinates: [3.3792, 6.5244],
    labelSide: "right",
  },
];

export const ATLAS_VIEW = {
  width: 800,
  height: 1000,
  centerX: 600,
  centerY: 470,
  radius: 640,
  rotation: [-8, -12, 0] as [number, number, number],
  arcSamples: 64,
  arcHeightRatio: 0.55,
  pulseSeconds: 4,
};
