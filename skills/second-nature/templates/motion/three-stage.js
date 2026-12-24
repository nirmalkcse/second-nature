/**
 * second-nature · templates/motion/three-stage.js
 *
 * One object on the page's own ground, lit by one soft key. Made for three 0.188.0 (the version it was
 * tested with; needs 0.183 or later). Start here for a product, a tool, a find: anything a person turns.
 *
 *   <div class="stage" style="aspect-ratio: 4 / 5">
 *     <img src="carafe.webp" width="1200" height="1500" alt="A dark glazed carafe and its cup">
 *   </div>
 *
 *   import { threeStage } from './three-stage.js';
 *   const stage = threeStage(document.querySelector('.stage'), { label: 'Turn the carafe' });
 *   await stage.ready;          // true, or false: no WebGL2 or an error, and the picture stays
 *   stage.destroy();            // when it leaves the page
 *
 * EDIT HERE: `build` returns your object (units are metres, standing on y = 0). For a .glb:
 *   build: async () => (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/carafe.glb')).scene
 *   GLTFLoader:     'three/addons/loaders/GLTFLoader.js'
 *   MeshoptDecoder: 'three/addons/libs/meshopt_decoder.module.js'
 *
 * What it takes care of: the picture stays until the first true frame is ready, and comes back if the card is
 * lost; work starts when the stage is near and the page is quiet; nothing is drawn while nothing moves; resolution follows the measured frame time and is full again at
 * rest; drag, flick and arrow keys turn it; with reduced motion there is no opening turn and no glide; every
 * buffer is freed. The ground is transparent, so the shadow falls on whatever colour the page has.
 *
 * Exports: threeStage, stillLife, studio, groundShadow, pace, damp, near. Importing runs nothing.
 */
import * as THREE from 'three';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const breathe = () => new Promise((done) => setTimeout(done)); // lets the page answer between two pieces of work
/** Resolves when `el` is within a screen of being seen and the page has a quiet moment: nothing heavy happens before. */
export const near = (el, signal) => new Promise((done) => {
  const quiet = () => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 200));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); quiet(); } }, { rootMargin: '100%' });
  io.observe(el); signal?.addEventListener('abort', () => { io.disconnect(); done(); });
});
const fract = (x) => x - Math.floor(x);

/** Moves `from` towards `to`, halving the gap every `half` seconds. The same at 60, 90 and 120 Hz. */
export const damp = (from, to, half, dt) => to + (from - to) * 2 ** (-dt / half);

/* ── The object ─────────────────────────────────────────────────────────── */

/** The sample: a carafe and a cup, thrown, dipped in an iron glaze that breaks to rust where it runs thin. */
export async function stillLife() {
  const turned = (points) => { // a cubic B-spline: its curvature never jumps, so a reflection runs along it without a kink
    const p = [points[0], points[0], ...points, points.at(-1), points.at(-1)], line = [];
    for (let i = 0; i < p.length - 3; i++) for (let k = 0; k < 9; k++) {
      const t = k / 9, w = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3], at = (d) => w.reduce((n, x, q) => n + x * p[i + q][d], 0) / 6;
      line.push(new THREE.Vector2(at(0), at(1)));
    }
    line.push(new THREE.Vector2(...points.at(-1)));
    const pot = new THREE.LatheGeometry(line, 112), uv = pot.attributes.uv, far = [0]; // v by distance along the line, so the glaze is not stretched
    line.forEach((q, i) => { if (i) far.push(far[i - 1] + q.distanceTo(line[i - 1])); });
    for (let i = 0; i < uv.count; i++) uv.setY(i, far[i % line.length] / far.at(-1));
    return pot;
  };
  const carafe = [[0, 0.004], [0.035, 0.003], [0.046, 0.001], [0.0495, 0.001], [0.052, 0.006], [0.063, 0.036], [0.0685, 0.076], [0.061, 0.118], [0.034, 0.15], [0.0235, 0.18], [0.0245, 0.206], [0.0335, 0.226], [0.0355, 0.2305], [0.0325, 0.2305], [0.0285, 0.222], [0.021, 0.204], [0.0195, 0.18], [0.027, 0.156]];
  const cup = [[0, 0.004], [0.019, 0.004], [0.0225, 0.001], [0.026, 0.001], [0.0275, 0.004], [0.034, 0.02], [0.0355, 0.044], [0.0382, 0.0685], [0.0385, 0.0715], [0.036, 0.0715], [0.0335, 0.06], [0.032, 0.036], [0.027, 0.012], [0.012, 0.009], [0, 0.009]];
  const group = new THREE.Group();
  for (const [name, points, x, z, bare, lip, seed] of [['carafe', carafe, -0.022, -0.012, 0.215, 0.785, 3], ['cup', cup, 0.078, 0.047, 0.21, 0.56, 11]]) {
    await breathe(); const { map, roughnessMap } = glaze({ bare, lip, seed });
    const mesh = new THREE.Mesh(turned(points), new THREE.MeshStandardMaterial({ map, roughnessMap, side: THREE.DoubleSide }));
    mesh.name = name; mesh.position.set(x, 0, z); mesh.rotation.y = seed;
    group.add(mesh);
  }
  return group;
}

