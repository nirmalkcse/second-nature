/** What the traced pages share: a canvas over the whole page, a rougher picture for ?draft, and window.ready when it rests. */
import { tracer } from '../../skills/second-nature/assets/trace.js';

export const draft = new URLSearchParams(location.search).has('draft');
/** The circle is 352 of 800 high, so a ball of radius r seen from d fills it at this focal length (the frame is two to one). */
export const focalFor = (r, d) => (0.44 * 9 * Math.sqrt(d * d - r * r)) / r;
/** The same for a flat disc of radius r, facing the lens at d. */
export const focalForDisc = (r, d) => (0.44 * 9 * d) / r;

export function picture(scene, { samples = 600, ...options } = {}) {
  const canvas = document.querySelector('canvas');
  return tracer(canvas, scene, { width: 1600, height: 800, maxPixels: 2e6, samples: draft ? 48 : samples, seconds: 60, budget: 60, vignette: 0, glare: 0.02, ...options,
    onstate: (s) => { document.title = `${s.phase} ${s.samples}`; if (s.phase === 'rest') window.ready = true; }, onfail: (why) => { document.title = why; console.error(why); } });
}
