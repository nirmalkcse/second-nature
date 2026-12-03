/**
 * second-nature · src/motion.mjs
 *
 * The motion vocabulary of the API, over assets/physics.js: springs described the way designers
 * tune them (duration and bounce), their CSS form, sampled curves, and the gesture helpers.
 */
import * as physics from '../skills/second-nature/assets/physics.js';
import { usageError, closest } from './core.mjs';

const { SPRINGS, springFromBounce, springFromPhysical, springToCSS, settleTime, springAt } = physics;

/**
 * A spring from a preset name ('snappy'), from duration and bounce (0.4, 0.2), from
 * { duration, bounce }, or from { stiffness, damping, mass }. Returns the physical parameters plus
 * settleMs (time to rest), overshoot (percent past the target) and css ({ easing, durationMs }).
 */
export function spring(input = 0.5, bounce = 0) {
  let s;
  if (typeof input === 'string') {
    s = SPRINGS[input];
    if (!s) {
      const near = closest(input, Object.keys(SPRINGS));
      throw usageError(`No spring preset "${input}".`, `${near ? `Did you mean "${near}"? ` : ''}Presets: ${Object.keys(SPRINGS).join(', ')}.`);
    }
  } else if (input && typeof input === 'object' && 'stiffness' in input) {
    const { stiffness, damping = 10, mass = 1 } = input;
    if (!(stiffness > 0) || !(mass > 0) || !(damping >= 0)) throw usageError('stiffness and mass must be above 0, damping 0 or more.');
    s = springFromPhysical({ stiffness, damping, mass });
  } else {
    const d = typeof input === 'object' && input ? input.duration ?? 0.5 : input;
    const b = typeof input === 'object' && input ? input.bounce ?? 0 : bounce;
    if (!(d >= 0.05 && d <= 5)) throw usageError(`Spring duration must be 0.05 to 5 seconds (got ${d}).`);
    if (!(b >= -1 && b <= 1)) throw usageError(`Spring bounce must be between -1 and 1 (got ${b}).`);
    s = springFromBounce(d, b);
  }
  const settle = settleTime({ spring: s });
  let peak = 1;
  for (let t = 0; t < settle; t += 1 / 240) peak = Math.max(peak, springAt(t, { spring: s }).value);
  return { ...s, settleMs: Math.round(settle * 1000), overshoot: Math.round((peak - 1) * 1000) / 10, css: springToCSS(s) };
}

/** A spring as a CSS transition value: "442ms linear(…)". Takes what spring() takes, or a spring. */
export function springCSS(input = 'smooth', bounce) {
  const s = input && typeof input === 'object' && 'dampingRatio' in input ? input : spring(input, bounce);
  const { easing, durationMs } = springToCSS(s);
  return { easing, durationMs, value: `${durationMs}ms ${easing}` };
}

/** The spring's position from 0 to 1 sampled `count` times over its settle time. */
export function springCurve(input, { count = 120 } = {}) {
  const s = input && typeof input === 'object' && 'dampingRatio' in input ? input : spring(input);
  const end = settleTime({ spring: s });
  return Array.from({ length: count }, (_, i) => {
    const t = (i / (count - 1)) * end;
    return { t: Math.round(t * 10000) / 10000, value: springAt(t, { spring: s }).value };
  });
}

/**
 * Rubber-band resistance: how far content shows when dragged `overshoot` px past an edge of a
 * `dimension` px container. Follows less the further it is pulled, and never passes `dimension`.
 */
export const rubberBand = (overshoot, dimension, coefficient = 0.55) => physics.rubberband(overshoot, dimension, coefficient);
/** A value clamped to [min, max] with rubber-band resistance outside. */
export const rubberBandClamp = physics.rubberbandClamp;
/** How far momentum carries from a release velocity (px/s); deceleration 0.998 per ms by default. */
export const momentum = (velocity, decelerationRate = physics.DECELERATION.normal) => physics.project(velocity, decelerationRate);

export { SPRINGS, physics };
