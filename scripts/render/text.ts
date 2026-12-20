import type { Settings } from "../state.ts";

const CAP = 0.727;

const MARGIN = 0.0767;

type Ctx = CanvasRenderingContext2D;

function combinations(words: string[], n: number): string[][] {
  const result: string[][] = [];
  const walk = (start: number, k: number, acc: string[]) => {
    if (k === 1) {
      result.push([...acc, words.slice(start).join(" ")]);
      return;
    }
    for (let i = start + 1; i <= words.length - k + 1; i++) {
      walk(i, k - 1, [...acc, words.slice(start, i).join(" ")]);
    }
  };
  walk(0, n, []);
  return result;
}

function balance(words: string[], width: (t: string) => number, maxWidth: number): string[] | null {
  for (let n = 2; n <= Math.min(4, words.length); n++) {
    let best: string[] | null = null;
    let score = Infinity;

    for (const lines of combinations(words, n)) {
      if (lines.slice(1).some((l) => !/[\p{L}\p{N}]/u.test(l.split(" ")[0]))) continue;
      const widths = lines.map(width);
      const max = Math.max(...widths);
      if (max > maxWidth) continue;
      const spread = max - Math.min(...widths) * 0.3;
      if (spread < score) {
        score = spread;
        best = lines;
      }
    }

    if (best) return best;
  }

  return null;
}

function layout(ctx: Ctx, px: number, s: Settings) {
  const base = (px * s.size) / 100;
  const maxWidth = px * (1 - 2 * MARGIN);
  const family =
    s.font === "fraunces" ? '"Fraunces", Georgia, serif' : '"Inter Display", sans-serif';
  ctx.font = `${s.weight} ${base}px ${family}`;

  let size = base;
  if (s.font === "fraunces") {
    const cap = ctx.measureText("H").actualBoundingBoxAscent / base;
    if (cap > 0.3) {
      size = (base * CAP) / cap;
      ctx.font = `${s.weight} ${size}px ${family}`;
    }
  }

  const width = (t: string) => ctx.measureText(t).width;
  const raw = s.label.replace(/\r/g, "");
  let lines: string[];

  if (raw.includes("\n") || !s.auto) {
    lines = raw.split("\n");
  } else {
    const words = raw.trim().split(/\s+/).filter(Boolean);
    lines = [words.join(" ")];
    if (words.length > 1 && width(lines[0]) > maxWidth) {
      lines = balance(words, width, maxWidth) ?? lines;
    }
  }

  const overflow = lines.some((l) => width(l) > maxWidth);
  return { lines, size, overflow };
}

export function drawText(ctx: Ctx, px: number, s: Settings): boolean {
  const { lines, size, overflow } = layout(ctx, px, s);
  const margin = px * MARGIN;
  const n = lines.length;

  ctx.fillStyle = s.textColor;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = s.align === "center" ? "center" : s.align === "br" ? "right" : "left";

  const top = (px - (size * CAP + (n - 1) * size)) / 2;

  lines.forEach((line, i) => {
    const m = ctx.measureText(line);
    const left = m.actualBoundingBoxLeft || 0;
    const right = m.actualBoundingBoxRight || 0;

    if (s.align === "center") {
      ctx.fillText(line, px / 2 - (right - left) / 2, top + size * CAP + i * size);
    } else if (s.align === "br") {
      ctx.fillText(line, px - margin - right, px - margin - (n - 1 - i) * size);
    } else {
      ctx.fillText(line, margin + left, margin + size * CAP + i * size);
    }
  });

  return overflow;
}
