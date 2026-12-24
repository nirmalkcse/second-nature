import type { Colour, Spring, Point, Controller } from './common.js';
// Type declarations for skills/second-nature/assets/micro.js (import 'second-nature-design/micro').
// Generated from the source and its JSDoc, then reviewed. Comments are the source's own.

/**
 * Compare two formatted numbers character by character, aligned from the right, so the
 * units stay the units when a digit is gained or lost ("999" → "1,000").
 * Returns one entry per character of `next`, left to right:
 *   { char, digit, from, change }   change: 'same' | 'roll' | 'enter' | 'replace'
 * `from` is the digit that was in that place before, or null.
 */
export function diffDigits(prev: HTMLElement, next: HTMLElement): any;

/**
 * Which way a number went: 1 up, −1 down, 0 unchanged. Numbers are compared as numbers.
 * Formatted strings are compared by their digits and sign, which is right whenever both
 * have the same number of decimal places ("£1,284.50" against "£1,290.00").
 */
export function rollDirection(prev: HTMLElement, next: HTMLElement): any;

/**
 * When to show "busy" and when to show the result, for work that took `elapsedMs`.
 * Work that finishes inside `delay` never shows busy (most things finish first).
 * Once busy is shown it stays for at least `minimum`, so it cannot flash.
 *   busyWindow(90)   → { busyFrom: null, resultAt: 90 }
 *   busyWindow(200)  → { busyFrom: 150, resultAt: 550 }
 *   busyWindow(2000) → { busyFrom: 150, resultAt: 2000 }
 */
export function busyWindow(elapsedMs: number, options?: { delay?: number; minimum?: number }): any;

/**
 * The same rule as busyWindow(), run against a clock. start() when work begins,
 * finish(result) when it ends. onBusy fires after `delay` if the work is still going;
 * onSettle(result) fires at once if busy was never shown, otherwise no sooner than
 * `minimum` after it appeared. A second start() while busy keeps busy on screen.
 */
export function busyGate(options?: { delay?: number; minimum?: number; onBusy?: (...args: any[]) => any; onSettle?: (...args: any[]) => any; timers?: any }): any;

/**
 * A countdown that can be paused. Used by toast(): the clock stops while the pointer is
 * over it or focus is inside it. resume(atLeast) guarantees that much time after a pause,
 * so a toast never vanishes the instant the pointer leaves.
 */
export function pausableTimer(ms: number, fn: (...args: any[]) => any, timers?: any): any;

/**
 * How long a tooltip should wait. The first one waits `delay`; one asked for within
 * `cooldown` of the last one closing does not wait at all, because the person is
 * now scanning, not hesitating.
 */
export function tooltipDelay(nowMs: number, lastHiddenAt: number, options?: { delay?: number; cooldown?: number }): any;

/**
 * The state of a character counter or any quota.
 *   countState(120, 160) → { value: 0.75, level: 'quiet', remaining: 40 }
 * `level` is 'quiet' below `warnAt` of the limit, 'near' from there to the limit, 'over' beyond.
 * `value` is clamped to 0–1 for the meter; `remaining` goes negative when over.
 */
export function countState(length: number, limit: number, options?: { warnAt?: number }): any;

/** A back-to-top button earns its place after `screens` viewports of scrolling. */
export function scrollTopVisible(scrollY: number, viewportHeight: number, screens?: number): any;

/** 'a' ↔ 'b'. Two identical keyframe sets under two names restart an animation with no forced layout. */
export function alternate(current: any): any;

/**
 * Say something to assistive technology without moving focus. One shared, polite region:
 * it waits for the person to finish what they are hearing. Use it for outcomes
 * ("Copied", "Saved", "3 new results"), never for a running commentary.
 */
export function announce(message: string): any;

/**
 * Restart a one-shot CSS animation that is keyed on an attribute with the values a and b
 * (data-shake, data-bump, data-flash in micro.css).
 *   replay(field, 'data-shake')
 */
export function replay(el: HTMLElement, attribute: string): any;

/**
 * Tint a row that changed, then let the tint fade (the .sn-m-flash recipe).
 * Pass `message` to tell screen-reader users what changed; the tint alone tells them nothing.
 */
export function highlightChange(el: HTMLElement, options?: { message?: string }): Controller;

/**
 * A number whose digits roll when it changes.
 *
 *   const total = rollNumber(el, 1284, { format: (n) => pounds.format(n) });
 *   total.set(1312);            // or call rollNumber(el, 1312) again
 *
 * Only the digits that changed move, one line, up when the number rose and down when it
 * fell. A change that arrives while a roll is running waits for it and then goes straight
 * to the latest value, so a fast feed never restarts the motion mid-flight. Screen readers
 * get the plain text, not ten spans.
 */
