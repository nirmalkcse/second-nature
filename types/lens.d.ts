import type { Controller, Spring } from './common.js';
// Type declarations for skills/second-nature/assets/lens.js (import 'second-nature-design/lens').
// Written from the source and its JSDoc. Positions and sizes are CSS pixels; colours are light (linear), 0 to 1.

export type Vec2 = [number, number] | number[];
/** Anything that can be a picture. */
export type Picture = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;
export type Values = Record<string, number | number[]>;

/* ── arithmetic ─────────────────────────────────────────────────────────── */

/** One channel, display value 0 to 1, as light. */
export function toLight(value: number): number;
/** Light to a display value. */
export function toDisplay(light: number): number;

/** object-fit and object-position as [scaleX, scaleY, offsetX, offsetY]: picture = box * scale + offset. */
export function fitRect(
  sourceWidth: number,
  sourceHeight: number,
  boxWidth: number,
  boxHeight: number,
  options?: { fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' | string; focus?: Vec2 },
): [number, number, number, number];

/** Length of a streak: `speed` a second, seen through a shutter of `angle` degrees at `fps`. Default 1/48 s. */
export function smearLength(speed: number, options?: { angle?: number; fps?: number }): number;

/** Movement of film in a gate at `t` seconds, each axis about -1 to 1. Multiply by the pixels you want: under 1 on screen. */
export function weave(t: number, options?: { fps?: number; seed?: number; out?: [number, number] }): [number, number];

/** What is seen at `u` of a sheet that is flat up to `line` and then rolls back over a radius `r`: a place on the paper. */
export function curlAt(u: number, line: number, r: number, width?: number): { front?: number; back?: number };

/** Strength of grain at a lightness of 0 to 1: nothing at both ends, most in the darker middle tones. */
export function grainAt(tone: number): number;

export interface Cube {
  size: number;
  min: number[];
  max: number[];
  /** size³ colours, red changing fastest. */
  data: Float32Array;
}
/** Read a 3D .cube file. Throws on a wrong count, and on a 1D table. */
export function parseCube(text: string): Cube;

/* ── effects ────────────────────────────────────────────────────────────── */

export interface Effect {
  readonly name: string;
  /** Uniforms and their first values. */
  readonly values: Readonly<Values>;
  /** How a change with this effect moves. */
  readonly spring: Spring | null;
  /** With these values the plain picture is shown and no GL runs. */
  readonly still: ((values: any) => boolean) | null;
  readonly clear: boolean;
  /** Moves by itself once play() is called. */
  readonly live: boolean;
  /** The whole fragment shader. */
  readonly source: string;
}

/**
 * Your own effect. Write `vec4 effect(vec2 p)`: p is 0 to 1 from the top left, the result is light, premultiplied.
 * Ready to use: A(p), B(p), discA(p, px), discB(p, px), luma, tone, hash, noise, fbm, and uMap, uSize, uP, uV, uT, uDir.
 */
export function shader(options: {
  name: string;
  glsl: string;
  values?: Values;
  spring?: Spring | null;
  still?: ((values: any) => boolean) | null;
  clear?: boolean;
  live?: boolean;
}): Effect;

/** { shutter: seconds the shutter is open } */
export const WHIP: Effect;
/** { reach: how far tones run, in picture widths } */
export const LIQUID: Effect;
/** { scale: size of the crystals, larger is finer } */
export const FROST: Effect;
/** { paper: colour of the bare paper } */
export const DEVELOP: Effect;
/** { warmth, stops: over-exposure at the peak } */
export const BURN: Effect;
/** { radius: of the roller in picture widths, tilt, back: colour of the back } */
export const CURL: Effect;
/** { blur: widest disc in px, breathe: change of size while the lens turns } */
export const FOCUS: Effect;
/** { slats, soft } */
export const BLINDS: Effect;
/** { leaves, at: [x, y] 0 to 1, soft } */
export const IRIS: Effect;
/** { soft } */
export const SHUTTER: Effect;
/** { order: 1 dark first, -1 light first; soft; rough } */
export const DISSOLVE: Effect;
/** { lamp, width } */
export const SCAN: Effect;

/** { at, radius, zoom, bend } */
export const LOUPE: Effect;
/** { look: [x, y] -1 to 1, amount: shift in picture widths, plane: depth that stays still }. Needs `map`: white is near. */
export const DEPTH: Effect;
/** { lamp: [x, y, height], depth, key: 0 to 1, normals: 1 when the map is a normal map }. Needs `map`. */
export const RELIEF: Effect;
/** { cell, slip, paper, gain } */
export const PRINT: Effect;
/** { ink, light, amount, contrast } */
export const DUOTONE: Effect;
/** { amount }. Needs `cube`. */
export const LUT: Effect;
/** { amount: px, top: share of the height it reaches, speed } */
export const HAZE: Effect;
/** { amount: px, scale: px, sky, speed } */
export const WATER: Effect;
/** { shift: px, falloff, lamp, hair: 0 to 1, blur: px, lit: 0 to 1 } */
export const PROJECTOR: Effect;
/** { amount, size: px, colour: 0 grey to 1, seed: one frame } */
export const GRAIN: Effect;
/** { by: movement during the exposure, px } */
export const SMEAR: Effect;

/* ── on the page ────────────────────────────────────────────────────────── */

export interface EffectControl extends Controller {
  /** False when there is no WebGL2: the plain picture stays and every method does nothing. */
  readonly ok: boolean;
  readonly values: Values;
  /** The canvas laid over the picture. */
  readonly canvas?: HTMLCanvasElement;
  /** Change values and draw one frame. */
  set(values: Values): void;
  /** Read another picture from now on. */
  show(source: Picture): void;
  /** Let a live effect run. Nothing happens under reduced motion. Offer a way to pause it. */
  play(): void;
  pause(): void;
  /** The canvas it reads was painted again. */
  redraw(): void;
}

/** An effect on a picture, video or canvas. set() draws once; play() runs HAZE and WATER, never under reduced motion. */
export function effect(
  el: Picture,
  kind: Effect,
  options?: {
    values?: Values;
    /** A depth, height or normal map, the same shape as the picture. */
    map?: Picture | null;
    cube?: Cube | null;
    /** Room round the element, in px, for effects that spread. */
    pad?: number;
    /** Start by itself. Default: only for live effects. */
    plays?: boolean;
  },
): EffectControl;

export interface Change extends Controller {
  /** The picture shown, or the one it is leaving. */
  readonly index: number;
  readonly progress: number;
  /** Progress a second. */
  readonly velocity: number;
  readonly moving: boolean;
  /** Go to a picture. Called again on the way it turns round, or goes on, with its speed. Resolves on arrival. */
  to(index: number, options?: { velocity?: number }): Promise<void>;
  /** Hold it part of the way. */
  scrub(progress: number, index?: number, velocity?: number | null): void;
  /** Let go at a speed. */
  release(velocity?: number): void;
}

/** Pictures stacked in a host (position: relative) that change into each other. The ones not shown are hidden from screen readers too. */
export function change(
  host: HTMLElement,
  options?: {
    effect?: Effect;
    /** Default: every <img> in the host. */
    pictures?: Picture[];
    values?: Values;
    /** [1, 0] moves on to the left, [-1, 0] for right-to-left pages, [0, 1] upwards. */
    direction?: Vec2;
    spring?: Spring;
    onChange?: ((index: number) => void) | null;
  },
): Change;

/** A magnifying glass. */
export function loupe(
  img: HTMLImageElement,
  options?: { radius?: number; zoom?: number; values?: Values },
): EffectControl & { move(x: number, y: number): void; hide(): void };

/** Blur a moving picture along its path. Call moved() once a frame with its place in px. */
export function motionBlur(
  el: Picture,
  options?: { angle?: number; fps?: number; most?: number },
): EffectControl & { moved(x: number, y: number, time?: number): void };

/** Compile effects and upload pictures ahead of use. Resolves to false without WebGL2. */
export function prewarm(effects?: Effect[], sources?: Picture[]): Promise<boolean>;
/** Free the texture of one picture. */
export function dispose(source: Picture | Cube): void;
/** Free the shared context and everything on it. */
export function closeLens(): void;
