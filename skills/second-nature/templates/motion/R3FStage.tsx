/**
 * second-nature · templates/motion/R3FStage.tsx
 *
 * The stage of three-stage.js for React: one object on the page's own ground, one soft key, a true contact
 * shadow, nothing drawn at rest. Made for react 19.3.1, @react-three/fiber 9.8.2 and three 0.188.0, tested with
 * those. fiber 9.8.2 accepts react below 19.4. Copy three-stage.js and three-stage.d.ts beside this file.
 *
 *   <Stage poster="/carafe.webp" alt="A dark glazed carafe and its cup" label="Turn the carafe" style={{ aspectRatio: '4 / 5' }} />
 *
 * EDIT HERE: put your own object inside. Metres, standing on y = 0; it may suspend while it loads.
 *   const Carafe = () => <primitive object={useGLTF('/carafe.glb').scene} />;       // useGLTF: @react-three/drei
 *   <Stage …><Carafe /></Stage>
 *
 * three 0.188 prints that Clock is deprecated: that is fiber's own clock, and harmless. The page needs no state
 * per frame: the turn lives in a ref, and React hears only that the stage is ready. In Next.js this is a client component.
 */
'use client';
import { Component, Suspense, use, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode, RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { damp, groundShadow, near, pace, stillLife, studio } from './three-stage.js';
import type { GroundShadow } from './three-stage.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2, KEY: [number, number, number] = [-0.62, 0.95, 0.52];

/** What the hand and the drawing share. A ref, not state: nothing renders again while it changes. */
interface Turn { now: number; goal: number; half: number; held: boolean; moved: boolean; wake: () => void }

export interface StageProps {
  /** The picture that stands until the first true frame, and for good if there is no WebGL2. */
  poster: string;
  alt: string;
  label?: string;
  children?: ReactNode;
  /** Degrees: where it faces, how far the camera looks down, the lens, and the first turn. */
  turn?: number;
  rise?: number;
  lens?: number;
  open?: number;
  /** Colour of the table, for the light it throws back. */
  ground?: string;
  className?: string;
  style?: CSSProperties;
}

export function Stage({ poster, alt, label = 'Turn the object', children, turn = 0, rise = 13, lens = 24, open = 28, ground = '#8f9698', className, style }: StageProps) {
  const host = useRef<HTMLDivElement>(null), [close, setClose] = useState(false), [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  const state = useRef<Turn>({ now: turn * RAD, goal: turn * RAD, half: 0.26, held: false, moved: false, wake: () => {} });

  useEffect(() => { // three starts when the stage is near and the page is quiet
    const stop = new AbortController();
    if (host.current) near(host.current, stop.signal).then(() => { if (!stop.signal.aborted) setClose(true); });
    return () => stop.abort();
  }, []);

  const live = ready && !failed;
  return (
    <div ref={host} className={className} style={{ position: 'relative', ...style }}>
      <img src={poster} alt={alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', opacity: live ? 0 : 1, transition: `opacity .45s ${live ? '.3s' : '0s'}` }} />
      {close && !failed && (
        <Handle state={state} label={label} home={turn * RAD} live={live}>
          <Keep onError={() => setFailed(true)}>
            <Canvas frameloop="demand" dpr={[1, 2]} camera={{ fov: lens }} shadows={{ enabled: true, type: THREE.PCFShadowMap, autoUpdate: false }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}>
              <Suspense fallback={null}>
                <Scene state={state} rise={rise} lens={lens} open={open} ground={ground} onReady={setReady}>{children ?? <Sample />}</Scene>
              </Suspense>
            </Canvas>
          </Keep>
        </Handle>
      )}
    </div>
  );
}

let sample: Promise<THREE.Group> | undefined;
const Sample = () => <primitive object={use(sample ??= stillLife())} />;

/** If the renderer cannot start, the picture stays and the rest of the page never notices. */
class Keep extends Component<{ children: ReactNode; onError: () => void }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(error: unknown) { console.warn('Stage: the picture stays.', error); this.props.onError(); }
  render() { return this.state.broken ? null : this.props.children; }
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const said = (a: number) => Math.round((((a / RAD) % 360) + 540) % 360 - 180);

/** Drag, flick and arrow keys. One axis, so a slider tells it truly; up and down stay with the page. */
function Handle({ state, label, home, live, children }: { state: RefObject<Turn>; label: string; home: number; live: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), drag = useRef({ id: -1, x: 0, from: 0, trail: [] as [number, number][] });
  const say = useCallback(() => {
    const d = said(state.current.goal); box.current?.setAttribute('aria-valuenow', String(d));
    box.current?.setAttribute('aria-valuetext', d ? `Turned ${Math.abs(d)} degrees to the ${d < 0 ? 'left' : 'right'}` : 'From the front');
  }, [state]);
  useEffect(say, [say]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || !live || drag.current.id !== -1) return;
    const s = state.current; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.style.cursor = 'grabbing';
    s.goal = s.now; s.held = true; s.half = 0.2; drag.current = { id: e.pointerId, x: e.clientX, from: s.now, trail: [[e.timeStamp, s.now]] };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = state.current; if (e.pointerId !== d.id) return;
    s.now = s.goal = d.from - ((e.clientX - d.x) / e.currentTarget.clientWidth) * Math.PI * 1.25; s.moved = true;
    d.trail.push([e.timeStamp, s.now]); while (d.trail.length > 2 && e.timeStamp - d.trail[0][0] > 80) d.trail.shift();
    s.wake();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = state.current; if (e.pointerId !== d.id) return;
    const [t, a] = d.trail[0], gap = (e.timeStamp - t) / 1000, v = gap > 0.008 && gap < 0.15 ? (s.now - a) / gap : 0;
    d.id = -1; s.held = false; e.currentTarget.style.cursor = 'grab';
    if (!calm()) s.goal = s.now + THREE.MathUtils.clamp(v * (0.2 / Math.LN2), -2.4, 2.4); // where this speed would come to rest
    say(); s.wake();
  };
  const key = (e: KeyboardEvent) => {
    const step = ({ ArrowLeft: -15, ArrowRight: 15, ArrowDown: -15, ArrowUp: 15, PageDown: -45, PageUp: 45 } as Record<string, number>)[e.key], s = state.current;
    if (!step && e.key !== 'Home') return; e.preventDefault();
    s.half = 0.12; s.goal = step ? s.goal + step * RAD : Math.round(s.goal / TAU) * TAU + home; if (calm()) s.now = s.goal; say(); s.wake();
  };
  return (
    <div ref={box} role="slider" tabIndex={live ? 0 : -1} aria-label={label} aria-valuemin={-180} aria-valuemax={180} aria-valuenow={0} aria-hidden={!live}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      style={{ position: 'absolute', inset: 0, opacity: live ? 1 : 0, transition: 'opacity .45s', touchAction: 'pan-y', cursor: 'grab', userSelect: 'none' }}>
      {children}
    </div>
  );
}

function Scene({ state, rise, lens, open, ground, onReady, children }: { state: RefObject<Turn>; rise: number; lens: number; open: number; ground: string; onReady: (yes: boolean) => void; children: ReactNode }) {
  const { gl, scene, camera, invalidate, setDpr, size } = useThree(), subject = useRef<THREE.Group>(null), shade = useRef<GroundShadow>(null), lamp = useRef<THREE.DirectionalLight>(null);
  const fit = useRef({ middle: new THREE.Vector3(), tall: 1, reach: 1 }), speed = useRef(pace()), last = useRef(0);

  useLayoutEffect(() => { const s = state.current; s.wake = () => { if (!document.hidden) invalidate(); }; return () => { s.wake = () => {}; }; }, [state, invalidate]);

  useEffect(() => {
    let gone = false, env: THREE.WebGLRenderTarget | undefined; const object = subject.current!, key = lamp.current!, canvas = gl.domElement;
    object.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
    const box = new THREE.Box3().setFromObject(object), r = box.getBoundingSphere(new THREE.Sphere()).radius, f = fit.current; box.getCenter(f.middle);
    f.reach = Math.max(Math.hypot(box.max.x - f.middle.x, box.max.z - f.middle.z), 1e-3); f.tall = box.max.y - box.min.y + f.reach * 2 * Math.sin(rise * RAD);
    key.position.set(...KEY).normalize().multiplyScalar(r * 4).add(f.middle); key.target.position.copy(f.middle); key.target.updateMatrixWorld();
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: r * 2, far: r * 6 }); key.shadow.camera.updateProjectionMatrix();
    key.shadow.radius = 5; key.shadow.normalBias = r * 0.012; key.shadow.bias = -0.0006;
    const floor = groundShadow({ radius: r * 3.4 }); floor.mesh.position.set(f.middle.x, 0.0002, f.middle.z); scene.add(floor.mesh); shade.current = floor;

    const light = async () => {
      env?.dispose(); env = studio(gl, { ground }); scene.environment = env.texture;
      await floor.bake(gl, scene, 224, 16); if (gone) return;
      gl.shadowMap.needsUpdate = true; await gl.compileAsync(scene, camera); if (gone) return;
      onReady(true); state.current.wake();
    };
    const lost = () => onReady(false), back = () => void light(); // the picture returns at once; what was drawn into textures is drawn again
    canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back);
    if (!calm()) state.current.now = state.current.goal - open * RAD;
    void light();
    return () => {
      gone = true; onReady(false); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back);
      scene.environment = null; scene.remove(floor.mesh); floor.dispose(); env?.dispose(); shade.current = null;
    };
  }, [gl, scene, camera, state, rise, open, ground, onReady]);

  useEffect(() => { const wake = () => state.current.wake(); document.addEventListener('visibilitychange', wake); return () => document.removeEventListener('visibilitychange', wake); }, [state]);

  useFrame(() => { // one place writes the camera, once a frame
    const s = state.current, f = fit.current, time = performance.now(), ms = last.current ? time - last.current : 0;
    if (!s.moved && !s.held) s.now = damp(s.now, s.goal, s.half, Math.min(ms / 1000, 0.1) || 1 / 60);
    const still = Math.abs(s.goal - s.now) < 1e-3 && !s.held, most = Math.min(devicePixelRatio, 2);
    if (still) { s.now = s.goal; last.current = 0; speed.current.rest(); } else { last.current = time; speed.current.note(ms); if (!s.held) invalidate(); }
    const ratio = most * (still ? 1 : speed.current.scale); if (Math.abs(gl.getPixelRatio() - ratio) > 1e-3) setDpr(ratio);
    s.moved = false;

    const t = Math.tan((lens * RAD) / 2), distance = Math.max(f.tall / 2 / t, f.reach / (t * (size.width / size.height))) * 1.16 + f.reach, a = rise * RAD, lensed = camera as THREE.PerspectiveCamera;
    camera.position.set(Math.sin(s.now) * Math.cos(a), Math.sin(a), Math.cos(s.now) * Math.cos(a)).multiplyScalar(distance).add(f.middle); camera.lookAt(f.middle);
    if (Math.abs(lensed.near - distance * 0.1) > 1e-6) { lensed.near = distance * 0.1; lensed.far = distance * 4; lensed.updateProjectionMatrix(); }
    if (shade.current) gl.getDrawingBufferSize(shade.current.material.uniforms.view.value as THREE.Vector2);
  });

  return (
    <>
      <group ref={subject}>{children}</group>
      <directionalLight ref={lamp} color="#fff4e6" intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} />
    </>
  );
}
