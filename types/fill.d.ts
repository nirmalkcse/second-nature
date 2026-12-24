/** A page that asks its owner for what only they know. See assets/fill.js. */
export interface Gap { name: string; ask: string; kind: string; example: boolean; long: boolean; value: string }
export type Answers = Record<string, string>;
export const WORDS: Record<string, any>;
/** What is still asked for on the page, once each, in its order. */
export function gaps(root?: ParentNode): Gap[];
/** The page as text, with the answers in it and nothing of this tool left. What nobody answered says `later` ("to follow"). */
export function finished(answers: Answers, doc?: Document, later?: string): string;
/** The answers as lines, to paste into a message. */
export function told(answers: Answers, root?: ParentNode): string;
/** Shows the bar of a draft. Null when nothing is asked for. */
export function fill(options?: { words?: Record<string, any>; save?: boolean; key?: string }): { host: HTMLElement; open(): Gap[]; answers(): Answers } | null;
