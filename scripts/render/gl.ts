import { fromHex } from "../color.ts";
import { patterns, type PatternKey } from "../data/patterns.ts";
import main from "../shaders/main.glsl?raw";
import { colorsOf, type Settings } from "../state.ts";

export const OUTPUT_SIZE = 3000;

const VERTEX_SHADER = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const UNIFORMS = [
  "uAlign",
  "uRes",
  "uTile",
  "uFull",
  "uN",
  "uAngle",
  "uWidth",
  "uFlow",
  "uBright",
  "uDark",
  "uGrain",
  "uSeed",
  "uOut",
  "uCenter",
  "uBase",
  "uC0",
  "uC1",
  "uC2",
  "uC3",
  "uL",
  "uM",
] as const;

type Uniform = (typeof UNIFORMS)[number];

type Program = {
  program: WebGLProgram;
  uniforms: Record<Uniform, WebGLUniformLocation | null>;
  position: number;
};

const COLOR_CYCLE = [0, 1, 2, 0, 3, 1];

const ALIGN = { tl: 0, center: 1, br: 2 };

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (t: number, [a, b]: [number, number]) => a + (b - a) * t;

function layers(key: PatternKey, seed: number) {
  const p = patterns[key];
  const r = rng(seed * 7919 + p.id * 104729);
  const L: number[] = [];
  const M: number[] = [];

  for (let i = 0; i < 6; i++) {
    let w = lerp(r(), p.w);
    if (i === 4) w *= 0.25;
    L.push(lerp(r(), p.off), w, lerp(r(), p.fr), r() * Math.PI * 2);
    M.push(COLOR_CYCLE[i], 0.6 + 0.5 * r(), lerp(r(), p.amp), 0);
  }

  return { L: new Float32Array(L), M: new Float32Array(M) };
}

export class Renderer {
  readonly canvas = document.createElement("canvas");

  #gl: WebGLRenderingContext;

  #buffer: WebGLBuffer;

  #programs = new Map<PatternKey, Program>();

  constructor() {
    const gl = this.canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!gl) throw new Error("WebGL is not available");
    this.#gl = gl;

    this.#buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  }

  draw(s: Settings, px: number, tile: [number, number] = [0, 0], full = px): HTMLCanvasElement {
    const gl = this.#gl;
    const { program, uniforms: u, position } = this.#program(s.pattern);
    const colors = colorsOf(s);
    const { L, M } = layers(s.pattern, s.seed);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.#buffer);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    if (this.canvas.width !== px) {
      this.canvas.width = px;
      this.canvas.height = px;
    }
    gl.viewport(0, 0, px, px);

    gl.uniform2f(u.uTile, tile[0], tile[1]);
    gl.uniform1f(u.uFull, full);
    gl.uniform2f(u.uRes, px, px);
    gl.uniform1f(u.uOut, OUTPUT_SIZE);
    gl.uniform1f(u.uAlign, ALIGN[s.align]);
    gl.uniform1f(u.uN, s.layers);
    gl.uniform1f(u.uAngle, s.angle);
    gl.uniform1f(u.uWidth, s.width);
    gl.uniform1f(u.uFlow, s.flow);
    gl.uniform1f(u.uBright, s.bright);
    gl.uniform1f(u.uDark, s.dark);
    gl.uniform1f(u.uGrain, s.grain);
    gl.uniform1f(u.uSeed, (s.seed % 97) * 13.1);
    gl.uniform2f(u.uCenter, s.cx, s.cy);
    gl.uniform3fv(u.uBase, fromHex(colors.base));
    gl.uniform3fv(u.uC0, fromHex(colors.c[0]));
    gl.uniform3fv(u.uC1, fromHex(colors.c[1]));
    gl.uniform3fv(u.uC2, fromHex(colors.c[2]));
    gl.uniform3fv(u.uC3, fromHex(colors.c[3]));
    gl.uniform4fv(u.uL, L);
    gl.uniform4fv(u.uM, M);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    return this.canvas;
  }

  #program(key: PatternKey): Program {
    const cached = this.#programs.get(key);
    if (cached) return cached;

    const gl = this.#gl;
    const pattern = patterns[key];
    const fragment =
      (pattern.cores ? "#define CORES\n" : "") + main.replace("/*PATTERN*/", pattern.shader);

    const program = gl.createProgram();
    gl.attachShader(program, this.#shader(gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, this.#shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Failed to link program");
    }

    const uniforms = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Program["uniforms"];

    const result = { program, uniforms, position: gl.getAttribLocation(program, "p") };
    this.#programs.set(key, result);
    return result;
  }

  #shader(type: GLenum, source: string): WebGLShader {
    const gl = this.#gl;
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Failed to create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Failed to compile shader");
    }
    return shader;
  }
}

let shared: Renderer | undefined;

export const renderer = (): Renderer => (shared ??= new Renderer());
