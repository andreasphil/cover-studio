export type Colors = { base: string; c: [string, string, string, string] };

type Rgb = [number, number, number];

function oklchToRgb(L: number, C: number, h: number): Rgb {
  const conv = (c: number): Rgb => {
    const hr = (h * Math.PI) / 180;
    const a = c * Math.cos(hr);
    const b = c * Math.sin(hr);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.291485548 * b;
    const l = l_ ** 3;
    const m = m_ ** 3;
    const s = s_ ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  };

  let c = C;
  let lin = conv(c);
  while (c > 0 && lin.some((v) => v < -0.0005 || v > 1.0005)) {
    c -= 0.004;
    lin = conv(Math.max(c, 0));
  }

  return lin.map((v) => {
    v = Math.min(1, Math.max(0, v));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  }) as Rgb;
}

function hexToOklch(hex: string): [number, number, number] {
  const [r, g, b] = fromHex(hex).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  ) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

const toHex = (rgb: Rgb): string =>
  "#" +
  rgb
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

const okHex = (L: number, C: number, h: number): string =>
  toHex(oklchToRgb(L, C, ((h % 360) + 360) % 360));

const shiftHex = (hex: string, d: number): string => {
  const [L, C, h] = hexToOklch(hex);
  return d ? okHex(L, C, h + d) : hex;
};

export const fromHex = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

export const isHex = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

export function shiftColors(colors: Colors, d: number): Colors {
  return {
    base: shiftHex(colors.base, d),
    c: colors.c.map((x) => shiftHex(x, d)) as Colors["c"],
  };
}

export function withAccent(colors: Colors): Colors {
  const [, C, h0] = hexToOklch(colors.c[0]);
  const h = C < 0.03 ? 230 : h0 + 180;
  const [c0, c1] = colors.c;
  return { base: colors.base, c: [c0, c1, okHex(0.55, 0.15, h), okHex(0.86, 0.12, h)] };
}
