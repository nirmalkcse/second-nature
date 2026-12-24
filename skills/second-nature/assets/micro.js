/**
 * second-nature · micro.js
 *
 * The part of a micro-interaction that CSS cannot do: clocks, the clipboard,
 * live regions, and deciding when a state has been on screen long enough.
 * The look and the motion are in micro.css; the reasoning is in
 * references/microinteractions.md. Built on physics.js and feedback.js.
 *
 *   rollNumber(el, value)          digits roll one line in the direction of the change
 *   copyButton(el, getText)        copies, confirms in place, reverts
 *   asyncButton(el, action)        idle, busy, then done or failed; no flash, no double submit
 *   toast(message, { action })     enters, waits, leaves; pauses on hover, focus and a hidden tab
 *   tooltipGroup(container)        a delay for the first tooltip, none for the next
 *   autosaveIndicator(el)          "Saving", "Saved", "Not saved", without flicker
 *   highlightChange(el)            the brief tint on a row that changed
 *   replay(el, attribute)          restart a one-shot CSS animation (shake, bump, flash)
 *   easeTheme(apply)               cross-fade a theme change as one picture
 *   scrollTopButton(el)            a back-to-top button that exists only when useful
 *   announce(message)              one polite live region for all of the above
 *
 * Every one of them:
 *   - sets state as attributes (data-state, aria-busy, data-visible) and leaves the look to CSS
 *   - says in words what it shows in motion, through the accessible name or a live region
 *   - plays haptics and sound through feedback.js, on the frame the state changes
 *   - returns { destroy() }
 *
 * The pure helpers at the top have no DOM and are tested in tests/micro.test.mjs.
 */

import { prefersReducedMotion } from './physics.js';
import { feedback as defaultFeedback } from './feedback.js';

const hasDOM = typeof document !== 'undefined';

/** The real clock. Tests pass their own. */
const TIMERS = {
  now: () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id),
};

/* ── Pure helpers (no DOM; tested in tests/micro.test.mjs) ───────────────── */

const isDigit = (char) => /\p{Nd}/u.test(char);

/**
 * Compare two formatted numbers character by character, aligned from the right, so the
 * units stay the units when a digit is gained or lost ("999" → "1,000").
 * Returns one entry per character of `next`, left to right:
 *   { char, digit, from, change }   change: 'same' | 'roll' | 'enter' | 'replace'
 * `from` is the digit that was in that place before, or null.
 */
export function diffDigits(prev, next) {
  const a = [...String(prev ?? '')];
  const b = [...String(next ?? '')];
  const offset = a.length - b.length;
  return b.map((char, i) => {
    const before = a[i + offset];
    const digit = isDigit(char);
    const wasDigit = before !== undefined && isDigit(before);
    let change = 'replace';
    if (before === undefined) change = 'enter';
    else if (before === char) change = 'same';
    else if (digit && wasDigit) change = 'roll';
    return { char, digit, from: wasDigit ? before : null, change };
  });
}

/**
 * Which way a number went: 1 up, −1 down, 0 unchanged. Numbers are compared as numbers.
 * Formatted strings are compared by their digits and sign, which is right whenever both
 * have the same number of decimal places ("£1,284.50" against "£1,290.00").
 */
