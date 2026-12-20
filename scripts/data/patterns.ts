import aurora from "../shaders/patterns/aurora.glsl?raw";
import beams from "../shaders/patterns/beams.glsl?raw";
import dust from "../shaders/patterns/dust.glsl?raw";
import halo from "../shaders/patterns/halo.glsl?raw";
import pillars from "../shaders/patterns/pillars.glsl?raw";
import swirl from "../shaders/patterns/swirl.glsl?raw";
import waves from "../shaders/patterns/waves.glsl?raw";

type Range = [number, number];

export type Align = "tl" | "center" | "br";

export type Pattern = {
  id: number;
  name: string;
  shader: string;
  cores: boolean;
  angle: number;
  cx: number;
  cy: number;
  off: Range;
  w: Range;
  fr: Range;
  amp: Range;
  aRange: Range;
  thumbnail: { palette: string; seed: number; align: Align };
};

export const patterns = {
  beams: {
    id: 0,
    name: "Beams",
    shader: beams,
    cores: true,
    angle: -35,
    cx: 0.65,
    cy: 0.7,
    off: [-0.25, 0.25],
    w: [0.03, 0.14],
    fr: [3, 7],
    amp: [0.02, 0.06],
    aRange: [-70, 10],
    thumbnail: { palette: "Red haze", seed: 3, align: "tl" },
  },
  swirl: {
    id: 1,
    name: "Swirl",
    shader: swirl,
    cores: true,
    angle: 0,
    cx: 0.68,
    cy: 0.72,
    off: [0, 0.2],
    w: [0.12, 0.3],
    fr: [4, 8],
    amp: [0, 0],
    aRange: [-180, 180],
    thumbnail: { palette: "Indigo", seed: 7, align: "tl" },
  },
  pillars: {
    id: 2,
    name: "Pillars",
    shader: pillars,
    cores: true,
    angle: 0,
    cx: 0.65,
    cy: 0.6,
    off: [-0.35, 0.35],
    w: [0.02, 0.11],
    fr: [4, 9],
    amp: [0.02, 0.06],
    aRange: [-20, 20],
    thumbnail: { palette: "Graphite", seed: 11, align: "tl" },
  },
  waves: {
    id: 3,
    name: "Waves",
    shader: waves,
    cores: true,
    angle: 0,
    cx: 0.6,
    cy: 0.72,
    off: [-0.2, 0.25],
    w: [0.03, 0.1],
    fr: [1.2, 2.8],
    amp: [0.04, 0.09],
    aRange: [-15, 15],
    thumbnail: { palette: "Copper & sage", seed: 19, align: "tl" },
  },
  aurora: {
    id: 4,
    name: "Aurora",
    shader: aurora,
    cores: true,
    angle: -28,
    cx: 0.6,
    cy: 0.75,
    off: [-0.2, 0.2],
    w: [0.05, 0.18],
    fr: [5, 9],
    amp: [0.03, 0.07],
    aRange: [-50, 0],
    thumbnail: { palette: "Seafoam", seed: 23, align: "tl" },
  },
  halo: {
    id: 6,
    name: "Halo",
    shader: halo,
    cores: false,
    angle: 0,
    cx: 0.5,
    cy: 0.5,
    off: [-0.035, 0.035],
    w: [0.012, 0.04],
    fr: [1, 3],
    amp: [0, 0.008],
    aRange: [-25, 25],
    thumbnail: { palette: "Afterglow", seed: 5, align: "center" },
  },
  dust: {
    id: 7,
    name: "Dust",
    shader: dust,
    cores: false,
    angle: 90,
    cx: 0.5,
    cy: -0.04,
    off: [-0.45, 0.45],
    w: [0.06, 0.16],
    fr: [1.6, 3.2],
    amp: [0.1, 0.35],
    aRange: [75, 105],
    thumbnail: { palette: "Ember", seed: 4, align: "br" },
  },
} satisfies Record<string, Pattern>;

export type PatternKey = keyof typeof patterns;

export const patternKeys = Object.keys(patterns) as PatternKey[];

export const isPatternKey = (value: unknown): value is PatternKey =>
  typeof value === "string" && Object.hasOwn(patterns, value);