/** Colour and roughness for a pot. `bare` and `lip` are places along the profile, 0 at the foot. */
function glaze({ bare, lip, seed, size = 512 }) {
  const colour = document.createElement('canvas'), rough = document.createElement('canvas');
  colour.width = rough.width = size; colour.height = rough.height = size;
  const c = colour.getContext('2d'), g = rough.getContext('2d'), a = c.createImageData(size, size), b = g.createImageData(size, size), A = a.data, B = b.data;
  const clay = [181, 158, 134], iron = [33, 22, 19], rust = [139, 72, 34], TURN = Array.from({ length: size }, (_, x) => (x / size) * TAU);
  const edge = TURN.map((u) => bare + 0.013 * Math.sin(u * 2 + seed) + 0.007 * Math.sin(u * 5 + seed * 2) + 0.003 * Math.sin(u * 13)); // where the dip stopped
  const streak = TURN.map((u) => 0.5 + 0.3 * Math.sin(u * 9 + seed) + 0.2 * Math.sin(u * 23 + seed * 3)); let dice = seed;
  for (let y = 0, i = 0; y < size; y++) {
    const v = 1 - y / size, rim = 1.1 * Math.exp(-(((v - lip) / 0.022) ** 2)), low = 0.1 * (1 - v);
    for (let x = 0; x < size; x++, i += 4) {
      dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0; const speck = dice / 4294967296, d = v - edge[x];
      const on = d <= 0 ? 0 : Math.min(1, d * 160), roll = d > -0.04 && d < 0.04 ? 0.6 * Math.exp(-d * d * 6944) : 0, thin = Math.min(1, rim + roll + streak[x] * low), dust = (0.94 + speck * 0.09) * (speck > 0.996 ? 0.6 : 1);
      for (let k = 0; k < 3; k++) { const under = clay[k] * dust; A[i + k] = under + (iron[k] + (rust[k] - iron[k]) * thin - under) * on; }
      B[i + 1] = 255 * (0.86 + (0.1 * thin - 0.66) * on); A[i + 3] = B[i + 3] = 255; // green is roughness
    }
  }
  c.putImageData(a, 0, 0); g.putImageData(b, 0, 0);
  const map = new THREE.CanvasTexture(colour), roughnessMap = new THREE.CanvasTexture(rough);
  map.colorSpace = THREE.SRGBColorSpace; // colour maps are sRGB; every other map is data and stays as it is
  for (const t of [map, roughnessMap]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; }
  return { map, roughnessMap };
}

/* ── The light ──────────────────────────────────────────────────────────── */

const LIGHT = { from: [-0.62, 0.95, 0.52], width: 1.15, height: 0.8 }; // a softbox: direction, and its size at distance 1

/**
 * What the object reflects: a room with one softbox, a thin strip behind and the ground below. Give `.texture` to
 * scene.environment. The first call builds shaders and holds the page for 0.3 to 0.5 s on Windows: keep it behind the picture.
 */