export function rollDirection(prev, next) {
  const read = (v) => {
    if (typeof v === 'number') return v;
    const text = String(v ?? '');
    const digits = text.replace(/[^\p{Nd}]/gu, '');
    const n = digits ? Number(digits.replace(/\p{Nd}/gu, (d) => String(digitValue(d)))) : 0;
    return /^\s*[-−(]/.test(text) ? -n : n;
  };
  return Math.sign(read(next) - read(prev));
}

/** The value 0–9 of a decimal digit in any script. */
function digitValue(char) {
  const code = char.codePointAt(0);
  for (let zero = code; zero > code - 10; zero--) {
    if (!isDigit(String.fromCodePoint(zero - 1))) return code - zero;
  }
  return code % 10;
}

/**
 * When to show "busy" and when to show the result, for work that took `elapsedMs`.
 * Work that finishes inside `delay` never shows busy (most things finish first).
 * Once busy is shown it stays for at least `minimum`, so it cannot flash.
 *   busyWindow(90)   → { busyFrom: null, resultAt: 90 }
 *   busyWindow(200)  → { busyFrom: 150, resultAt: 550 }
 *   busyWindow(2000) → { busyFrom: 150, resultAt: 2000 }
 */
export function busyWindow(elapsedMs, { delay = 150, minimum = 400 } = {}) {
  if (elapsedMs <= delay) return { busyFrom: null, resultAt: elapsedMs };
  return { busyFrom: delay, resultAt: Math.max(elapsedMs, delay + minimum) };
}

/**
 * The same rule as busyWindow(), run against a clock. start() when work begins,
 * finish(result) when it ends. onBusy fires after `delay` if the work is still going;
 * onSettle(result) fires at once if busy was never shown, otherwise no sooner than
 * `minimum` after it appeared. A second start() while busy keeps busy on screen.
 */
export function busyGate({ delay = 150, minimum = 400, onBusy = () => {}, onSettle = () => {}, timers = TIMERS } = {}) {
  let startedAt = null;
  let busyAt = null;
  let delayTimer = null;
  let settleTimer = null;
  const clear = () => {
    if (delayTimer !== null) timers.clearTimeout(delayTimer);
    if (settleTimer !== null) timers.clearTimeout(settleTimer);
    delayTimer = settleTimer = null;
  };
  return {
    get pending() {
      return startedAt !== null;
    },
    get busy() {
      return busyAt !== null;
    },
    start() {
      if (settleTimer !== null) timers.clearTimeout(settleTimer);
      settleTimer = null;
      if (startedAt !== null) return; // already running: keep the first clock, and busy if it is showing
      startedAt = timers.now();
      delayTimer = timers.setTimeout(() => {
        delayTimer = null;
        busyAt = timers.now();
        onBusy();
      }, delay);
    },
    finish(result) {
      if (startedAt === null) return;
      const settle = () => {
        clear();
        startedAt = busyAt = null;
        onSettle(result);
      };
      if (busyAt === null) return settle();
      const wait = busyAt + minimum - timers.now();
      if (wait <= 0) return settle();
      if (settleTimer !== null) timers.clearTimeout(settleTimer);
      settleTimer = timers.setTimeout(settle, wait);
    },
    cancel() {
      clear();
      startedAt = busyAt = null;
    },
  };
}

/**
 * A countdown that can be paused. Used by toast(): the clock stops while the pointer is
 * over it or focus is inside it. resume(atLeast) guarantees that much time after a pause,
 * so a toast never vanishes the instant the pointer leaves.
 */
export function pausableTimer(ms, fn, timers = TIMERS) {
  let remaining = ms;
  let startedAt = 0;
  let id = null;
  let done = false;
  const left = () => (id === null ? remaining : Math.max(0, remaining - (timers.now() - startedAt)));
  const api = {
    get remaining() {
      return left();
    },
    get running() {
      return id !== null;
    },
    pause() {
      if (id === null) return;
      remaining = left();
      timers.clearTimeout(id);
      id = null;
    },
    resume(atLeast = 0) {
      if (done || id !== null) return;
      remaining = Math.max(remaining, atLeast);
      startedAt = timers.now();
      id = timers.setTimeout(() => {
        id = null;
        done = true;
        remaining = 0;
        fn();
      }, remaining);
    },
    cancel() {
      if (id !== null) timers.clearTimeout(id);
      id = null;
      done = true;
    },
  };
  api.resume();
  return api;
}

/**
 * How long a tooltip should wait. The first one waits `delay`; one asked for within
 * `cooldown` of the last one closing does not wait at all, because the person is
 * now scanning, not hesitating.
 */
export function tooltipDelay(nowMs, lastHiddenAt, { delay = 500, cooldown = 300 } = {}) {
  return nowMs - lastHiddenAt <= cooldown ? 0 : delay;
}

/**
 * The state of a character counter or any quota.
 *   countState(120, 160) → { value: 0.75, level: 'quiet', remaining: 40 }
 * `level` is 'quiet' below `warnAt` of the limit, 'near' from there to the limit, 'over' beyond.
 * `value` is clamped to 0–1 for the meter; `remaining` goes negative when over.
 */
export function countState(length, limit, { warnAt = 0.8 } = {}) {
  const ratio = limit > 0 ? length / limit : 0;
  const level = length > limit ? 'over' : ratio >= warnAt ? 'near' : 'quiet';
  return { value: Math.min(1, Math.max(0, ratio)), level, remaining: limit - length };
}

/** A back-to-top button earns its place after `screens` viewports of scrolling. */
export function scrollTopVisible(scrollY, viewportHeight, screens = 1.5) {
  return viewportHeight > 0 && scrollY > viewportHeight * screens;
}

/** 'a' ↔ 'b'. Two identical keyframe sets under two names restart an animation with no forced layout. */
export function alternate(current) {
  return current === 'a' ? 'b' : 'a';
}

/* ── Live region ─────────────────────────────────────────────────────────── */

let liveRegion = null;

/**
 * Say something to assistive technology without moving focus. One shared, polite region:
 * it waits for the person to finish what they are hearing. Use it for outcomes
 * ("Copied", "Saved", "3 new results"), never for a running commentary.
 */
export function announce(message) {
  if (!hasDOM) return;
  if (!liveRegion || !liveRegion.isConnected) {
    liveRegion = document.createElement('div');
    liveRegion.className = 'sn-m-sr';
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    // Hidden even if micro.css is not loaded.
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    document.body.append(liveRegion);
  }
  const region = liveRegion;
  region.textContent = ''; // so that the same message twice is announced twice
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

/* ── replay · highlightChange ────────────────────────────────────────────── */

/**
 * Restart a one-shot CSS animation that is keyed on an attribute with the values a and b
 * (data-shake, data-bump, data-flash in micro.css).
 *   replay(field, 'data-shake')
 */
export function replay(el, attribute) {
  el.setAttribute(attribute, alternate(el.getAttribute(attribute)));
  return el;
}

/**
 * Tint a row that changed, then let the tint fade (the .sn-m-flash recipe).
 * Pass `message` to tell screen-reader users what changed; the tint alone tells them nothing.
 */
export function highlightChange(el, { message } = {}) {
  el.classList.add('sn-m-flash');
  replay(el, 'data-flash');
  if (message) announce(message);
  return {
    destroy() {
      el.removeAttribute('data-flash');
    },
  };
}

/* ── rollNumber ──────────────────────────────────────────────────────────── */

const rolls = new WeakMap();
const defaultFormat = (value) => (typeof value === 'number' ? new Intl.NumberFormat().format(value) : String(value));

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
export function rollNumber(el, value, { format = defaultFormat, settleMs = 460 } = {}) {
  const existing = rolls.get(el);
  if (existing) {
    existing.set(value);
    return existing;
  }

  const spoken = document.createElement('span');
  spoken.className = 'sn-m-sr';
  const face = document.createElement('span');
  face.setAttribute('aria-hidden', 'true');
  el.classList.add('sn-m-roll');
  el.replaceChildren(spoken, face);

  let shown = null; // the text on screen
  let shownValue = null;
  let latest = value;
  let slots = []; // nodes, right to left
  let busyUntil = 0;
  let timer = null;

  const makeSlot = () => {
    const slot = document.createElement('span');
    slot.className = 'sn-m-roll-slot';
    const sizer = document.createElement('span');
    sizer.className = 'sn-m-roll-sizer';
    const strip = document.createElement('span');
    strip.className = 'sn-m-roll-strip';
    strip.append(document.createElement('span'), document.createElement('span'));
    slot.append(sizer, strip);
    return slot;
  };

  const setDigit = (slot, from, to, direction) => {
    const [sizer, strip] = slot.children;
    const [top, bottom] = strip.children;
    sizer.textContent = to;
    if (direction === 0) {
      top.textContent = to;
      bottom.textContent = '';
      strip.removeAttribute('data-roll');
      strip.removeAttribute('data-tick');
      return;
    }
    // Rising: the old digit leaves upward and the new one follows it. Falling: the reverse.
    top.textContent = direction > 0 ? (from ?? '') : to;
    bottom.textContent = direction > 0 ? to : (from ?? '');
    strip.setAttribute('data-roll', direction > 0 ? 'up' : 'down');
    replay(strip, 'data-tick');
  };

  const render = (text, direction) => {
    const plan = diffDigits(shown ?? '', text);
    const next = [];
    for (let i = plan.length - 1, r = 0; i >= 0; i--, r++) {
      const part = plan[i];
      let node = slots[r];
      const wanted = part.digit ? 'sn-m-roll-slot' : 'sn-m-roll-static';
      const fresh = !node || node.className !== wanted;
      if (fresh) {
        const made = part.digit ? makeSlot() : document.createElement('span');
        made.className = wanted;
        if (node) node.replaceWith(made);
        else face.prepend(made);
        node = made;
      }
      if (!part.digit) node.textContent = part.char;
      else if (fresh || part.change !== 'same') setDigit(node, fresh ? null : part.from, part.char, shown === null ? 0 : direction || 1);
      next.push(node);
    }
    for (let r = plan.length; r < slots.length; r++) slots[r].remove();
    slots = next;
    shown = text;
    spoken.textContent = text;
  };

  const flush = () => {
    timer = null;
    const text = format(latest);
    if (text === shown) return;
    const direction = shown === null ? 0 : rollDirection(typeof latest === 'number' && typeof shownValue === 'number' ? shownValue : shown, typeof latest === 'number' && typeof shownValue === 'number' ? latest : text);
    const moving = shown !== null && !prefersReducedMotion();
    render(text, direction);
    shownValue = latest;
    if (moving) busyUntil = TIMERS.now() + settleMs;
  };

  const api = {
    get value() {
      return latest;
    },
    set(next) {
      latest = next;
      const wait = busyUntil - TIMERS.now();
      if (wait > 0) {
        if (timer === null) timer = setTimeout(flush, wait);
        return;
      }
      flush();
    },
    destroy() {
      if (timer !== null) clearTimeout(timer);
      rolls.delete(el);
      el.classList.remove('sn-m-roll');
      el.textContent = shown ?? '';
    },
  };
  rolls.set(el, api);
  flush();
  return api;
}

/* ── copyButton ──────────────────────────────────────────────────────────── */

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
export function copyButton(el, getText, { resetMs = 1500, feedback = defaultFeedback, messages = { done: 'Copied', failed: 'Could not copy. Select the text and copy it.' } } = {}) {
  let timer = null;
  if (!el.dataset.state) el.dataset.state = 'idle';

  const onClick = async () => {
    clearTimeout(timer);
    let ok = true;
    try {
      const text = typeof getText === 'function' ? await getText() : String(getText ?? '');
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    el.dataset.state = ok ? 'done' : 'failed';
    feedback.play(ok ? 'light' : 'error');
    announce(ok ? messages.done : messages.failed);
    timer = setTimeout(() => {
      el.dataset.state = 'idle';
    }, ok ? resetMs : resetMs * 2);
  };

  el.addEventListener('click', onClick);
  return {
    destroy() {
      clearTimeout(timer);
      el.removeEventListener('click', onClick);
      el.dataset.state = 'idle';
    },
  };
}

/* ── asyncButton ─────────────────────────────────────────────────────────── */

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
 * Silence is not a refusal. When `action` has not answered after `limit` (20 s), the button gives up
 * waiting and says so: state `unknown`, where the work may or may not have been done. `action`
 * gets `{ signal }` as its second argument, which is aborted then: pass it to fetch. A late answer
 * is ignored. Say "not saved" only when the server said so.
 */
export function asyncButton(el, action, { delay = 150, minimum = 400, resultMs = 1600, limit = 20_000, feedback = defaultFeedback, messages = {} } = {}) {
  const words = { done: 'Done', failed: 'That did not work. Try again.', unknown: 'No answer came. It may still have worked: look before you try again.', ...messages };
  let running = false;
  let resetTimer = null;
  let late = null;
  let turn = 0;
  if (!el.dataset.state) el.dataset.state = 'idle';

  const gate = busyGate({
    delay,
    minimum,
    onBusy: () => {
      el.dataset.state = 'busy';
    },
    onSettle: (ok) => {
      running = false;
      el.removeAttribute('aria-busy');
      el.removeAttribute('aria-disabled');
      // a button drawn before there was a third answer has no words for it: it goes back to rest, and the message is still said
      el.dataset.state = ok === null ? (el.querySelector?.('[data-when="unknown"]') ? 'unknown' : 'idle') : ok ? 'done' : 'failed';
      feedback.play(ok ? 'success' : 'error');
      announce(ok === null ? words.unknown : ok ? words.done : words.failed);
      resetTimer = setTimeout(() => {
        el.dataset.state = 'idle';
      }, ok === null ? resultMs * 3 : resultMs);
    },
  });

  const onClick = (event) => {
    if (running) {
      event.preventDefault();
      return;
    }
    running = true;
    clearTimeout(resetTimer);
    el.setAttribute('aria-busy', 'true');
    el.setAttribute('aria-disabled', 'true');
    gate.start();
    const mine = ++turn;
    const stop = typeof AbortController === 'function' ? new AbortController() : null;
    const over = (ok) => {
      if (mine !== turn) return; // the answer of a press that was given up on
      turn++;
      clearTimeout(late);
      gate.finish(ok);
    };
    if (limit > 0 && Number.isFinite(limit)) {
      late = setTimeout(() => {
        stop?.abort();
        over(null);
      }, limit);
    }
    Promise.resolve()
      .then(() => action(event, { signal: stop?.signal }))
      .then(
        () => over(true),
        () => over(false),
      );
  };

  el.addEventListener('click', onClick);
  return {
    destroy() {
      gate.cancel();
      turn++;
      clearTimeout(late);
      clearTimeout(resetTimer);
      el.removeEventListener('click', onClick);
      el.removeAttribute('aria-busy');
      el.removeAttribute('aria-disabled');
      el.dataset.state = 'idle';
    },
  };
}

/* ── autosaveIndicator ───────────────────────────────────────────────────── */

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
export function autosaveIndicator(el, { delay = 300, minimum = 600, messages = { failed: 'Your changes were not saved.' } } = {}) {
  let pending = 0;
  let anyFailed = false;
  if (!el.dataset.state) el.dataset.state = 'idle';

  const gate = busyGate({
    delay,
    minimum,
    onBusy: () => {
      el.dataset.state = 'busy';
    },
    onSettle: (ok) => {
      el.dataset.state = ok ? 'done' : 'failed';
      if (!ok) announce(messages.failed);
    },
  });

  const end = (ok) => {
    if (!ok) anyFailed = true;
    pending = Math.max(0, pending - 1);
    if (pending === 0) gate.finish(!anyFailed);
  };

  const api = {
    saving() {
      if (pending === 0) anyFailed = false;
      pending += 1;
      gate.start();
    },
    saved: () => end(true),
    failed: () => end(false),
    /** Follow a promise: resolves to "Saved", rejects to "Not saved". Returns the same promise. */
    track(promise) {
      api.saving();
      promise.then(
        () => end(true),
        () => end(false),
      );
      return promise;
    },
    destroy() {
      gate.cancel();
      el.dataset.state = 'idle';
    },
  };
  return api;
}

/* ── toast ───────────────────────────────────────────────────────────────── */

let toastRegion = null;
let currentToast = null;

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
export function toast(message, { duration, action, onAction, feedback = defaultFeedback, haptic = null } = {}) {
  if (!toastRegion || !toastRegion.isConnected) {
    toastRegion = document.createElement('div');
    toastRegion.className = 'sn-m-toasts';
    toastRegion.setAttribute('role', 'status');
    toastRegion.setAttribute('aria-live', 'polite');
    document.body.append(toastRegion);
  }
  currentToast?.dismiss();

  const before = document.activeElement;
  const el = document.createElement('div');
  el.className = 'sn-m-toast';
  const text = document.createElement('span');
  text.textContent = message;
  el.append(text);

  let gone = false;
  const holds = new Set();
  const timer = pausableTimer(duration ?? (action ? 8000 : 5000), () => api.dismiss());
  const hold = (why) => {
    holds.add(why);
    timer.pause();
  };
  const release = (why) => {
    holds.delete(why);
    if (holds.size === 0) timer.resume(1500);
  };
  const onVisibility = () => (document.hidden ? hold('hidden') : release('hidden'));

  const api = {
    element: el,
    dismiss() {
      if (gone) return;
      gone = true;
      timer.cancel();
      document.removeEventListener('visibilitychange', onVisibility);
      if (currentToast === api) currentToast = null;
      if (el.contains(document.activeElement) && before instanceof HTMLElement) before.focus();
      el.setAttribute('data-leaving', '');
      const remove = () => el.remove();
      el.addEventListener('transitionend', remove, { once: true });
      setTimeout(remove, 400);
    },
    destroy() {
      api.dismiss();
    },
  };

  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sn-m-toast-action';
    button.textContent = action;
    button.addEventListener('click', () => {
      onAction?.();
      api.dismiss();
    });
    el.append(button);
  }

  el.addEventListener('pointerenter', () => hold('hover'));
  el.addEventListener('pointerleave', () => release('hover'));
  el.addEventListener('focusin', () => hold('focus'));
  el.addEventListener('focusout', () => release('focus'));
  el.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') api.dismiss();
  });
  document.addEventListener('visibilitychange', onVisibility);
  if (document.hidden) hold('hidden');

  currentToast = api;
  const region = toastRegion;
  requestAnimationFrame(() => {
    if (gone) return;
    region.append(el);
    if (haptic) feedback.play(haptic);
  });
  return api;
}

