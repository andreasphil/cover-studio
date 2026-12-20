import { isHex, shiftColors, withAccent, type Colors } from "./color.ts";
import { findPalette, palettes } from "./data/palettes.ts";
import {
  isPatternKey,
  patternKeys,
  patterns,
  type Align,
  type PatternKey,
} from "./data/patterns.ts";
import { Store } from "./lib.ts";

export type Font = "inter" | "fraunces";

export type Weight = 600 | 700;

export type Settings = {
  label: string;
  auto: boolean;
  font: Font;
  weight: Weight;
  size: number;
  align: Align;
  textColor: string;
  pattern: PatternKey;
  angle: number;
  cx: number;
  cy: number;
  width: number;
  flow: number;
  layers: number;
  seed: number;
  palette: string | null;
  custom: Colors | null;
  shift: number;
  accent: boolean;
  bright: number;
  dark: number;
  grain: number;
};

export const fonts: [Font, string][] = [
  ["inter", "Inter (sans)"],
  ["fraunces", "Fraunces (serif)"],
];

export const weights: [Weight, string][] = [
  [700, "Bold"],
  [600, "Semibold"],
];

export const aligns: [Align, string][] = [
  ["tl", "Top left"],
  ["center", "Center"],
  ["br", "Bottom right"],
];

const geometry = (key: PatternKey) => {
  const { angle, cx, cy } = patterns[key];
  return { angle, cx, cy };
};

const base: Omit<Settings, "pattern" | "angle" | "cx" | "cy" | "seed" | "palette" | "align"> = {
  label: "",
  auto: true,
  font: "inter",
  weight: 700,
  size: 11.3,
  textColor: "#ffffff",
  width: 1,
  flow: 1,
  layers: 5,
  custom: null,
  shift: 0,
  accent: false,
  bright: 1,
  dark: 0.5,
  grain: 1,
};

export function thumbnailSettings(key: PatternKey): Settings {
  const { palette, seed, align } = patterns[key].thumbnail;
  return { ...base, pattern: key, ...geometry(key), seed, palette, align };
}

export const defaults: Settings = {
  ...thumbnailSettings(patternKeys[0]),
  label: "late night drive",
};

export function colorsOf(s: Settings): Colors {
  const source = findPalette(s.palette)?.colors ?? s.custom ?? palettes[0].colors;
  const shifted = shiftColors(source, s.shift);
  return s.accent ? withAccent(shifted) : shifted;
}

export function change<K extends keyof Settings>(
  s: Settings,
  key: K,
  value: Settings[K],
): Settings {
  switch (key) {
    case "pattern":
      return { ...s, pattern: value as PatternKey, ...geometry(value as PatternKey) };
    case "palette":
      return { ...s, palette: value as string, custom: null, shift: 0 };
    default:
      return { ...s, [key]: value };
  }
}

export function fineTune(s: Settings, index: "base" | 0 | 1 | 2 | 3, value: string): Settings {
  const colors = colorsOf(s);
  const custom: Colors =
    index === "base"
      ? { base: value, c: [...colors.c] }
      : { base: colors.base, c: colors.c.with(index, value) as Colors["c"] };
  return { ...s, palette: null, custom, shift: 0, accent: false };
}

const random = Math.random;

const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];

const lerp = (t: number, [a, b]: [number, number]) => a + (b - a) * t;

export function shuffleShape(s: Settings): Settings {
  const p = patterns[s.pattern];
  return {
    ...s,
    seed: 1 + Math.floor(random() * 999),
    angle: Math.round(lerp(random(), p.aRange)),
    cx: +(p.cx + (random() - 0.5) * 0.25).toFixed(2),
    cy: +(p.cy + (random() - 0.5) * 0.2).toFixed(2),
    flow: +(0.6 + random() * 0.9).toFixed(2),
    width: +(0.75 + random() * 0.6).toFixed(2),
  };
}

export function surprise(s: Settings): Settings {
  const next = change(s, "pattern", pick(patternKeys));
  return shuffleShape({
    ...next,
    palette: pick(palettes).name,
    shift: random() < 0.3 ? Math.round((random() - 0.5) * 60) : 0,
    accent: random() < 0.2,
    custom: null,
  });
}

const storageKey = "coverStudio.settings";

const isColors = (value: unknown): value is Colors => {
  const v = value as Colors | null;
  return isHex(v?.base) && Array.isArray(v?.c) && v.c.length === 4 && v.c.every(isHex);
};

const oneOf = <T>(options: [T, string][], value: unknown): value is T =>
  options.some(([option]) => option === value);

function restore(raw: Record<string, unknown>): Settings {
  const s: Record<string, unknown> = { ...defaults };

  for (const [key, fallback] of Object.entries(defaults)) {
    if (key === "palette" || key === "custom") continue;
    if (typeof raw[key] === typeof fallback) s[key] = raw[key];
  }

  if (!isPatternKey(s.pattern))
    Object.assign(s, { pattern: defaults.pattern, ...geometry(defaults.pattern) });
  if (!oneOf(fonts, s.font)) s.font = defaults.font;
  if (!oneOf(weights, s.weight)) s.weight = defaults.weight;
  if (!oneOf(aligns, s.align)) s.align = defaults.align;
  if (!isHex(s.textColor)) s.textColor = defaults.textColor;

  const custom = isColors(raw.custom) ? raw.custom : null;
  const palette = findPalette(raw.palette as string)?.name ?? null;
  if (palette || custom) Object.assign(s, { palette, custom: palette ? null : custom });

  return s as Settings;
}

function load(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    return raw && typeof raw === "object" ? restore(raw) : defaults;
  } catch {
    return defaults;
  }
}

export const settings = new Store<Settings>(load());

settings.subscribe((s) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(s));
  } catch {}
});