export function studio(renderer, { ground = '#8f9698', light = LIGHT } = {}) {
  const room = new THREE.Scene(), bin = [], add = (geometry, colour, power, side = THREE.DoubleSide) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(power), side }), mesh = new THREE.Mesh(geometry, material);
    bin.push(geometry, material); room.add(mesh); return mesh;
  };
  add(new THREE.SphereGeometry(6, 32, 16), '#d9dde0', 0.34, THREE.BackSide);
  add(new THREE.CircleGeometry(5, 48), ground, 0.55).rotation.x = -Math.PI / 2; // light coming back up from the table
  room.children[1].position.y = -0.5;
  const key = add(new THREE.PlaneGeometry(light.width * 3, light.height * 3), '#fff6ea', 9);
  key.position.set(...light.from).normalize().multiplyScalar(3); key.lookAt(0, 0, 0);
  const strip = add(new THREE.PlaneGeometry(0.28, 3.4), '#e8f0f6', 5);
  strip.position.set(2.9, 1.1, -1.5); strip.lookAt(0, 0.6, 0);
  const maker = new THREE.PMREMGenerator(renderer), target = maker.fromScene(room);
  maker.dispose(); for (const x of bin) x.dispose();
  return target;
}

/**
 * The shadow on the ground, worked out once: the object is drawn from many points of the softbox and of the sky
 * on to the ground, and the pictures are averaged. So it is dark and sharp where the object touches and soft
 * further off, as real shadows are, and it costs one flat rectangle a frame. Call bake() again after a change.
 */