/* ── tooltipGroup ────────────────────────────────────────────────────────── */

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
export function tooltipGroup(container, { delay = 500, cooldown = 300, host = '.sn-m-tip-host' } = {}) {
  let warmTimer = null;
  let coolTimer = null;
  let lastHiddenAt = -Infinity;
  container.style.setProperty('--sn-m-tip-delay', `${delay}ms`);

  const hostOf = (target) => (target instanceof Element ? target.closest(host) : null);

  const over = (event) => {
    if (event.pointerType === 'touch') return;
    const h = hostOf(event.target);
    if (!h || !container.contains(h) || h.contains(event.relatedTarget)) return;
    clearTimeout(coolTimer);
    clearTimeout(warmTimer);
    const wait = container.hasAttribute('data-warm') ? 0 : tooltipDelay(TIMERS.now(), lastHiddenAt, { delay, cooldown });
    if (wait === 0) container.setAttribute('data-warm', '');
    else warmTimer = setTimeout(() => container.setAttribute('data-warm', ''), wait);
  };

  const out = (event) => {
    if (event.pointerType === 'touch') return;
    const h = hostOf(event.target);
    if (!h || h.contains(event.relatedTarget)) return;
    h.removeAttribute('data-dismissed');
    clearTimeout(warmTimer);
    if (container.hasAttribute('data-warm')) lastHiddenAt = TIMERS.now();
    clearTimeout(coolTimer);
    coolTimer = setTimeout(() => container.removeAttribute('data-warm'), cooldown);
  };

  const key = (event) => {
    if (event.key !== 'Escape') return;
    for (const h of container.querySelectorAll(host)) {
      if (h.matches(':hover') || h.contains(document.activeElement)) h.setAttribute('data-dismissed', '');
    }
  };

  const blur = (event) => hostOf(event.target)?.removeAttribute('data-dismissed');

  container.addEventListener('pointerover', over);
  container.addEventListener('pointerout', out);
  container.addEventListener('focusout', blur);
  document.addEventListener('keydown', key);
  return {
    destroy() {
      clearTimeout(warmTimer);
      clearTimeout(coolTimer);
      container.removeEventListener('pointerover', over);
      container.removeEventListener('pointerout', out);
      container.removeEventListener('focusout', blur);
      document.removeEventListener('keydown', key);
      container.removeAttribute('data-warm');
      container.style.removeProperty('--sn-m-tip-delay');
    },
  };
}

