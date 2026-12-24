/**
 * second-nature · templates/motion/motion-kit.tsx
 *
 * Four pieces for Motion in React: springs as tokens, a card that opens into its own page, a list whose gap closes
 * at once, and a list put in order by hand. Made for motion 15.0.3 and react 19.3.1, tested with those.
 *
 *   <Settings>                                    one spring and one rule for reduced motion, for everything inside
 *     <Opening items={packets} />                 the picture and the title travel; nothing is drawn twice
 *     <Leaving items={notes} onRemove={…} />      out quickly, neighbours move while it goes
 *     <Ordering items={jobs} onOrder={…} label="Jobs for today" />
 *   </Settings>
 *
 * EDIT HERE: `springs` (one tempo for the product; the names match assets/physics.js) and the custom properties
 * at the top of `css`. Why stiffness and damping: with `duration`, Motion ends the spring exactly then, so the same
 * two numbers run about a third shorter than in SwiftUI, Flutter and physics.js. spring() below makes them equal.
 *
 * With reduced motion the picture is in its new place at once while the page fades in round it, rows change places
 * without travelling, and a drag still follows the hand. Full `motion` is about 59 KB gzipped. In Next.js this is a client component.
 *
 * Exports: spring, springs, Settings, Opening, Leaving, Ordering, css.
 */
'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, MotionConfig, Reorder, motion, useDragControls } from 'motion/react';

/** duration: how long it looks (s). bounce: 0 none, 0.15 a little, 0.3 plainly. */
export const spring = (duration: number, bounce = 0) => ({ type: 'spring' as const, mass: 1, stiffness: ((2 * Math.PI) / duration) ** 2, damping: ((1 - bounce) * 4 * Math.PI) / duration });

export const springs = {
  micro: spring(0.2), // a press let go, a switch
  swift: spring(0.3), // menus, tabs, a row closing up
  smooth: spring(0.5), // a card opening, anything large
  release: spring(0.4, 0.2), // let go after a drag: the hand gave it the energy
};
/** Leaving is quicker and plainer than arriving. */
const gone = { duration: 0.16, ease: [0.4, 0, 1, 1] as const };

