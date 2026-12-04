// Lazy-loaded (dynamic import from motion.ts). Only the three.js pieces used here are imported.
import { WebGLRenderer, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

const VERT = `varying vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

// Domain-warped fbm flow in the site palette: blue/teal paint, gold swirls, a few twinkling stars.
const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse; uniform float uMouseF;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 11.7; a *= .5; } return v; }
void main(){
  float asp = uRes.x / uRes.y;
  vec2 p = (vUv - .5) * vec2(asp, 1.) * 2.2;
  vec2 m = (uMouse - .5) * vec2(asp, 1.) * 2.2;
  vec2 d = p - m; float r = length(d);
  float ang = uMouseF * 1.8 * exp(-r * 1.5); float c = cos(ang), s = sin(ang);
  p = m + mat2(c, -s, s, c) * d;
  float t = uTime * .07;
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 w = vec2(fbm(p + 3. * q + vec2(1.7, 9.2) + t * 1.5), fbm(p + 3. * q + vec2(8.3, 2.8) - t * 1.2));
  float f = fbm(p + 3. * w);
  float bands = sin((f * 5. + w.x * 4.) * 3.14159 + uTime * .25) * .5 + .5;
  vec3 deep = vec3(.11, .22, .62), blue = vec3(.23, .53, 1.), teal = vec3(.18, .77, .71);
  vec3 gold = vec3(1., .82, .25), pink = vec3(1., .3, .43), purple = vec3(.51, .22, .93);
  vec3 col = mix(blue, deep, smoothstep(.25, .8, f));
  col = mix(col, teal, smoothstep(.45, .9, q.x) * .65);
  col = mix(col, purple, smoothstep(.55, .95, w.y) * .35);
  col = mix(col, gold, smoothstep(.6, .95, bands) * smoothstep(.3, .7, w.y));
  col = mix(col, pink, smoothstep(.72, .95, q.y * w.x * 2.) * .5);
  vec2 g = p * 8.; vec2 id = floor(g); vec2 fp = fract(g) - .5;
  vec2 off = (vec2(hash(id + 1.), hash(id + 2.)) - .5) * .5;
  float h = hash(id);
  float star = smoothstep(.16, .0, length(fp - off)) * step(.84, h) * (.55 + .45 * sin(uTime * 1.4 + h * 40.));
  col += vec3(1., .92, .55) * star;
  col = mix(col, vec3(1., .96, .8), .12);
  gl_FragColor = vec4(col, 1.);
}`;

export type HeroGL = { destroy(): void };

export function startHeroGL(canvas: HTMLCanvasElement, host: HTMLElement): HeroGL {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uTime: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uMouse: { value: new Vector2(.5, .5) }, uMouseF: { value: 0 } },
  });
  scene.add(new Mesh(geometry, material));

  // Phones/tablets: render at 1x (heavy fbm shader, battery); touch is never captured (canvas is pointer-events:none, listeners passive).
  const coarse = window.matchMedia('(pointer: coarse)');
  const target = new Vector2(.5, .5);
  const force = { v: 0 };
  let raf = 0, last = 0, time = 0, visible = true, destroyed = false, lastMove = 0;

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse.matches ? 1 : 1.5));
    renderer.setSize(w, h, false);
    material.uniforms.uRes!.value.set(w, h);
    draw();
  };
  const draw = () => renderer.render(scene, camera);
  const frame = (now: number) => {
    raf = 0;
    if (destroyed || !visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000 || 0, .05);
    last = now; time += dt;
    const u = material.uniforms;
    u.uTime!.value = time;
    u.uMouse!.value.lerp(target, 1 - Math.exp(-dt * 4));
    const active = now - lastMove < 1500 ? 1 : 0;
    force.v += (active - force.v) * (1 - Math.exp(-dt * 2));
    u.uMouseF!.value = force.v;
    draw();
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && !destroyed && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) return;
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    lastMove = performance.now();
  };
  const onVis = () => (document.hidden ? stop() : run());
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; visible ? run() : stop(); });
  const ro = new ResizeObserver(resize);
  const onLost = (e: Event) => { e.preventDefault(); stop(); canvas.classList.remove('is-live'); };
  const onRestored = () => { resize(); canvas.classList.add('is-live'); run(); };

  io.observe(host); ro.observe(host);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  resize();
  draw();
  canvas.classList.add('is-live');
  run();

  return {
    destroy() {
      destroyed = true; stop();
      io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      canvas.classList.remove('is-live');
      geometry.dispose(); material.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