export function groundShadow({ radius = 1, light = LIGHT, size = 512, colour = '#120d0a', strength = 0.92, share = 0.66 } = {}) {
  const half = { type: THREE.HalfFloatType, depthBuffer: false }, one = new THREE.WebGLRenderTarget(size, size, { samples: 4 }), all = new THREE.WebGLRenderTarget(size, size, half);
  const white = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), eye = new THREE.PerspectiveCamera(), flat = new THREE.Camera(), sheet = new THREE.PlaneGeometry(2, 2), page = new THREE.Scene();
  const sum = new THREE.ShaderMaterial({
    uniforms: { shot: { value: one.texture }, weight: { value: 0 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform sampler2D shot; uniform float weight; varying vec2 at; void main() { gl_FragColor = vec4(texture2D(shot, at).r * weight, 0., 0., 1.); }',
  });
  const tint = new THREE.Color(colour).convertLinearToSRGB(), shown = new THREE.ShaderMaterial({
    // The canvas is laid over the page in sRGB, so the light that is left is turned into sRGB here, with a grain finer than one step to stop bands.
    uniforms: { shade: { value: all.texture }, tint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) }, strength: { value: strength }, view: { value: new THREE.Vector2(1, 1) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D shade; uniform vec3 tint; uniform float strength; uniform vec2 view; varying vec2 at;
      void main() {
        vec2 rim = min(gl_FragCoord.xy, view - gl_FragCoord.xy) / min(view.x, view.y); // gone before the canvas ends
        float edge = (1. - smoothstep(.6, 1., length(at * 2. - 1.))) * smoothstep(0., .16, min(rim.x, rim.y)), dark = texture2D(shade, at).r * strength * edge;
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
        gl_FragColor = vec4(tint, clamp(1. - pow(1. - dark, .4545) + grain / 255., 0., 1.));
      }`,
  });
  page.add(new THREE.Mesh(sheet, sum));
  const mesh = new THREE.Mesh(sheet, shown); mesh.rotation.x = -Math.PI / 2; mesh.scale.setScalar(radius); mesh.name = 'ground shadow';

  const dir = new THREE.Vector3(...light.from).normalize(), across = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, across), at = new THREE.Vector3();
  const from = (i, n, sky) => { // two numbers that fill a square evenly, for any count
    const u = fract(0.5 + i * 0.7548776662), v = fract(0.5 + i * 0.5698402910);
    if (!sky) return at.copy(dir).addScaledVector(across, (u - 0.5) * light.width).addScaledVector(up, (v - 0.5) * light.height).multiplyScalar(radius * 4);
    const r = Math.sqrt(u) * 0.97, a = TAU * v; return at.set(r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a)).multiplyScalar(radius * 6);
  };
  const shoot = (renderer, scene) => { // from `at`, through the ground's rectangle: a frustum that leans
    const y = at.y, near = y * 0.02, k = 0.02;
    mesh.getWorldPosition(eye.position).add(at); eye.up.set(0, 0, -1); eye.lookAt(eye.position.x, eye.position.y - 1, eye.position.z); eye.updateMatrixWorld();
    eye.projectionMatrix.makePerspective((-radius - at.x) * k, (radius - at.x) * k, (radius + at.z) * k, (-radius + at.z) * k, near, y * 1.002);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    renderer.setRenderTarget(one); renderer.clear(); renderer.render(scene, eye);
  };
  return {
    mesh, material: shown,
    /** `samples`: 224 for a still object, 16 while something moves. With `slice`, stops for breath that often. */
    async bake(renderer, scene, samples = 224, slice = 0) {
      const lit = Math.round(samples * 0.3), old = { override: scene.overrideMaterial, back: scene.background, target: renderer.getRenderTarget(), clear: renderer.autoClear, colour: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), shadows: renderer.shadowMap.autoUpdate, seen: mesh.visible };
      const enter = () => { renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 1); scene.overrideMaterial = white; scene.background = null; mesh.visible = false; };
      const leave = () => { renderer.autoClear = old.clear; renderer.shadowMap.autoUpdate = old.shadows; renderer.setClearColor(old.colour, old.alpha); renderer.setRenderTarget(old.target); scene.overrideMaterial = old.override; scene.background = old.back; mesh.visible = old.seen; };
      enter(); renderer.setRenderTarget(all); renderer.clear();
      for (let i = 0; i < samples; i++) {
        const sky = i >= lit; from(sky ? i - lit : i, sky ? samples - lit : lit, sky); shoot(renderer, scene);
        sum.uniforms.weight.value = sky ? (1 - share) / (samples - lit) : share / lit;
        renderer.setRenderTarget(all); renderer.render(page, flat);
        if (slice && i % slice === slice - 1) { leave(); await breathe(); enter(); }
      }
      leave();
    },
    dispose() { for (const x of [one, all, white, sheet, sum, shown]) x.dispose(); },
  };
}

/* ── The pace ───────────────────────────────────────────────────────────── */

/**
 * Chooses how sharply to draw while something moves, from the time between frames and nothing else.
 * note(ms) after each moving frame, rest() when it stops; `scale` is 1 to 0.5, to multiply the pixel ratio by.
 */
export function pace({ steps = [1, 0.8, 0.65, 0.5], slow = 21, window = 20 } = {}) {
  const times = new Float32Array(window), fails = steps.map(() => 0); let n = 0, sum = 0, level = 0, before = 0, fixed = false;
  return {
    get scale() { return steps[level]; },
    note(ms) {
      if (fixed || !(ms > 0) || ms > 1000) return; // a hidden tab or a long pause says nothing about drawing
      times[n++] = ms; sum += ms; if (n < window && !(n > 4 && sum > 400)) return; // at five frames a second nobody waits for twenty of them
      const middle = times.subarray(0, n).sort()[n >> 1]; n = sum = 0;
      if (before && middle > before * 0.9) { level = 0; fixed = true; return; } // fewer pixels did not help: a 30 Hz limit or a busy page, so keep it sharp
      before = 0;
      if (middle > slow && level < steps.length - 1) { fails[level]++; before = middle; level++; }
    },
    rest() { n = sum = before = 0; if (level && fails[level - 1] < 2) level--; }, // try once more, then believe it
  };
}

/* ── The stage ──────────────────────────────────────────────────────────── */

const MOST = 5e6; // pixels in the canvas, whatever the screen

/** Options: build, label, turn and rise (degrees), lens (vertical, degrees), margin, ground (colour of the table, for the light it throws back), exposure, open (degrees of the first turn). */
export function threeStage(host, { build = stillLife, label = 'Turn the object', turn = 0, rise = 13, lens = 24, margin = 1.16, ground = '#8f9698', exposure = 1, open = 28 } = {}) {
  const picture = host.querySelector('img, picture'), calm = matchMedia('(prefers-reduced-motion: reduce)'), stop = new AbortController(), { signal } = stop;
  const canvas = Object.assign(document.createElement('canvas'), { tabIndex: 0 });
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .45s;touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none';
  for (const [k, v] of Object.entries({ role: 'slider', 'aria-label': label, 'aria-valuemin': -180, 'aria-valuemax': 180 })) canvas.setAttribute(k, v);

  let renderer, scene, camera, subject, key, env, shade, gone = false, shown = false, seen = true, awake = false, last = 0, moved = true;
  let now = turn * RAD, goal = now, distance = 1, half = 0.26, middle = new THREE.Vector3(), reach = 1, tall = 1, wide = 0, high = 0;
  const speed = pace();

  const say = () => { const d = Math.round((((goal / RAD) % 360) + 540) % 360 - 180); canvas.setAttribute('aria-valuenow', d); canvas.setAttribute('aria-valuetext', d ? `Turned ${Math.abs(d)} degrees to the ${d < 0 ? 'left' : 'right'}` : 'From the front'); };
  const aim = () => { // the only place the camera is written
    const a = rise * RAD; camera.position.set(Math.sin(now) * Math.cos(a), Math.sin(a), Math.cos(now) * Math.cos(a)).multiplyScalar(distance).add(middle); camera.lookAt(middle);
  };
  const draw = () => { if (!renderer || renderer.getContext().isContextLost()) return; aim(); renderer.render(scene, camera); };
  const fit = (scale = 1) => { // `wide` and `high` are screen pixels, so one canvas pixel is one screen pixel
    const s = Math.min(1, 2 / devicePixelRatio, Math.sqrt(MOST / (wide * high || 1))) * scale, w = Math.max(1, Math.round(wide * s)), h = Math.max(1, Math.round(high * s));
    if (w === canvas.width && h === canvas.height) return;
    renderer.setSize(w, h, false); shade.material.uniforms.view.value.set(w, h); camera.aspect = w / h;
    const t = Math.tan((lens * RAD) / 2); distance = Math.max((tall / 2) / t, reach / (t * camera.aspect)) * margin + reach;
    camera.near = distance * 0.1; camera.far = distance * 4; camera.updateProjectionMatrix();
  };

  const frame = (time) => {
    const ms = last ? time - last : 0, dt = Math.min(ms / 1000, 0.1); last = time;
    if (!moved) now = damp(now, goal, half, dt || 1 / 60);
    if (held !== null && !moved) return; // a hand that rests: nothing to draw
    if (Math.abs(goal - now) < 1e-3 && held === null) { // still: draw it once more at full size, and stop
      now = goal; awake = false; last = 0; renderer.setAnimationLoop(null); speed.rest(); fit(); draw(); return;
    }
    moved = false; speed.note(ms); fit(speed.scale); draw();
  };
  const wake = () => { if (shown && seen && !awake && !document.hidden && !gone) { awake = true; last = 0; renderer.setAnimationLoop(frame); } };
  const sleep = () => { awake = false; last = 0; renderer?.setAnimationLoop(null); };

  /* A hand on it. One axis, so a slider tells it truly; up and down stay with the page. */
  let held = null, startX = 0, startTurn = 0, trail = [];
  const on = (type, fn, to = canvas) => to.addEventListener(type, fn, { signal, passive: true });
  on('pointerdown', (e) => { if (e.button || !shown || held !== null) return; held = e.pointerId; canvas.setPointerCapture(held); canvas.style.cursor = 'grabbing'; half = 0.2; startX = e.clientX; startTurn = goal = now; trail = [[e.timeStamp, now]]; });
  on('pointermove', (e) => {
    if (e.pointerId !== held) return;
    now = goal = startTurn - ((e.clientX - startX) / canvas.clientWidth) * Math.PI * 1.25; moved = true;
    trail.push([e.timeStamp, now]); while (trail.length > 2 && e.timeStamp - trail[0][0] > 80) trail.shift(); wake();
  });
  const drop = (e) => {
    if (e.pointerId !== held) return; held = null; canvas.style.cursor = 'grab';
    const [t, a] = trail[0], gap = (e.timeStamp - t) / 1000, v = gap > 0.008 && gap < 0.15 ? (now - a) / gap : 0;
    if (!calm.matches) goal = now + Math.max(-2.4, Math.min(2.4, v * (0.2 / Math.LN2))); // where this speed would come to rest
    say(); wake();
  };
  on('pointerup', drop); on('pointercancel', drop);
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -15, ArrowRight: 15, ArrowDown: -15, ArrowUp: 15, PageDown: -45, PageUp: 45 }[e.key];
    if (!step && e.key !== 'Home') return; e.preventDefault(); half = 0.12; goal = step ? goal + step * RAD : Math.round(goal / TAU) * TAU + turn * RAD; if (calm.matches) now = goal; say(); wake();
  }, { signal });

  const show = (yes) => { shown = yes; canvas.style.opacity = yes ? 1 : 0; if (picture) { picture.style.transition = 'opacity .45s'; picture.style.transitionDelay = yes ? '.3s' : '0s'; picture.style.opacity = yes ? 0 : 1; } };
  const light = async () => { env?.dispose(); env = studio(renderer, { ground }); scene.environment = env.texture; await breathe(); if (!gone) await shade.bake(renderer, scene, 224, 16); renderer.shadowMap.needsUpdate = true; };

  // The card can be taken away at any time. The picture comes back at once; three restores its own buffers, we restore ours.
  const lost = () => { sleep(); show(false); }, back = async () => { await light(); if (gone) return; draw(); show(true); };
  const look = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else sleep(); }, { rootMargin: '80px' });
  const size = new ResizeObserver(([e]) => { // resizing empties the canvas, so it is drawn again before anyone sees
    const box = e.devicePixelContentBoxSize?.[0], w = e.contentRect.width * devicePixelRatio, h = e.contentRect.height * devicePixelRatio, exact = box && Math.abs(box.inlineSize - w) < 2; // not in Safari, and wrong in an emulated phone
    wide = exact ? box.inlineSize : w; high = exact ? box.blockSize : h;
    if (camera) { fit(awake ? speed.scale : 1); if (shown) draw(); }
  });

  const ready = (async () => {
    try {
      await near(host, signal); if (gone) return false;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(1); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure; // Neutral keeps brand colours; AgX is softer
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; // the object is still, so its shadow is drawn once
      canvas.addEventListener('webglcontextlost', lost, { signal }); canvas.addEventListener('webglcontextrestored', back, { signal });
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.append(canvas);

      subject = await build(THREE); if (gone) return false;
      scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(lens); scene.add(subject);
      subject.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      const box = new THREE.Box3().setFromObject(subject), ball = box.getBoundingSphere(new THREE.Sphere()); box.getCenter(middle);
      tall = box.max.y - box.min.y; reach = Math.max(Math.hypot(box.max.x - middle.x, box.max.z - middle.z), 1e-3); tall += reach * 2 * Math.sin(rise * RAD);
      key = new THREE.DirectionalLight('#fff4e6', 2.1); key.position.set(...LIGHT.from).normalize().multiplyScalar(ball.radius * 4).add(middle); key.target.position.copy(middle); key.castShadow = true;
      Object.assign(key.shadow.camera, { left: -ball.radius, right: ball.radius, top: ball.radius, bottom: -ball.radius, near: ball.radius * 2, far: ball.radius * 6 });
      key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = ball.radius * 0.012; key.shadow.bias = -0.0006;
      shade = groundShadow({ radius: ball.radius * 3.4 }); shade.mesh.position.set(middle.x, 0.0002, middle.z);
      const stand = new THREE.Group(); stand.add(shade.mesh); scene.add(key, key.target, stand);
      await breathe(); try { size.observe(canvas, { box: 'device-pixel-content-box' }); } catch { size.observe(canvas); } look.observe(host); await light(); if (gone) return false;
      wide ||= canvas.clientWidth * devicePixelRatio; high ||= canvas.clientHeight * devicePixelRatio; fit();
      await renderer.compileAsync(scene, camera); if (gone) return false; // the shaders are built before anything is asked to move
      if (!calm.matches) now = goal - open * RAD;
      say(); draw(); show(true); wake(); return true;
    } catch (error) {
      if (!gone) { console.warn('three-stage: the picture stays.', error); destroy(); } return false;
    }
  })();
  on('visibilitychange', () => (document.hidden ? sleep() : wake()), document);

  function destroy() {
    if (gone) return; gone = true; stop.abort(); look.disconnect(); size.disconnect(); sleep(); show(false);
    scene?.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } });
    key?.dispose(); env?.dispose(); shade?.dispose(); renderer?.dispose(); renderer?.forceContextLoss(); // browsers allow only a few live contexts
    canvas.remove();
  }
  return {
    ready, destroy,
    get scene() { return scene; }, get camera() { return camera; }, get renderer() { return renderer; },
    /** Degrees. Glides there, or goes at once with reduced motion. */
    turnTo(degrees) { half = 0.2; goal = degrees * RAD; if (calm.matches) now = goal; say(); wake(); },
    /** Change the scene in `fn`, then light it again: samples 224 for a new state, about 16 on every frame of a movement. */
    async change(fn, samples = 224) { await fn?.(scene); await shade.bake(renderer, scene, samples); renderer.shadowMap.needsUpdate = true; draw(); },
    /** The picture for the page: await stage.still() → Blob. Save it once, use it as the <img>. */
    still(type = 'image/webp', quality = 0.92) { fit(); draw(); return new Promise((done) => canvas.toBlob(done, type, quality)); },
  };
}