export function Settings({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={springs.swift}><style href="sn-motion-kit" precedence="default">{css}</style>{children}</MotionConfig>;
}

/* ── A card opens into its page ─────────────────────────────────────────── */

export interface Card { id: string; title: string; note: string; picture: ReactNode; body: ReactNode }

export function Opening({ items, close = 'Close' }: { items: Card[]; close?: string }) {
  const [open, setOpen] = useState<string | null>(null), name = useId(), from = useRef<HTMLButtonElement | null>(null), card = items.find((i) => i.id === open);
  useEffect(() => { if (!open) from.current?.focus({ preventScroll: true }); }, [open]); // after the list is live again, not before
  return (
    <div className="mk-opening">
      <ul className="mk-cards" inert={!!card}>
        {items.map((i) => (
          <li key={i.id}>
            <button type="button" aria-haspopup="dialog" onClick={(e) => { from.current = e.currentTarget; setOpen(i.id); }}>
              {/* The picture is 4:5 here and on the page. Motion scales the frame, so a frame that changed its shape would stretch what is in it. */}
              <motion.span className="mk-picture" layoutId={`${name}${i.id}p`} transition={springs.smooth} style={{ borderRadius: 14 }}>{i.picture}</motion.span>
              <motion.span className="mk-title" layoutId={`${name}${i.id}t`} layout="position" transition={springs.smooth}>{i.title}</motion.span>
              <span className="mk-note">{i.note}</span>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>{card && <Page key={card.id} card={card} name={name} close={close} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}

function Page({ card, name, close, onClose }: { card: Card; name: string; close: string; onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null), title = useId();
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  return (
    <motion.div className="mk-page" role="dialog" aria-modal="true" aria-labelledby={title} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
      initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div className="mk-ground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.24 } }} />
      <motion.div className="mk-picture mk-large" layoutId={`${name}${card.id}p`} transition={springs.smooth} style={{ borderRadius: 14 }}>{card.picture}</motion.div>
      <div className="mk-words">
        <motion.h2 id={title} className="mk-title" layoutId={`${name}${card.id}t`} layout="position" transition={springs.smooth}>{card.title}</motion.h2>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { ...springs.swift, delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
          {card.body}
          <button ref={button} type="button" className="mk-button" onClick={onClose}>{close}</button>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ── Things leave a list ────────────────────────────────────────────────── */

export function Leaving({ items, onRemove, remove = 'Remove' }: { items: { id: string; text: string }[]; onRemove: (id: string) => void; remove?: string }) {
  return (
    <ul className="mk-rows">
      {/* popLayout takes the leaving row out of the flow, so the gap closes while it fades. initial={false}: no show on the first visit. */}
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((i) => (
          <motion.li key={i.id} layout="position" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24, transition: gone }}>
            <span>{i.text}</span>
            <motion.button type="button" className="mk-button" whileTap={{ scale: 0.96 }} transition={springs.micro} aria-label={`${remove}: ${i.text}`} onClick={(e) => { const li = e.currentTarget.closest('li'); (li?.nextElementSibling ?? li?.previousElementSibling)?.querySelector('button')?.focus(); onRemove(i.id); }}>{remove}</motion.button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/* ── A list put in order by hand ────────────────────────────────────────── */

export interface Row { id: string; text: string }

/** Drag by the handle; or Tab to a row, Space, arrows, Space; or the two small buttons, for those who cannot drag. */
export function Ordering({ items, onOrder, label }: { items: Row[]; onOrder: (items: Row[]) => void; label: string }) {
  const how = useId(), [said, say] = useState(''), ids = items.map((i) => i.id);
  const put = (order: string[], moved: string) => { onOrder(order.map((id) => items.find((i) => i.id === id)!)); say(`${items.find((i) => i.id === moved)!.text}: ${order.indexOf(moved) + 1} of ${order.length}`); };
  const step = (id: string, by: number) => { const at = ids.indexOf(id), to = at + by; if (to < 0 || to >= ids.length) return; const next = [...ids]; next.splice(at, 1); next.splice(to, 0, id); put(next, id); };
  return (
    <>
      <p id={how} className="mk-hidden">Press Space to pick a row up, the arrow keys to move it, Space to put it down, Escape to undo.</p>
      <Reorder.Group axis="y" values={ids} onReorder={put} className="mk-rows" aria-label={label} aria-describedby={how}>
        {items.map((i, n) => <OrderRow key={i.id} row={i} first={n === 0} last={n === items.length - 1} onStep={(by) => step(i.id, by)} />)}
      </Reorder.Group>
      <p className="mk-hidden" aria-live="polite">{said}</p>
    </>
  );
}

function OrderRow({ row, first, last, onStep }: { row: Row; first: boolean; last: boolean; onStep: (by: number) => void }) {
  const drag = useDragControls();
  return (
    <Reorder.Item value={row.id} dragListener={false} dragControls={drag} initial={false} whileDrag="held" variants={{ held: { scale: 1.02 } }} transition={springs.swift} dragTransition={{ bounceStiffness: springs.release.stiffness, bounceDamping: springs.release.damping }}>
      {/* The shadow is drawn once and faded in: a moving box-shadow would be painted again on every frame. */}
      <motion.i aria-hidden="true" className="mk-shadow" initial={{ opacity: 0 }} variants={{ held: { opacity: 1 } }} />
      <span className="mk-grip" aria-hidden="true" onPointerDown={(e) => drag.start(e)}><svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 5.5h12M2 10.5h12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /></svg></span>
      <span className="mk-text">{row.text}</span>
      <button type="button" className="mk-step" aria-label={`Move up: ${row.text}`} disabled={first} onClick={() => onStep(-1)}><Arrow /></button>
      <button type="button" className="mk-step" aria-label={`Move down: ${row.text}`} disabled={last} onClick={() => onStep(1)}><Arrow down /></button>
    </Reorder.Item>
  );
}
const Arrow = ({ down }: { down?: boolean }) => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={down ? { rotate: '180deg' } : undefined}><path d="M8 13V3.5M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/* ── The look ───────────────────────────────────────────────────────────── */

export const css = `
:where(.mk-opening, .mk-rows) { --mk-ground: #fff; --mk-ink: #1d1f1c; --mk-soft: #5d615a; --mk-line: #d9dcd5; list-style: none; margin: 0; padding: 0; color: var(--mk-ink); }
.mk-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 28px 20px; list-style: none; margin: 0; padding: 0; }
.mk-cards button { display: grid; gap: 2px; width: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; border-radius: 14px; -webkit-tap-highlight-color: transparent; }
.mk-cards .mk-picture { aspect-ratio: 4 / 5; margin-bottom: 10px; }
.mk-picture { display: block; position: relative; overflow: hidden; }
.mk-picture > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.mk-title { font-weight: 650; font-size: 1.125rem; line-height: 1.25; letter-spacing: -.01em; margin: 0; justify-self: start; width: fit-content; }
.mk-note { color: var(--mk-soft); }
.mk-page { position: fixed; inset: 0; z-index: 10; overflow: auto; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(24px, 6vw, 96px); align-items: center; padding: clamp(20px, 5vw, 72px); }
.mk-ground { position: fixed; inset: 0; background: var(--mk-ground); }
.mk-large { width: min(100%, 61vh); aspect-ratio: 4 / 5; justify-self: end; }
.mk-words { position: relative; max-width: 34em; } .mk-words .mk-title { margin-bottom: 14px; }
.mk-rows li { position: relative; display: flex; align-items: center; gap: 12px; min-height: 60px; background: var(--mk-ground); border-bottom: 1px solid var(--mk-line); }
.mk-rows li > span:first-child, .mk-text { flex: 1; }
.mk-shadow { position: absolute; inset: 0; z-index: -1; border-radius: 10px; box-shadow: 0 1px 2px rgb(20 25 15 / .14), 0 10px 28px rgb(20 25 15 / .18); pointer-events: none; }
.mk-grip, .mk-step { display: grid; place-items: center; width: 44px; height: 44px; flex: none !important; color: var(--mk-soft); }
.mk-grip { cursor: grab; touch-action: none; } .mk-grip:active { cursor: grabbing; }
.mk-step { border: 0; background: none; border-radius: 10px; cursor: pointer; padding: 0; margin-inline-start: -12px; } .mk-step:disabled { opacity: .3; cursor: default; }
.mk-button { min-height: 44px; padding: 0 16px; border: 1px solid color-mix(in srgb, var(--mk-ink) 45%, transparent); border-radius: 10px; background: none; color: inherit; font: inherit; font-weight: 550; cursor: pointer; }
@media (hover: hover) { .mk-button:hover, .mk-step:not(:disabled):hover { background: color-mix(in srgb, var(--mk-ink) 7%, transparent); } }
.mk-opening :focus-visible, .mk-rows :focus-visible { outline: 3px solid var(--mk-ink); outline-offset: 2px; }
.mk-hidden { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 640px) { .mk-page { grid-template-columns: 1fr; align-content: start; } .mk-large { width: min(100%, 38vh); justify-self: start; } }
`;
