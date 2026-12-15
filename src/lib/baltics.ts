/**
 * The three Baltic markets Formedics serves.
 * They share one colour; the head office in Vilnius stands out by the size of its dot (see Hero3D).
 * Kept in its own module: it must stay importable from server-rendered code.
 */
export type Baltic = {
  name: string;
  code: string;
  /** orbit radius in scene units */
  radius: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
};

/** Base colour of all three countries on the map. */
export const MAP_COLOR = "#22b8c4";
/** Colour of the pulse that travels between the capitals. */
export const PULSE_COLOR = "#1d4fd7";

export const BALTICS: Baltic[] = [
  { name: "Lithuania", code: "LT", radius: 0.95, tiltX: 1.15, tiltZ: -0.3, speed: 0.22 },
  { name: "Latvia", code: "LV", radius: 1.15, tiltX: -0.9, tiltZ: 0.5, speed: -0.16 },
  { name: "Estonia", code: "EE", radius: 1.35, tiltX: 0.55, tiltZ: 0.25, speed: 0.12 },
];
