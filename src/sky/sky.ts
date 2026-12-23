/** Draws the sky and moves it through the day. */
import { css, gradient, ink, sky, type Sky } from './time';

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAGMENT = `
precision highp float;
uniform vec2 size, sunAt, look;
uniform vec3 top, mid, low, cloud, sun;
uniform float t, clouds, stars, glow, unit;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    a *= .5;
  }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float wide = size.x / size.y;
  vec3 c = uv.y > .45 ? mix(mid, top, smoothstep(.45, 1., uv.y)) : mix(low, mid, smoothstep(0., .45, uv.y));

  vec2 to = (uv - sunAt) * vec2(wide, 1.);
  float far = length(to), disc = .046 * clamp(wide, .6, 1.);
  c = mix(c, sun, glow * exp(-far * 3.2) * .8);
  c = mix(c, mix(vec3(1), sun, .45), smoothstep(disc + .0025, disc - .0025, far));

  if (stars > .01) {
    vec2 g = (gl_FragCoord.xy / unit + look * 6.) / 46.;
    vec2 cell = floor(g);
    float r = hash(cell);
    vec2 at = vec2(hash(cell + 3.1), hash(cell + 8.7)) * .8 + .1;
    float d = length(fract(g) - at) * 46.;
    float blink = .7 + .3 * sin(t * (.6 + r * 2.) + r * 40.);
    c += stars * step(.45, r) * smoothstep(1.5, .2, d) * blink * (.25 + .75 * r) * smoothstep(.0, .5, uv.y);
  }

  // Clouds lie flat, so they get smaller towards the horizon.
  float up = uv.y + .22;
  vec2 q = vec2((uv.x - .5) * wide, 1.) / up * 1.9 + vec2(t * .012, t * .004) + look * .03;
  float body = fbm(q + .55 * fbm(q * 1.7 - t * .008));
  float thick = smoothstep(.47, .74, body) * clouds * smoothstep(.02, .3, uv.y);
  float lit = smoothstep(.42, .9, fbm(q + normalize(sunAt - uv + .001) * .16));
  c = mix(c, mix(mix(cloud, mid, .35), cloud, 1. - lit * .7), thick);

  c += (hash(gl_FragCoord.xy + fract(t)) - .5) / 255.;
  gl_FragColor = vec4(c, 1.);
}`;

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const UNIFORMS = ['size', 'sunAt', 'look', 'top', 'mid', 'low', 'cloud', 'sun', 't', 'clouds', 'stars', 'glow', 'unit'] as const;

let now = 0;
let target = 0;
let frame = 0;
let last = 0;
let drawn = 0;
/** Pixels drawn for each pixel of the page. Goes down on slow computers. */
let scale = innerWidth < 700 ? 0.6 : 0.5;
let slow = 0;
let calm = false;
const look = { x: 0, y: 0, tx: 0, ty: 0 };
let paint: ((s: Sky, seconds: number) => void) | null = null;
let shown = '';
/** How far a page was scrolled, in screens. The moon rises out of its way. */
let far = 0;

async function setup(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Asking for the result too early would stop the page until it is there.
  const later = gl.getExtension('KHR_parallel_shader_compile');
  while (later && !gl.isContextLost() && !gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) {
    await new Promise((done) => setTimeout(done, 40));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]));

  return (s: Sky, seconds: number) => {
    const [w, h] = [Math.ceil(innerWidth * scale), Math.ceil(innerHeight * scale)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(u.size, w, h);
    // White words must not cross a bright disc: the moon goes up, the evening sun down.
    const lift = far * (s.stars > 0.5 ? 1 : s.stars > 0.1 ? -0.5 : 0);
    gl.uniform2f(u.sunAt, s.at[0], s.at[1] + lift);
    gl.uniform2f(u.look, look.x, look.y);
    for (const name of ['top', 'mid', 'low', 'cloud', 'sun'] as const) gl.uniform3f(u[name], ...s[name]);
    for (const name of ['clouds', 'stars', 'glow'] as const) gl.uniform1f(u[name], s[name]);
    gl.uniform1f(u.t, seconds);
    gl.uniform1f(u.unit, scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Puts the text colour in step with the sky. */
function dress(s: Sky) {
  const tone = ink(s);
  if (root.dataset.ink !== tone) {
    root.dataset.ink = tone;
    // Seen when a phone scrolls past the edge.
    root.style.background = css(s.mid);
  }
  const top = css(s.top);
  if (top === shown) return;
  shown = top;
  document.querySelector<HTMLElement>('#sky')!.style.background = gradient(s);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', top);
}

function tick(ms: number) {
  frame = 0;
  const gap = Math.min(0.1, (ms - last) / 1000 || 0.016);
  last = ms;
  const moving = Math.abs(target - now) > 0.0005;
  now = moving && !still.matches ? now + (target - now) * (1 - Math.exp(-gap * 7)) : target;
  look.x += (look.tx - look.x) * Math.min(1, gap * 3);
  look.y += (look.ty - look.y) * Math.min(1, gap * 3);
  // Clouds drift slowly, so half the frames are enough.
  if (moving || ms - drawn > 30) {
    // Long gaps in a row mean the sky costs too much here.
    if (drawn && ms - drawn < 400) slow = ms - drawn > 60 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12) {
      slow = 0;
      if (scale > 0.26) scale *= 0.7;
      else calm = true;
    }
    drawn = ms;
    const s = sky(now);
    dress(s);
    paint?.(s, still.matches ? 40 : 40 + ms / 1000);
  }
  if (moving || !(still.matches || calm)) wake();
}

function wake() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
}

/** Moves the day to a time from 0 to 1. */
export function goTo(time: number, atOnce = false) {
  target = time;
  if (atOnce) now = time;
  wake();
}

export function startSky(time: number) {
  goTo(time, true);
  const canvas = document.querySelector<HTMLCanvasElement>('#sky canvas')!;
  // The gradient is there at once. The rest waits until the page has settled.
  const begin = async () => {
    paint = await setup(canvas);
    drawn = 0;
    if (paint) canvas.classList.add('on');
    wake();
  };
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(begin, { timeout: 2000 }) : setTimeout(begin, 300));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    paint = null;
    canvas.classList.remove('on');
  });
  canvas.addEventListener('webglcontextrestored', begin);
  // On the home page the scroll already moves the whole day.
  const scrolled = () => {
    far = document.querySelector('.hero') ? 0 : scrollY / innerHeight;
    wake();
  };
  addEventListener('scroll', scrolled, { passive: true });
  document.addEventListener('astro:page-load', scrolled);
  addEventListener('resize', () => { drawn = 0; wake(); });
  document.addEventListener('visibilitychange', () => { drawn = 0; wake(); });
  still.addEventListener('change', wake);
  // Changing pages replaces what was set on the root element.
  document.addEventListener('astro:after-swap', () => { shown = ''; dress(sky(now)); });
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      look.tx = e.clientX / innerWidth - 0.5;
      look.ty = 0.5 - e.clientY / innerHeight;
    }, { passive: true });
  }
}
