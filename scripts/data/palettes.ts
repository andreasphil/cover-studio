import type { Colors } from "../color.ts";

export type Palette = { name: string; colors: Colors };

export const palettes: Palette[] = [
  {
    name: "Red haze",
    colors: { base: "#070304", c: ["#e3221a", "#ff7458", "#6a0a08", "#bff5ec"] },
  },
  {
    name: "Rose gold",
    colors: { base: "#0d0606", c: ["#c2645a", "#ffc4b0", "#5e2422", "#fff3ee"] },
  },
  { name: "Ember", colors: { base: "#120601", c: ["#c2410c", "#ffc07a", "#6b1d05", "#fff4e3"] } },
  { name: "Sodium", colors: { base: "#0c0803", c: ["#e0870c", "#ffcf5e", "#5a3204", "#d9e8ff"] } },
  {
    name: "Gold dusk",
    colors: { base: "#0d0a02", c: ["#b0892a", "#f5dc95", "#5c4510", "#fffbea"] },
  },
  {
    name: "Copper & sage",
    colors: { base: "#0a0604", c: ["#b4552a", "#c9dcae", "#5a3a1c", "#fff0dc"] },
  },
  { name: "Acid", colors: { base: "#060a02", c: ["#7fae12", "#ddff7a", "#2f4a06", "#fbffe6"] } },
  {
    name: "Absinthe",
    colors: { base: "#02100a", c: ["#1f8a5b", "#b5f2cf", "#0b4a2e", "#f0fff6"] },
  },
  { name: "Seafoam", colors: { base: "#010b0c", c: ["#00a8b0", "#7ff6f2", "#00545a", "#eaffff"] } },
  { name: "Lagoon", colors: { base: "#011012", c: ["#0f7c86", "#ffb4a8", "#073f45", "#fff4f0"] } },
  { name: "Glacier", colors: { base: "#020614", c: ["#2147a8", "#a9c8ff", "#0f2563", "#f2f7ff"] } },
  { name: "Indigo", colors: { base: "#05040f", c: ["#3b3fc4", "#a6a3ff", "#1a1761", "#f3f1ff"] } },
  {
    name: "Ultraviolet",
    colors: { base: "#0b0316", c: ["#6d28d9", "#e0c3ff", "#3b0f73", "#fbf5ff"] },
  },
  {
    name: "Afterglow",
    colors: { base: "#14030b", c: ["#9c2a63", "#f4c9de", "#5a0f33", "#fff5fa"] },
  },
  {
    name: "Moonbeam",
    colors: { base: "#07080c", c: ["#4d5f86", "#c9d6f0", "#1e2740", "#fff1d6"] },
  },
  {
    name: "Graphite",
    colors: { base: "#060606", c: ["#5c5c5c", "#b8b8b8", "#262626", "#f5f5f5"] },
  },
];

export const findPalette = (name: string | null): Palette | undefined =>
  palettes.find((p) => p.name === name);
