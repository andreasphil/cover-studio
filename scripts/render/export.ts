import type { Settings } from "../state.ts";
import { OUTPUT_SIZE, renderer } from "./gl.ts";
import { drawText } from "./text.ts";

const TILE = 750;

function slug(label: string): string {
  const result = label
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return result || "cover";
}

export async function renderImage(s: Settings): Promise<Blob> {
  const out = document.createElement("canvas");
  out.width = OUTPUT_SIZE;
  out.height = OUTPUT_SIZE;
  const ctx = out.getContext("2d")!;

  for (let y = 0; y < OUTPUT_SIZE; y += TILE) {
    for (let x = 0; x < OUTPUT_SIZE; x += TILE) {
      ctx.drawImage(renderer().draw(s, TILE, [x, y], OUTPUT_SIZE), x, y);
    }
  }

  drawText(ctx, OUTPUT_SIZE, s);

  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", 0.94));
  if (!blob) throw new Error("Failed to encode image");
  return blob;
}

export async function saveImage(s: Settings): Promise<void> {
  const blob = await renderImage(s);
  const file = new File([blob], `${slug(s.label)}.jpg`, { type: "image/jpeg" });
  const mobile = matchMedia("(pointer: coarse)").matches;

  if (mobile && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
}
