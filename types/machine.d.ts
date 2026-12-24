/** One flow as data, in the shape XState 5 reads (a part of it). See assets/machine.js for what is not read. */
export type Answer<C = Record<string, any>> = (context: C, event: FlowEvent) => boolean;
export interface FlowEvent { type: string; output?: any; error?: any; [field: string]: any }
export interface Arrow { target?: string | string[]; guard?: string | { type: string; [field: string]: any }; actions?: string | string[] | any; reenter?: boolean; meta?: Record<string, any> }
export type Arrows = string | Arrow | (string | Arrow)[];
export interface State {
  id?: string; type?: 'parallel' | 'final' | 'history'; initial?: string; states?: Record<string, State>; on?: Record<string, Arrows>; always?: Arrows; after?: Record<string, Arrows>; onDone?: Arrows;
  invoke?: Call | Call[]; entry?: any; exit?: any; tags?: string | string[]; history?: 'shallow' | 'deep'; target?: string; description?: string;
  meta?: { sees?: string; says?: string; focus?: string; writes?: string | true; allow?: Record<string, string>; never?: string[][]; [field: string]: any };
}
export interface Call { src: string; id?: string; onDone?: Arrows; onError?: Arrows }
export interface Definition extends State { context?: Record<string, any> }
export interface Now { states: string[]; context: Record<string, any>; sees?: string; says?: string; focus?: string; tags: string[]; waiting: boolean; ended: boolean }
export interface Running { readonly now: Now; /** null: sent from inside a step, and waiting for its turn. */ send(event: string | FlowEvent, more?: Record<string, any>): boolean | null; can(event: string): boolean; is(path: string): boolean; listen(hear: (now: Now, event: FlowEvent) => void): () => void; stop(): void }
export interface Options {
  guards?: Record<string, (context: any, event: FlowEvent, guard: any) => boolean>; actions?: Record<string, (context: any, event: FlowEvent, action: any) => Record<string, any> | void>;
  calls?: Record<string, (given: { context: any; event: FlowEvent; signal: AbortSignal; send(event: string, more?: Record<string, any>): boolean | null }) => any>; delays?: Record<string, number | ((context: any, event: FlowEvent) => number)>; context?: Record<string, any>; clock?: { setTimeout(f: () => void, ms: number): any; clearTimeout(id: any): void };
}
/** The code of the error thrown when a flow goes round without anybody doing anything. */
export const LOOP: string;
export interface Model { id: string; root: any; nodes: Map<string, any>; edges: any[]; faults: { at: string; say: string }[] }
export interface Place { key: string; active: Set<any>; memory: Map<string, any>; log: any[]; edges: any[]; ended: boolean }
export function read(definition: Definition): Model;
/** `did` hears each small step and says whether its actions changed anything; `most` small steps are allowed (0: no place twice). */
export interface By { did?: (log: any[]) => boolean | void; most?: number }
export function first(model: Model, holds?: (edge: any, age: number) => boolean, by?: By): Place;
export function react(at: Place, event: string, holds?: (edge: any, age: number) => boolean, by?: By): Place | null;
export function events(at: Place): string[];
export function flow(definition: Definition, options?: Options): Running;
/** Joins a running flow to a piece of a page. Returns a function that lets go. */
export function bind(root: HTMLElement, flow: Running): () => void;