export function rollNumber(el: HTMLElement, value: number, options?: { format?: any; settleMs?: number }): any;

/**
 * Copy on press, confirm in the button itself, revert.
 *
 *   copyButton(button, () => location.href)
 *
 * The button holds a .sn-m-swap with data-when="idle", "done" and "failed" labels.
 * The confirmation lasts `resetMs` (1.5 s: long enough to read one word, short enough
 * that the button is itself again before it is needed). If the clipboard refuses, the
 * button says so instead of pretending.
 */
export function copyButton(el: HTMLElement, getText: (...args: any[]) => any, options?: { resetMs?: number; feedback?: any; messages?: Record<string, any> }): Controller;

/**
 * A button that becomes its busy state and then its result.
 *
 *   asyncButton(button, () => fetch('/save', { method: 'POST' }).then(check))
 *
 * `action` returns a promise. On the first press the button is locked (aria-disabled and
 * aria-busy, not `disabled`, so keyboard focus stays where it is) and further presses are
 * ignored: no double submit. Busy appears only if the work outlasts `delay`, stays at
 * least `minimum`, then the result shows for `resultMs` and the button returns to idle.
 * The outcome is also announced, and played as a success or error notification.
 *
 * Silence is not a refusal. After `limit` ms (20 000) without an answer the state is `unknown`
 * and `messages.unknown` is said. `action` gets `{ signal }` as its second argument, aborted then.
 */
export function asyncButton(el: HTMLElement, action: (event: Event, more: { signal?: AbortSignal }) => any, options?: { delay?: number; minimum?: number; resultMs?: number; limit?: number; feedback?: any; messages?: { done?: string; failed?: string; unknown?: string } }): Controller;

/**
 * "Saving", "Saved", "Not saved", without flicker.
 *
 *   const save = autosaveIndicator(el);
 *   field.addEventListener('input', () => save.track(api.save(field.value)));
 *
 * `el` holds a .sn-m-swap with data-when="idle", "busy", "done" and "failed" labels.
 * A save that returns inside `delay` goes straight to "Saved"; once "Saving" is shown it
 * stays `minimum`; overlapping saves count as one. "Saved" stays until the next save
 * starts: it is a fact the person may want to check, not a notification. Only failure is
 * announced, because announcing every save would talk over the person's typing.
 */
export function autosaveIndicator(el: HTMLElement, options?: { delay?: number; minimum?: number; messages?: Record<string, any> }): any;

/**
 * A message that enters, waits and leaves.
 *
 *   toast('Invoice archived', { action: 'Undo', onAction: restore })
 *
 * It waits about 5 s (8 s with an action), and the clock stops while the pointer is over
 * it, while focus is inside it and while the tab is hidden, then allows at least 1.5 s more.
 * One at a time: a new toast replaces the current one. The region is a polite status
 * region that exists before the text is added, so the message is announced without
 * taking focus. Escape dismisses it, and focus returns to where it was.
 * Use it to confirm, never to report an error and never as the only way to undo.
 */
export function toast(message: string, options?: { duration?: number; action?: (...args: any[]) => any; onAction?: (...args: any[]) => any; feedback?: any; haptic?: any }): any;

/**
 * Delay-then-instant for a group of tooltips (the .sn-m-tip recipe).
 *
 *   tooltipGroup(toolbar)
 *
 * CSS already delays each tooltip by --sn-m-tip-delay. This marks the container
 * data-warm once one has been shown, so its neighbours appear at once, and cools it
 * `cooldown` ms after the pointer leaves the last one. Escape hides the open tooltip
 * without moving focus (WCAG 2.2, SC 1.4.13). Touch is ignored: it has no hover.
 */
export function tooltipGroup(container: HTMLElement, options?: { delay?: number; cooldown?: number; host?: string }): Controller;

/**
 * Change the theme as one cross-fade (the theme recipe in micro.css).
 *
 *   easeTheme(() => { document.documentElement.dataset.theme = 'dark'; })
 *
 * Uses a same-document view transition where there is one; otherwise applies the change
 * at once. The page does not take input during the fade, so the token keeps it to 240 ms.
 */
export function easeTheme(apply: (...args: any[]) => any): Controller;

/**
 * A back-to-top button that is there only when it would save effort (the .sn-m-top recipe).
 *
 *   scrollTopButton(button, { focusTarget: document.querySelector('h1') })
 *
 * Appears after `screens` viewports of scrolling. On press it scrolls to the top (at once
 * under reduced motion) and moves focus there too, so a keyboard user is not left at the
 * bottom of the tab order.
 */
export function scrollTopButton(el: HTMLElement, options?: { screens?: number; focusTarget?: any }): Controller;