/* ── easeTheme ───────────────────────────────────────────────────────────── */

/**
 * Change the theme as one cross-fade (the theme recipe in micro.css).
 *
 *   easeTheme(() => { document.documentElement.dataset.theme = 'dark'; })
 *
 * Uses a same-document view transition where there is one; otherwise applies the change
 * at once. The page does not take input during the fade, so the token keeps it to 240 ms.
 */
export function easeTheme(apply) {
  const root = document.documentElement;
  if (typeof document.startViewTransition !== 'function') {
    apply();
    return { destroy() {} };
  }
  root.setAttribute('data-sn-m-theme', '');
  const transition = document.startViewTransition(() => apply());
  const done = () => root.removeAttribute('data-sn-m-theme');
  transition.ready.catch(() => {}); // a skipped transition rejects here; the theme has still changed
  transition.finished.then(done, done);
  return {
    destroy() {
      transition.skipTransition();
      done();
    },
  };
}

/* ── scrollTopButton ─────────────────────────────────────────────────────── */

/**
 * A back-to-top button that is there only when it would save effort (the .sn-m-top recipe).
 *
 *   scrollTopButton(button, { focusTarget: document.querySelector('h1') })
 *
 * Appears after `screens` viewports of scrolling. On press it scrolls to the top (at once
 * under reduced motion) and moves focus there too, so a keyboard user is not left at the
 * bottom of the tab order.
 */
export function scrollTopButton(el, { screens = 1.5, focusTarget = null } = {}) {
  let frame = 0;
  const update = () => {
    frame = 0;
    el.toggleAttribute('data-visible', scrollTopVisible(window.scrollY, window.innerHeight, screens));
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const onClick = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    const target = focusTarget ?? document.body;
    if (target !== document.body && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  el.addEventListener('click', onClick);
  update();
  return {
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('click', onClick);
      el.removeAttribute('data-visible');
    },
  };
}
