// Neura starts as black water. A touch sends ripples out from the finger, and the lock screen surfaces behind them.
const Wake = (() => {
  const MAX = 12;
  const WATER = `
precision highp float;
uniform vec2 R; uniform float T, HAS, OUT; uniform vec4 D[${MAX}]; uniform sampler2D S, F; uniform float FLOW; uniform vec2 G; uniform sampler2D W; uniform float TONE;
// How far a ripple has travelled after t seconds. It speeds up a little, so the far corners don't keep you waiting.
float reach(float t){ return 2.*t + 3.2*t*t; }
// Slope of the water at p: each touch adds a train of rings that is steep at the front and calms behind it.
vec2 slope(vec2 p, out float open){
  vec2 g = vec2(0.); open = -1.;
  for (int i = 0; i < ${MAX}; i++) {
    vec4 d = D[i]; float t = T - d.z; if (d.w <= 0. || t < 0.) continue;
    vec2 v = p - d.xy; float r = length(v) + 1e-4, f = reach(t), x = r - f;
    float fade = exp(-t*3.)*(.4 + 1./(1.+r*2.6)), train = smoothstep(.035,-.03,x)*exp(x*6.5);
    float wave = 42. - 9.*min(t,2.); float a = cos(x*wave)*train*fade;
    // The dimple under the finger, and the little crown that jumps back out of it
    a += (r < .22 ? sin(r*30.)*exp(-r*17.)*sin(t*17.)*exp(-t*7.)*1.7 : 0.);
    g += v/r*a*d.w; if (d.w > .9) open = max(open, f - r);
  }
  return g;
}
float show0(float open){ return HAS*smoothstep(.015, .30, open); }
void main(){
  vec2 p = gl_FragCoord.xy/R.y; float open; vec2 g = slope(p, open);
  vec2 uv = gl_FragCoord.xy/R, k = vec2(R.y/R.x, 1.), pull = vec2(0.), hill = vec2(0.);
  // Water that a finger has dragged along: it is carried, piles up in front and hollows out behind.
  if (FLOW > .5) { vec2 e = 1.5/G; pull = texture2D(F, uv).xy; hill = vec2(texture2D(F, uv + vec2(e.x, 0.)).z - texture2D(F, uv - vec2(e.x, 0.)).z, texture2D(F, uv + vec2(0., e.y)).z - texture2D(F, uv - vec2(0., e.y)).z)*G.y/3.; hill /= 1. + .8*length(hill); g += hill*.16*show0(open); }
  float show = HAS*smoothstep(.015, .30, open + .05*g.x + .06*g.y);
  vec2 b = (g*.05 + pull*.045)*k; vec3 c = vec3(texture2D(S, uv - b*1.09).r, texture2D(S, uv - b).g, texture2D(S, uv - b*.91).b);
  vec3 n = normalize(vec3(-g*1.5, 1.)); float up = dot(n, normalize(vec3(-.42,.62,.66))) - .66;
  c *= 1. + (up > 0. ? up*.5 : up*1.7); c += vec3(1.)*pow(max(up,0.)*2., 3.)*.7;
  // The water is black. Only the ripples can be seen, in the colours of the wallpaper that lies below.
  vec3 tone = texture2D(W, uv + g*.05*k).rgb, lit = mix(vec3(.5,.68,.9), tone/max(max(tone.r, max(tone.g, tone.b)), .02)*.9, TONE*smoothstep(.02, .14, max(tone.r, max(tone.g, tone.b))));
  vec3 night = tone*TONE*.30*smoothstep(0., 1.1, length(g)) + lit*pow(max(up,0.)*2.6, 1.45) + mix(vec3(.02,.03,.045), lit*.045, TONE)*min(1.,length(g)*2.) + vec3(.012,.02,.034)*min(1.,length(pull)*1.6);
  if (FLOW > .5) {
    // Moonlight on the dragged water: a soft sheen, a thin gleam along the crest, and a dim light from the other side
    vec3 m = normalize(vec3(-hill*1.35, 1.)); float a = dot(m, normalize(vec3(-.42,.62,.66))), o = dot(m, normalize(vec3(.5,-.45,.74))), deep = min(1., length(hill)*1.1);
    vec3 sheen = (vec3(.24,.36,.54)*pow(max(a - .62, 0.)*2.5, 1.25) + vec3(.62,.72,.84)*exp(-pow((a - .90)/.045, 2.))*.42 + vec3(.17,.27,.42)*pow(max(o - .70, 0.)*3.1, 1.3) + vec3(.55,.68,.85)*exp(-pow((o - .93)/.035, 2.))*.16)*smoothstep(0., 1., deep*1.5);
    night += mix(sheen, lit*dot(sheen, vec3(.3,.6,.1))*1.5, TONE*.75);
  }
  c = mix(night, c, show);
  gl_FragColor = vec4(c, 1.)*(1.-OUT);
}`;
  // The dragged water itself: speed in xy, height in z and how fast the height is changing in w.
  const DRAG = `
precision highp float;
uniform sampler2D F; uniform vec2 G; uniform vec4 HAND; uniform vec3 PUSH; uniform float DT;
void main(){
  vec2 uv = gl_FragCoord.xy/G, e = 1./G; float wide = G.x/G.y; vec2 p = vec2(uv.x*wide, uv.y);
  vec4 c = texture2D(F, uv), l = texture2D(F, uv - vec2(e.x, 0.)), r = texture2D(F, uv + vec2(e.x, 0.)), d = texture2D(F, uv - vec2(0., e.y)), u = texture2D(F, uv + vec2(0., e.y));
  // the current carries itself along, spreads a little and slows down
  vec2 w = texture2D(F, uv - c.xy*DT*vec2(1./wide, 1.)*.85).xy; w += ((l.xy + r.xy + d.xy + u.xy)*.25 - w)*.16; w *= exp(-DT*5.);
  // the finger takes the water under it along
  vec2 a = HAND.xy, b = HAND.zw - HAND.xy; float t = clamp(dot(p - a, b)/max(dot(b, b), 1e-7), 0., 1.), q = length(p - a - b*t);
  float grip = exp(-q*q/.0021)*PUSH.z; w = mix(w, PUSH.xy, grip*(1. - exp(-DT*16.)));
  float heap = (r.x - l.x + u.y - d.y)*.5*G.y, bend = (l.z + r.z + d.z + u.z - 4.*c.z)*G.y*G.y;
  float v = c.w + DT*(.045*bend - 2.3*heap - 34.*c.z); v *= exp(-DT*8.); float h = (c.z + DT*v)*exp(-DT*3.2); h = mix(h, (l.z + r.z + d.z + u.z)*.25, .10);
  gl_FragColor = vec4(w, clamp(h, -.6, .6), v);
}`;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  // A picture of the lock screen for the water to bend: wallpaper, panels, pictures, icons and every letter in its place.
  const picture = async (lock, w, h, d) => {
    const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.scale(d, d);
    const base = lock.querySelector(':scope > img') || lock.querySelector(':scope > canvas');
    const cover = (el, sw, sh, x, y, tw, th) => { const k = Math.max(tw / sw, th / sh), a = tw / k, b = th / k; g.drawImage(el, (sw - a) / 2, (sh - b) / 2, a, b, x, y, tw, th); };
    if (base) try { cover(base, base.naturalWidth || base.width, base.naturalHeight || base.height, 0, 0, w, h); } catch (e) { /* not ready */ }
    const scale = lock.getBoundingClientRect().width / (lock.offsetWidth || w), box = (r, q) => { g.beginPath(); g.roundRect ? g.roundRect(r.left, r.top, r.width, r.height, Math.min(q * scale, r.height / 2)) : g.rect(r.left, r.top, r.width, r.height); };
    const all = [...lock.querySelectorAll('*')].filter((e) => e !== base && !(e instanceof SVGElement && e.tagName !== 'svg'));
    const icons = new Map(await Promise.all(all.filter((e) => e.tagName === 'svg').map(async (e) => {
      const copy = e.cloneNode(true), s = getComputedStyle(e), r = e.getBoundingClientRect(), vars = ['--ink', '--tile', '--edge'].map((v) => `${v}:${s.getPropertyValue(v)}`).join(';');
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', r.width * d); copy.setAttribute('height', r.height * d); copy.setAttribute('style', `color:${s.color};${vars}`);
      const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`; await i.decode().catch(() => {}); return [e, i];
    })));
    for (const e of all) {
      const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (s.visibility === 'hidden' || !r.width) continue;
      const frost = /blur\(([\d.]+)px\)/.exec(s.backdropFilter || s.webkitBackdropFilter || ''), round = parseFloat(s.borderTopLeftRadius) || 0;
      // The shadow falls around the panel, not under it
      for (const one of s.boxShadow === 'none' ? [] : s.boxShadow.split(/,(?![^(]*\))/)) { const tint = /rgba?\([^)]*\)/.exec(one)?.[0], [dx, dy, soft, more] = (one.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+(?=px)/g) || []).map((n) => n * scale); if (!tint || dx === undefined || /inset/.test(one)) continue;
        g.save(); g.beginPath(); g.rect(0, 0, w, h); if (g.roundRect) g.roundRect(r.left, r.top, r.width, r.height, Math.min(round * scale, r.height / 2)); else g.rect(r.left, r.top, r.width, r.height); g.clip('evenodd'); g.shadowColor = tint; g.shadowBlur = (soft || 0) * d; g.shadowOffsetX = (dx + 9999) * d; g.shadowOffsetY = dy * d; g.fillStyle = '#000';
        const e2 = more || 0; box({ left: r.left - 9999 - e2, top: r.top - e2, width: r.width + e2 * 2, height: r.height + e2 * 2 }, round + e2); g.fill(); g.restore(); }
      // Frosted glass, like the real panels, so nothing changes when they take over
      if (frost) try {
        const reach = frost[1] * scale, cell = Math.max(1, reach / 2.5), cols = Math.max(4, Math.round(r.width / cell)), rows = Math.max(3, Math.round(r.height / cell)), v = soften(c, r.left * d, r.top * d, r.width * d, r.height * d, cols, rows, reach / cell, parseFloat(/saturate\(([\d.]+)/.exec(s.backdropFilter || s.webkitBackdropFilter)?.[1]) || 1);
        const small = document.createElement('canvas'); small.width = cols + 2; small.height = rows + 2; const q = small.getContext('2d'), px = q.createImageData(cols + 2, rows + 2); for (let y = 0; y < rows + 2; y++) for (let x = 0; x < cols + 2; x++) { const f = (Math.min(rows - 1, Math.max(0, y - 1)) * cols + Math.min(cols - 1, Math.max(0, x - 1))) * 3; for (let j = 0; j < 3; j++) px.data[(y * (cols + 2) + x) * 4 + j] = v[f + j]; px.data[(y * (cols + 2) + x) * 4 + 3] = 255; } q.putImageData(px, 0, 0);
        g.save(); box(r, round); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(small, 1, 1, cols, rows, r.left, r.top, r.width, r.height); g.restore();
      } catch (x) { /* plain glass will do */ }
      if (!/, 0\)$|transparent/.test(s.backgroundColor)) { g.fillStyle = s.backgroundColor; box(r, parseFloat(s.borderTopLeftRadius) || 0); g.fill(); }
      if (e.tagName === 'IMG') { g.save(); box(r, parseFloat(s.borderTopLeftRadius) || 0); g.clip(); try { cover(e, e.naturalWidth, e.naturalHeight, r.left, r.top, r.width, r.height); } catch (x) { /* not ready */ } g.restore(); }
      if (icons.has(e)) try { g.drawImage(icons.get(e), r.left, r.top, r.width, r.height); } catch (x) { /* skip this icon */ }
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) {
        const size = parseFloat(s.fontSize) * scale, gap = (parseFloat(s.letterSpacing) || 0) * scale; g.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; g.fillStyle = s.color; g.textBaseline = 'alphabetic';
        const m = g.measureText('x'), rise = m.fontBoundingBoxAscent || size * 0.95, fall = m.fontBoundingBoxDescent || size * 0.25, at = document.createRange();
        for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; at.setStart(n, i); at.setEnd(n, i + 1); const q = at.getBoundingClientRect(); g.fillText(n.data[i], q.left + (q.width - gap - g.measureText(n.data[i]).width) / 2, q.top + (q.height - rise - fall) / 2 + rise); }
      }
    }
    return c;
  };

  // A picture, or a part of one, blurred down to a small grid of colours. `wide` is how far the blur reaches, in cells.
  const COLS = 24, ROWS = 16;
  const soften = (el, sx, sy, sw, sh, cols, rows, wide, sat = 1) => {
    let from = el, x = sx, y = sy, w = sw, h = sh; const make = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; const g = c.getContext('2d', { willReadFrequently: a === cols }); g.imageSmoothingQuality = 'high'; g.drawImage(from, x, y, w, h, 0, 0, a, b); from = c; x = y = 0; w = a; h = b; return g; };
    while (w > cols * 4 && h > rows * 4) make(Math.max(cols, Math.round(w / 3)), Math.max(rows, Math.round(h / 3))); const all = make(cols, rows).getImageData(0, 0, cols, rows).data;
    let v = new Float32Array(cols * rows * 3); for (let i = 0; i < cols * rows; i++) for (let j = 0; j < 3; j++) v[i * 3 + j] = all[i * 4 + j];
    const n = Math.ceil(wide * 2.6), ks = Array.from({ length: n * 2 + 1 }, (_, i) => Math.exp(-((i - n) ** 2) / (2 * wide * wide))), sum = ks.reduce((a, b) => a + b, 0), fold = (i, m) => { const p = 2 * m; i = ((i % p) + p) % p; return i < m ? i : p - 1 - i; };
    for (const across of [true, false]) { const o = new Float32Array(v.length); for (let b = 0; b < rows; b++) for (let a = 0; a < cols; a++) for (let q = -n; q <= n; q++) { const f = (across ? b * cols + fold(a + q, cols) : fold(b + q, rows) * cols + a) * 3, k = ks[q + n] / sum, t = (b * cols + a) * 3; o[t] += v[f] * k; o[t + 1] += v[f + 1] * k; o[t + 2] += v[f + 2] * k; } v = o; }
    if (sat !== 1) for (let i = 0; i < v.length; i += 3) { const l = v[i] * 0.213 + v[i + 1] * 0.715 + v[i + 2] * 0.072; for (let j = 0; j < 3; j++) v[i + j] = Math.max(0, Math.min(255, l + (v[i + j] - l) * sat)); }
    return v;
  };

  // One drop of water, made on the spot.
  const drop = (level) => {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)(), out = a.createGain(), t = a.currentTime; out.gain.value = level; out.connect(a.destination);
      for (const [at, from, to, loud] of [[0, 380, 1050, 0.5], [0.11, 620, 1500, 0.22], [0.24, 500, 1180, 0.1]]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(from, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + 0.075); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(loud, t + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.34); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + 0.4); }
      setTimeout(() => a.close(), 1200);
    } catch (e) { /* no sound here */ }
  };

  // Resolves once the person has woken the screen and the lock screen has surfaced.
  const sleep = (level) => new Promise((done) => {
    const pond = document.getElementById('boot'), root = document.getElementById('root'), hint = pond.querySelector('p');
    pond.style.display = ''; pond.style.opacity = 1; root.inert = true; hint.classList.remove('gone'); pond.focus({ preventScroll: true });
    const canvas = document.createElement('canvas'), how = { alpha: true, premultipliedAlpha: true, antialias: false }, gl2 = canvas.getContext('webgl2', how), gl = gl2 || canvas.getContext('webgl', how); let water = null, awake = 0, born = performance.now(), over = false, at = {}, has = 0, next = 0;
    const drops = Array.from({ length: MAX }, () => [0, 0, 0, 0]), clock = () => (performance.now() - born) / 1000;
    const fit = () => { const d = Math.min(1.5, devicePixelRatio || 1); canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); };
    const finish = () => { if (over) return; over = true; root.inert = false; pond.style.display = 'none'; canvas.remove(); if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext(); for (const [n, f] of listeners) pond.removeEventListener(n, f); removeEventListener('resize', fit); done(); };
    let ok = false;
    if (gl) {
      const p = gl.createProgram(); for (const [type, text] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, WATER]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('water', gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); ok = gl.getProgramParameter(p, gl.LINK_STATUS);
      if (ok) { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); for (const n of ['R', 'T', 'HAS', 'OUT', 'D', 'S', 'F', 'FLOW', 'G', 'W', 'TONE']) at[n] = gl.getUniformLocation(p, n); water = p; }
    }
    // The dragged water lives in two small pictures that take turns
    const tub = { on: false, hand: null, to: null, stirred: -9, was: 0 };
    if (ok && gl2 && !still() && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) try {
      const p = gl.createProgram(); for (const [type, text] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, DRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('drag', gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); tub.p = p; tub.u = {}; for (const n of ['F', 'G', 'HAND', 'PUSH', 'DT']) tub.u[n] = gl.getUniformLocation(p, n);
      tub.h = 240; tub.w = Math.min(560, Math.max(110, Math.round(240 * innerWidth / innerHeight))); gl.activeTexture(gl.TEXTURE1);
      tub.sides = [0, 1].map(() => { const x = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tub.w, tub.h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f }; });
      tub.on = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; for (const s of tub.sides) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
    } catch (e) { tub.on = false; }
    const stir = (t) => {
      const dt = Math.min(0.05, Math.max(0, t - tub.was)); tub.was = t; if (!tub.on || !dt) return; const n = Math.max(1, Math.round(dt * 120)), from = tub.hand || tub.to || [0, 0], to = tub.to || from, held = !!tub.to; let v = [(to[0] - from[0]) / dt, (to[1] - from[1]) / dt]; const fast = Math.hypot(...v), top = 2.2; if (fast > top) v = v.map((x) => x * top / fast);
      gl.useProgram(tub.p); gl.activeTexture(gl.TEXTURE1); gl.viewport(0, 0, tub.w, tub.h); gl.uniform1i(tub.u.F, 1); gl.uniform2f(tub.u.G, tub.w, tub.h); gl.uniform1f(tub.u.DT, dt / n); gl.uniform3f(tub.u.PUSH, v[0], v[1], held && fast > 0.02 ? 1 : 0);
      for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = (k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]; gl.uniform4f(tub.u.HAND, ...q(a), ...q(b)); gl.bindTexture(gl.TEXTURE_2D, tub.sides[0].x); gl.bindFramebuffer(gl.FRAMEBUFFER, tub.sides[1].f); gl.drawArrays(gl.TRIANGLES, 0, 3); tub.sides.reverse(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tub.sides[0].x); gl.activeTexture(gl.TEXTURE0); tub.hand = tub.to;
    };
    fit(); addEventListener('resize', fit); if (ok) pond.prepend(canvas);
    const surface = async () => {
      const lock = root.querySelector('section[aria-label="Lock screen"], section[aria-label="Bloquear pantalla"]'); if (!lock) return;
      const c = await picture(lock, innerWidth, innerHeight, Math.min(1.5, devicePixelRatio || 1)); if (over || !ok) return;
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); has = 1;
    };
    // The wallpaper, blurred down to a handful of colours
    const hue = { on: 0, x: null, next: 0, was: 0, now: null, goal: null, few: Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS }), out: new Uint8Array(COLS * ROWS * 4) };
    const tint = () => {
      const lock = root.querySelector('section[aria-label="Lock screen"], section[aria-label="Bloquear pantalla"]'), base = lock?.querySelector(':scope > img') || lock?.querySelector(':scope > canvas'), w = base?.naturalWidth || base?.width, h = base?.naturalHeight || base?.height; if (!w || !h) return;
      const k = Math.max(innerWidth / w, innerHeight / h), a = innerWidth / k, b = innerHeight / k;
      try {
        const v = soften(base, (w - a) / 2, (h - b) / 2, a, b, COLS, ROWS, 2.2); let top = 0; for (let i = 0; i < v.length; i++) top = Math.max(top, v[i]); if (top < 4) return; const up = Math.min(2.5, 235 / top);
        for (let i = 0; i < v.length; i += 3) { const c = [v[i] * up, v[i + 1] * up, v[i + 2] * up], l = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1, hi = Math.max(...c), rich = (hi - Math.min(...c)) / (hi + 1), sure = Math.min(1, rich / 0.08), more = 1 + (Math.min(6, Math.max(1, (0.35 + rich * 0.6) / (rich + 0.001))) - 1) * sure * sure * (3 - 2 * sure); c.forEach((n, j) => { v[i + j] = Math.max(0, Math.min(255, l + (n - l) * more)); }); }
        hue.goal = v; if (!hue.now) { hue.now = v.slice(); hue.on = hue.was = clock(); pour(); }
      } catch (e) { /* the wallpaper can't be read, so the water stays black */ }
    };
    const pour = () => {
      for (let i = 0, y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++, i += 4) { const f = ((ROWS - 1 - y) * COLS + x) * 3; for (let j = 0; j < 3; j++) hue.out[i + j] = hue.now[f + j] + 0.5; hue.out[i + 3] = 255; }
      gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); const first = !hue.x; gl.bindTexture(gl.TEXTURE_2D, hue.x ||= gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COLS, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, hue.out); if (first) for (const [n, m] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, m); gl.activeTexture(gl.TEXTURE0);
    };
    // New colours never arrive at once: the water drifts towards them
    const drift = (t) => {
      const dt = Math.min(0.1, Math.max(0, t - hue.was)); hue.was = t; if (!hue.now) return false; let far = 0; const k = 1 - Math.exp(-dt / 1.6);
      for (let i = 0; i < hue.now.length; i++) { const d = hue.goal[i] - hue.now[i]; far = Math.max(far, Math.abs(d)); hue.now[i] += d * k; } if (far > 0.4) pour(); return far > 0.4;
    };
    const touch = (x, y, force) => { drops[next] = [x / innerHeight, 1 - y / innerHeight, clock(), force]; next = next + 1 < MAX ? next + 1 : awake ? 1 : 0; };
    const wake = async (x, y) => {
      if (awake) { touch(x, y, 0.62); return; }
      hint.classList.add('gone'); awake = performance.now(); drop(level);
      if (still() || !ok) { root.inert = false; const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); if (still()) await pond.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).finished; else { root.style.zIndex = 6; await root.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 800, easing: 'cubic-bezier(.3,0,.5,1)' }).finished; root.style.zIndex = ''; } finish(); return; }
      next = 0; touch(x, y, 1); setTimeout(() => !over && touch(x, y, 0.5), 80); surface();
    };
    const listeners = [
      ['pointerdown', (e) => { e.preventDefault(); wake(e.clientX, e.clientY); tub.hand = tub.to = [e.clientX / innerHeight, 1 - e.clientY / innerHeight]; }],
      // Moving drags the water along. It never starts a new ripple; only a touch does.
      ['pointermove', (e) => { const p = [e.clientX / innerHeight, 1 - e.clientY / innerHeight]; if (!tub.to || clock() - tub.stirred > 0.25) tub.hand = p; tub.to = p; tub.stirred = clock(); }],
      ['pointerleave', () => { tub.to = tub.hand = null; }],
      ['keydown', (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (!e.repeat) wake(innerWidth / 2, innerHeight / 2); }],
      ['click', (e) => { if (!awake && e.detail === 0) wake(innerWidth / 2, innerHeight / 2); }]
    ];
    for (const [n, f] of listeners) pond.addEventListener(n, f);
    const draw = () => {
      if (over) return; requestAnimationFrame(draw); if (!ok) return;
      const t = clock(); if (!awake && t > hue.next) { hue.next = t + (hue.on ? 1 : 0.25); tint(); } drift(t);
      const tone = hue.on ? Math.min(1, (t - hue.on) / 1.4) : 0, live = drops.some((d) => d[3] && t - d[2] < 4.2) || (tub.on && t - tub.stirred < 3.5); let out = 0;
      if (awake && has) { const f = drops[0], s = t - f[2], r = innerWidth / innerHeight, far = Math.hypot(Math.max(f[0], r - f[0]), Math.max(f[1], 1 - f[1])), end = (-2 + Math.sqrt(4 + 4 * 3.2 * (far + 0.3))) / 6.4; out = Math.max(0, Math.min(1, (s - end) / 0.18)); if (out >= 1) { finish(); return; } }
      if (!live && !awake) { tub.was = t; if (canvas.dataset.idle) return; canvas.dataset.idle = 1; } else delete canvas.dataset.idle;
      stir(t); gl.useProgram(water); gl.uniform1i(at.F, 1); gl.uniform1i(at.W, 2); gl.uniform1f(at.TONE, tone * tone * (3 - 2 * tone)); gl.uniform1f(at.FLOW, tub.on ? 1 : 0); gl.uniform2f(at.G, tub.w || 1, tub.h || 1);
      pond.style.background = out > 0 ? 'transparent' : '#000'; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(at.R, canvas.width, canvas.height); gl.uniform1f(at.T, t); gl.uniform1f(at.HAS, has); gl.uniform1f(at.OUT, out * out * (3 - 2 * out)); gl.uniform4fv(at.D, drops.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(draw);
  });
  return { sleep, wait };
})();
