// Honey on a page: it runs down over the film under the header and gathers in a pool under the headline.
// The footer uses the same honey without a film. While the page scrolls, the runs fall exactly as fast as it does.
// It is one shader on one plane: where honey lies, it bends and colours the picture behind it.
import { $, calm, clamp, film, narrow, saving, stopper, whileSeen } from './dom.js';

const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform vec2 uSize; uniform float uTime; uniform float uPool; uniform float uRun; uniform sampler2D uFilm; uniform vec4 uFit; uniform float uFoot; uniform float uFall; uniform float uDrip; uniform vec3 uHand; uniform float uUnit; uniform float uBand;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
// Distance to the honey in units of uUnit pixels: below zero is inside.
float honey(vec2 q, vec2 box) {
  float wave = .035 * sin(q.x * 1.7 + uTime * .32) + .022 * sin(q.x * 3.9 - uTime * .45) + .012 * sin(q.x * 7.3 + uTime * .7);
  float hand = uHand.z * .1 * exp(-pow((q.x - uHand.x) * 2.6, 2.));
  float d = (q.y - (uPool + wave + hand)) * .96;
  if (uDrip < .5) return d;
  // A film of honey along the upper edge, and runs of it on their way down.
  // (Over the gallery and the journal the honey is a broad band first: uBand is its height.)
  float top = box.y - q.y - uBand;
  d = smin(d, top - (.035 + .02 * sin(q.x * 2.3 + 1.) + .012 * sin(q.x * 5.1)), .1);
  float step = .46;
  float id = floor(q.x / step);
  for (float i = -1.; i <= 1.; i++) {
    float n = id + i; float a = hash(n); float b = hash(n + 41.);
    if (b < .3) continue;
    float x = (n + .5 + (a - .5) * .55) * step;
    float len = (.1 + .62 * a * a) * (1. + .1 * sin(uTime * (.16 + .1 * b) + a * 9.)) * (box.y - max(uPool, 0.) - uBand) * .82 * uDrip + uRun * (box.y + .4) * (.6 + b) + uFall;
    float w = mix(.022, .05, b);
    float y = clamp(top, 0., len);
    float neck = w * mix(1., .52, smoothstep(0., .55, y / len)) ;
    float dx = q.x - x - .012 * sin(top * 5. + a * 20.);
    d = smin(d, length(vec2(dx, top - y)) - neck, .07);
    d = smin(d, length(vec2(dx, (top - len) * .8)) - w * 1.12, .05);
  }
  return d;
}
float thick(float d) { float t = clamp(-d / .075, 0., 1.); return sqrt(1. - (1. - t) * (1. - t)); }
// The film ends a little below the surface of the pool; uFit places it exactly as the page does.
vec3 pic(vec2 uv) { uv.y = (uv.y - uFoot) / (1. - uFoot); return pow(texture2D(uFilm, clamp(uv, 0., 1.) * uFit.xy + uFit.zw).rgb, vec3(2.2)); }
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 box = uSize / uUnit;
  vec2 q = gl_FragCoord.xy / uUnit;
  float d = honey(q, box);
  float px = 1.2 / uUnit;
  float a = smoothstep(px, -px, d);
  if (a <= 0.) { gl_FragColor = vec4(0.); return; }
  float e = .006;
  float t = thick(d);
  vec2 g = vec2(thick(honey(q + vec2(e, 0.), box)) - thick(honey(q - vec2(e, 0.), box)), thick(honey(q + vec2(0., e), box)) - thick(honey(q - vec2(0., e), box))) / (2. * e);
  // The pool is never quite flat: slow swells catch the light.
  float deep = max(0., uPool - q.y);
  if (uBand > 0.) deep = max(0., q.y - box.y + uBand);
  g += vec2(cos(q.x * 2.1 + q.y * 3. + uTime * .3), sin(q.y * 6. - q.x * 1.3 + uTime * .24)) * .32 * smoothstep(0., .25, deep);
  vec3 n = normalize(vec3(-g * .085, 1.));
  vec3 back = pic(uv - n.xy * .11 * (.4 + t));
  float len = t * .55 + deep * 2.6;
  vec3 col = back * 1.15 * exp(-vec3(.10, .62, 3.4) * len);
  // Light that stays in the honey: the site's own honey gradient, deeper towards the right.
  float s = clamp(uv.x * .55 + (1. - uv.y) * .6, 0., 1.);
  vec3 glow = mix(vec3(.947, .624, .115), mix(vec3(.914, .462, .027), vec3(.815, .356, .003), smoothstep(.55, 1., s)), smoothstep(0., .6, s));
  col = mix(col, glow, 1. - exp(-len * 2.1 - t * .12));
  float rim = pow(1. - n.z, 1.4);
  col *= 1. - .55 * rim * smoothstep(.0, .6, dot(n.xy, vec2(-.5, .8)) * 2.);
  col += vec3(1., .62, .12) * .55 * rim * smoothstep(0., .5, dot(n.xy, vec2(.45, -.8)));
  vec3 h = normalize(vec3(-.42, .62, 1.25));
  float w = dot(n, h);
  col += vec3(1., .96, .86) * (smoothstep(.984, .996, w) * .85 * smoothstep(.12, .03, deep) + smoothstep(.9, 1., w) * .1);
  gl_FragColor = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)) * a, a);
}`;

// now: the honey is drawn before this returns. Otherwise the graphics card prepares it in its own time, the page shows
// its plain honey from the first paint on, and the running honey takes over softly when it is ready.
export function initLiquid(root, { first = false, wait = false, now: atOnce = true } = {}) {
  const canvas = $('canvas', root);
  const video = $('.hero__film video, .top__film video', root);
  const text = $('[data-pool]', root);
  const band = root.matches('[data-band]');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no WebGL');
  const make = (type, code) => { const x = gl.createShader(type); gl.shaderSource(x, code); gl.compileShader(x); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  const fs = make(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  let ask = () => {};
  const begin = () => {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(fs) || 'shader');
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['uSize', 'uTime', 'uPool', 'uRun', 'uFit', 'uFoot', 'uFall', 'uDrip', 'uHand', 'uUnit', 'uBand'].map((k) => [k, gl.getUniformLocation(prog, k)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (video?.dataset.still && narrow()) video.poster = video.dataset.still;
    const upload = (src) => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    // Until the picture is in, the honey stands before its own colour, never before black.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([236, 200, 120]));
    let pic = [16, 9];
    if (video) {
      const still = new Image();
      still.onload = () => { if (video.readyState < 2) { upload(still); pic = [still.width, still.height]; ask(); } };
      still.src = video.poster;
    } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 244, 216]));
    // Where a product stands in the film, the runs stay short and leave its label free.
    gl.uniform1f(u.uDrip, video ? ($('.stage, .row', root) ? 0.56 : band ? 0.96 : 1) : 0);

    let W = 1; let H = 1; let broad = 0; let unit = 1; let pool = 0; let foot = 0; let scale = 1;
    const size = () => {
      const c = canvas.getBoundingClientRect();
      const dpr = video || band ? Math.min(devicePixelRatio, 1.5) : 1;
      scale = dpr;
      W = canvas.width = Math.round(c.width * dpr);
      H = canvas.height = Math.round(c.height * dpr);
      unit = Math.max(320, Math.min(c.width * 1.15, c.height, 900)) * dpr;
      broad = band ? ($('[data-top-text]', root).getBoundingClientRect().height * dpr) / unit : 0;
      pool = band ? -1 : ((c.bottom - text.getBoundingClientRect().top) * dpr) / unit;
      foot = video ? (c.bottom - video.getBoundingClientRect().bottom) / c.height : 0;
      gl.viewport(0, 0, W, H);
      ask();
    };
    let clock = 0; let start = first && !calm ? 0 : 9; let last = 0; let frame = 0; let seen = false; let stopped = false; let moved = 0;
    // Where the film is anchored, the same as its object-position on the page.
    const at = video ? getComputedStyle(video).objectPosition.split(' ').map((v) => parseFloat(v) / 100) : [0.5, 0.5];
    const hand = { x: 0, on: 0, to: 0 };
    function draw(now) {
      frame = 0;
      const real = last ? (now - last) / 1000 : 0.016;
      const dt = Math.min(0.05, real);
      last = now;
      if (!stopped && !wait) { clock += dt; start += Math.min(0.4, real); }
      hand.on += (hand.to - hand.on) * (1 - Math.exp(-dt * 3));
      if (now - moved > 900) hand.to = 0;
      if (video && video.readyState >= 2 && video.videoWidth) { upload(video); pic = [video.videoWidth, video.videoHeight]; }
      // At first the honey covers everything; then it runs off and the film comes through.
      const k = clamp(start / 2.3);
      const cover = (1 - k) ** 3;
      const r = (W / (H * (1 - foot))) / (pic[0] / pic[1]);
      const fx = r < 1 ? r : 1; const fy = r < 1 ? 1 : 1 / r;
      gl.uniform2f(u.uSize, W, H);
      gl.uniform1f(u.uUnit, unit);
      gl.uniform1f(u.uTime, clock + 20);
      gl.uniform1f(u.uPool, pool + cover * (H / unit - pool + 0.25));
      gl.uniform1f(u.uRun, clamp(1 - start / 3.4) ** 2.2);
      gl.uniform4f(u.uFit, fx, fy, (1 - fx) * at[0], (1 - fy) * (1 - at[1]));
      gl.uniform1f(u.uFoot, foot);
      gl.uniform1f(u.uBand, broad);
      gl.uniform1f(u.uFall, calm || !video || band ? 0 : (scrollY * scale) / unit);
      gl.uniform3f(u.uHand, hand.x, 0, hand.on);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen && !stopped && !calm && (!band || video || clock < 6)) ask(); else last = 0;
    }
    ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    root.addEventListener('pointermove', (e) => {
      const c = canvas.getBoundingClientRect();
      hand.x = ((e.clientX - c.left) / c.width) * (W / unit);
      hand.to = 1; moved = performance.now();
    });
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('is-ready'));
    const roll = calm || saving || !video?.dataset.film ? () => {} : film(video);
    const button = $('[data-stopper]', root);
    if (button) stopper(button, (v) => { stopped = v; roll(seen && !v); ask(); });
    whileSeen(root, (on) => { seen = on; last = 0; if (on) ask(); roll(on && !stopped); });
    new ResizeObserver(size).observe(root);
    document.fonts.ready.then(size);
    size();
    // The first drop is drawn at once, in the same frame in which the honey becomes visible.
    cancelAnimationFrame(frame); draw(performance.now());
    if (atOnce || wait) root.classList.add('is-ready');
    else { root.classList.add('is-coming'); setTimeout(() => { root.classList.add('is-ready'); root.classList.remove('is-coming'); }, 520); }
    try { sessionStorage.honey = 1; } catch {}
  };
  if (atOnce) begin();
  else {
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    const look = () => {
      if (ext && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) return void setTimeout(look, 40);
      try { begin(); } catch (e) { console.warn('Honey layer unavailable:', e); }
    };
    setTimeout(look, 0);
  }
  // Lets waiting honey run. If it is not ready by then, it comes in as a resting pool, without the big pour.
  return () => { if (!root.classList.contains('is-ready')) first = false; wait = false; ask(); };
}
