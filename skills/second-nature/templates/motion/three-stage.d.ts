/** Types for three-stage.js. Made for three 0.188.0. */
import type * as THREE from 'three';

export interface StageOptions {
  /** Returns the object. Metres, standing on y = 0. */
  build?: (three: typeof THREE) => THREE.Object3D | Promise<THREE.Object3D>;
  /** What a screen reader says for the control. */
  label?: string;
  /** Where it faces at the start, and how far the camera looks down. Degrees. */
  turn?: number;
  rise?: number;
  /** Vertical angle of the lens, degrees. 24 is about an 85 mm on full frame. */
  lens?: number;
  /** Air around the object: 1 is none. */
  margin?: number;
  /** Colour of the table, for the light it throws back. */
  ground?: string;
  exposure?: number;
  /** Degrees of the first turn. 0 for none; there is none with reduced motion. */
  open?: number;
}
export interface Stage {
  /** false when there is no WebGL2 or something failed: the picture stays. */
  readonly ready: Promise<boolean>;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  turnTo(degrees: number): void;
  change(fn?: ((scene: THREE.Scene) => unknown) | null, samples?: number): Promise<void>;
  still(type?: string, quality?: number): Promise<Blob | null>;
  destroy(): void;
}
export interface Softbox { from: [number, number, number]; width: number; height: number }
export interface GroundShadow {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.ShaderMaterial;
  bake(renderer: THREE.WebGLRenderer, scene: THREE.Scene, samples?: number, slice?: number): Promise<void>;
  dispose(): void;
}
export function threeStage(host: HTMLElement, options?: StageOptions): Stage;
export function stillLife(): Promise<THREE.Group>;
export function studio(renderer: THREE.WebGLRenderer, options?: { ground?: string; light?: Softbox }): THREE.WebGLRenderTarget;
export function groundShadow(options?: { radius?: number; light?: Softbox; size?: number; colour?: string; strength?: number; share?: number }): GroundShadow;
export function pace(options?: { steps?: number[]; slow?: number; window?: number }): { readonly scale: number; note(ms: number): void; rest(): void };
export function damp(from: number, to: number, half: number, dt: number): number;
export function near(el: Element, signal?: AbortSignal): Promise<void>;
