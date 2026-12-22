// Neura's house. Light, warmth, scent and music spread out from each person, go easily through doors,
// and seep through walls. Light and music arrive at once; warmth and scent take their time and leave a trail.
window.House = (() => {
  const W = 160, H = 100, N = W * H, FULL = Math.PI * 2;
  // One unit is 12.5 cm, so the house is about 18.5 by 11 metres.
  const ROOMS = { Kitchen: [36, 45], Study: [77, 19], Bedroom: [124, 35], Bathroom: [99, 24], 'Living room': [43, 72], 'Guest room': [119, 71], Courtyard: [73, 60] };
  const HOUSE = [[6, 16], [54, 16], [54, 6], [86, 6], [86, 12], [112, 12], [112, 6], [154, 6], [154, 58], [146, 58], [146, 94], [112, 94], [112, 88], [54, 88], [54, 94], [6, 94]];
  const YARD = [66, 40, 36, 28];
  const lines = (list) => { const p = new Path2D(); for (const [x1, y1, x2, y2] of list) { p.moveTo(x1, y1); p.lineTo(x2, y2); } return p; };
  const outline = new Path2D(); HOUSE.forEach(([x, y], i) => outline[i ? 'lineTo' : 'moveTo'](x, y)); outline.closePath();
  const INNER = [[6, 54, 33, 54], [54, 16, 54, 34], [54, 52, 54, 60], [54, 76, 54, 88], [54, 32, 62, 32], [69, 32, 96, 32], [103, 32, 112, 32], [86, 12, 86, 32], [112, 12, 112, 34], [112, 41, 112, 70], [112, 77, 112, 88], [112, 46, 118, 46], [125, 46, 154, 46], [112, 58, 146, 58]];
  const GLASS = [[66, 40, 102, 40], [102, 40, 102, 68], [66, 40, 66, 50], [66, 60, 66, 68], [66, 68, 79, 68], [91, 68, 102, 68]], inner = lines(INNER), glass = lines(GLASS);
  const sealed = lines([...INNER, [6, 54, 54, 54], [54, 16, 54, 88], [54, 32, 112, 32], [112, 12, 112, 88], [112, 46, 154, 46], [66, 40, 66, 68], [66, 68, 102, 68], [66, 40, 102, 40], [102, 40, 102, 68]]);
  const WINDOWS = [[14, 16, 42, 16], [6, 24, 6, 45], [6, 60, 6, 86], [13, 94, 45, 94], [60, 6, 81, 6], [95, 12, 104, 12], [121, 6, 146, 6], [154, 13, 154, 38], [146, 65, 146, 86], [120, 94, 139, 94], [60, 88, 71, 88], [91, 88, 106, 88]];
  // Doors: the hinge, how wide, and the two angles the leaf swings between
  const DOORS = [[62, 32, 7, -90, 0], [103, 32, 7, 180, 270], [112, 34, 7, 0, 90], [118, 46, 7, 0, 90], [112, 77, 7, -90, 0], [77, 88, 9, -90, 0]];
  // Where the walls are, as a small map
  const map = (wide, ...paths) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.lineWidth = wide; for (const p of paths) g.stroke(p); const d = g.getImageData(0, 0, W, H).data; return Uint8Array.from({ length: N }, (_, i) => (d[i * 4 + 3] > 110 ? 1 : 0)); };
  const wall = map(2.4, outline, inner), pane = map(1.8, glass), inside = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fill(outline); const d = g.getImageData(0, 0, W, H).data; return Uint8Array.from({ length: N }, (_, i) => (d[i * 4 + 3] > 100 ? 1 : 0)); })();
  const near = map(4.4, outline, inner), nearPane = map(3.4, glass), shut = map(2.4, sealed, outline);
  const cost = Float32Array.from({ length: N }, (_, i) => (!inside[i] ? 40 : wall[i] ? 8 : pane[i] ? 4 : 1)), hard = Float32Array.from({ length: N }, (_, i) => (!inside[i] || near[i] || nearPane[i] ? 400 : 1));
  // Which room each spot belongs to
  const which = new Int8Array(N).fill(-1), names = [...Object.keys(ROOMS), 'Hall'];
  [...Object.values(ROOMS), [80, 78], [135, 52]].forEach(([x, y], n) => { const id = n > names.length - 1 ? names.indexOf('Bedroom') : n; const todo = [Math.round(y) * W + Math.round(x)]; while (todo.length) { const i = todo.pop(); if (i < 0 || i >= N || which[i] >= 0 || shut[i] || !inside[i]) continue; which[i] = id; todo.push(i - 1, i + 1, i - W, i + W); } });
  for (let turn = 0; turn < 4; turn++) for (let i = W; i < N - W; i++) if (which[i] < 0 && inside[i]) which[i] = Math.max(which[i - 1], which[i + 1], which[i - W], which[i + W]);
  // How far every spot is from (x, y), when walls slow you down
  const rad = (d) => d * Math.PI / 180;
  const reach = (out, x, y, slow) => {
    out.fill(1e6); const cx = Math.max(1, Math.min(W - 2, Math.floor(x))), cy = Math.max(1, Math.min(H - 2, Math.floor(y)));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) out[(cy + j) * W + cx + i] = Math.hypot(cx + i - x, cy + j - y);
    for (let round = 0; round < 3; round++) for (const [dx, dy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      for (let y0 = dy > 0 ? 1 : H - 2; y0 > 0 && y0 < H - 1; y0 += dy) for (let x0 = dx > 0 ? 1 : W - 2; x0 > 0 && x0 < W - 1; x0 += dx) {
        const i = y0 * W + x0, a = Math.min(out[i - 1], out[i + 1]), b = Math.min(out[i - W], out[i + W]), f = slow[i]; if (Math.min(a, b) >= out[i]) continue;
        const d = Math.abs(a - b) >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - (a - b) * (a - b))) / 2; if (d < out[i]) out[i] = d;
      }
    }
    return out;
  };
  const field = () => new Float32Array(N);
  // Everyone at home. Each one brings their own light, warmth, scent and music; where two people meet, the house blends them.
  const lin = (c) => c.map((v) => (v / 255) ** 2.2), VIOLET = [186, 156, 255], ROSE = [255, 150, 176];
  const one = (name, room, tint, own) => ({ name, x: room[0], y: room[1], to: null, tint, far: field(), way: field(), near: field(), warm: field(), stale: true, wait: 2 + Math.random() * 6, pace: 13, loud: 0, light: 80, glow: [255, 240, 214], temp: 20, scent: null, sound: 0, ...own });
  const me = one('You', ROOMS.Study, null, { pace: 34 });
  const folk = [me,
    one('Inés', [28, 26], ['rgba(74,38,160,1)', 'rgba(138,91,224,1)', 'rgba(220,204,255,1)'], { light: 62, glow: [214, 178, 255], temp: 22.5, scent: VIOLET, sound: 0.55 }),
    one('Tomás', [119, 71], ['rgba(8,96,82,1)', 'rgba(23,170,142,1)', 'rgba(176,244,226,1)'], { light: 70, glow: [196, 232, 255], temp: 18.5, scent: [104, 214, 142], sound: 0 }),
    one('Clara', [43, 80], ['rgba(176,46,88,1)', 'rgba(240,108,148,1)', 'rgba(255,214,226,1)'], { light: 58, glow: [255, 176, 112], temp: 21.5, scent: ROSE, sound: 0.4 })];
  // Places people like to stand: island, table, sofa, desk, bed, basin, bench
  const PLACES = [[17, 27], [30, 26.5], [46, 36], [32, 44], [12, 57], [34, 64], [20, 72], [42, 80], [60, 45], [60, 62], [74, 17], [66, 27], [80, 36], [99, 23], [122, 12], [124, 38], [122, 51], [118, 63], [130, 66], [118, 82], [84, 78], [98, 76], [107, 50], [73, 60], [94, 45], [72, 45]];
  const LR = field(), LG = field(), LB = field(), L = field(), T = field(), S = field(), SR = field(), SG = field(), SB = field(), M = field(), spare = field();
  const want = { follow: true, known: true, layer: 'Everything', hour: 12, sky: [120, 170, 214] };
  const BASE = 17.5; let started = false, song = 0, drift = 0;
  const soft = (f, x, y) => { x = Math.max(0, Math.min(W - 1.01, x - 0.5)); y = Math.max(0, Math.min(H - 1.01, y - 0.5)); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * W + i; return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + W] * (1 - u) + f[k + W + 1] * u) * v; };
  const roomAt = (x, y) => names[Math.max(0, which[Math.round(y) * W + Math.round(x)])];
  const send = (p, x, y) => { p.to = [Math.max(8, Math.min(152, x)), Math.max(8, Math.min(92, y))]; reach(p.way, p.to[0], p.to[1], hard); };
  const go = (x, y) => send(me, x, y);
  const walk = (p, dt) => {
    let left = dt * p.pace;
    while (p.to && left > 0) {
      const d = Math.hypot(p.to[0] - p.x, p.to[1] - p.y); if (d < 0.7) { p.to = null; break; }
      let best = soft(p.way, p.x, p.y) - 0.05, bx = 0, by = 0; for (let k = 0; k < 20; k++) { const a = k * FULL / 20, vx = Math.cos(a), vy = Math.sin(a), v = soft(p.way, p.x + vx * 1.6, p.y + vy * 1.6); if (v < best) { best = v; bx = vx; by = vy; } }
      if (!bx && !by) { p.to = null; break; }
      const s = Math.min(0.6, left, d); p.x += bx * s; p.y += by * s; left -= s; p.stale = true;
    }
  };
  // The others live their own day: they stay a while, then go somewhere else
  const wander = (dt) => { for (const p of folk) if (p !== me && !p.to && (p.wait -= dt) < 0) { p.wait = 6 + Math.random() * 14; const free = PLACES.filter(([x, y]) => folk.every((o) => Math.hypot((o.to || [o.x, o.y])[0] - x, (o.to || [o.x, o.y])[1] - y) > 9)), near = free.filter(([x, y]) => Math.hypot(p.x - x, p.y - y) < 62), list = near.length && Math.random() < 0.75 ? near : free; if (list.length) send(p, ...list[(Math.random() * list.length) | 0]); } };
  const LUM = [0.2126, 0.7152, 0.0722];
  const settle = (dt, calm) => {
    const here = folk.filter((p) => p !== me || want.known), all = !want.follow || !want.known, rate = (s) => (calm || !started ? 1 : 1 - Math.exp(-dt / s)), kl = rate(0.28), km = rate(0.4), kt = rate(3.6), ks = rate(4);
    for (const p of folk) { p.loud += (p.sound - p.loud) * km; if (p.stale) { reach(p.far, p.x, p.y, cost); for (let i = 0; i < N; i++) { p.near[i] = Math.exp(-((p.far[i] / 30) ** 1.5)); p.warm[i] = Math.exp(-((p.far[i] / 36) ** 1.6)); } p.stale = false; } }
    const mine = lin(me.glow).map((v) => v * me.light / 100 * 0.8), set2 = here.map((p) => ({ p, g: lin(p.glow).map((v) => v * p.light / 100), t: p.temp - BASE, c: p.scent ? p.scent : null }));
    for (let i = 0; i < N; i++) {
      let r = 0, g = 0, b = 0, w = 0, t = 0, tw = 0, s = 0, sr = 0, sg = 0, sb = 0, m = 0;
      if (all) { r = mine[0]; g = mine[1]; b = mine[2]; t = me.temp - BASE; tw = 1; if (me.scent) { s = 0.8; sr = me.scent[0] * s; sg = me.scent[1] * s; sb = me.scent[2] * s; } m = me.loud * 0.8; w = 1; }
      else for (const q of set2) { const a = q.p.near[i], h = q.p.warm[i]; w += a; r += a * q.g[0]; g += a * q.g[1]; b += a * q.g[2]; tw += h; t += h * q.t; if (q.c) { s += a; sr += a * q.c[0]; sg += a * q.c[1]; sb += a * q.c[2]; } const l = a * q.p.loud; if (l > m) m = l; }
      const k = w > 1 ? 1 / w ** 0.7 : 1, kk = tw > 1 ? 1 / tw : 1;
      LR[i] += (r * k - LR[i]) * kl; LG[i] += (g * k - LG[i]) * kl; LB[i] += (b * k - LB[i]) * kl; L[i] = Math.sqrt(LR[i] * LUM[0] + LG[i] * LUM[1] + LB[i] * LUM[2]); M[i] += (m - M[i]) * km; T[i] += (BASE + t * kk - T[i]) * kt; S[i] += (s - S[i]) * ks; SR[i] += (sr - SR[i]) * ks; SG[i] += (sg - SG[i]) * ks; SB[i] += (sb - SB[i]) * ks;
    }
    if (!calm && started) for (const f of [S, SR, SG, SB]) { spare.set(f); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; f[i] += ((spare[i - 1] + spare[i + 1] + spare[i - W] + spare[i + W]) / 4 - spare[i]) * 0.35; } }
    started = true;
  };
  // ---------- drawing
  const HEAT = [[15, 34, 48, 128], [17.5, 52, 78, 176], [19, 116, 92, 186], [20.5, 208, 96, 138], [22, 242, 118, 92], [26, 255, 184, 74]];
  const heat = (t) => { let i = 1; while (i < HEAT.length - 1 && HEAT[i][0] < t) i++; const a = HEAT[i - 1], b = HEAT[i], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * k); };
  const HEATS = Array.from({ length: 1101 }, (_, i) => heat(15 + i * 0.01)); const heatAt = (t) => HEATS[Math.max(0, Math.min(1100, Math.round((t - 15) * 100)))];
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const floor = sheet(W, H), floorPen = floor.getContext('2d'), floorPix = floorPen.createImageData(W, H), RW = 400, RH = 250, waves = sheet(RW, RH), wavePen = waves.getContext('2d'), wavePix = wavePen.createImageData(RW, RH);
  const out = (v) => 255 * Math.min(1, v) ** 0.4545;
  const paintFloor = () => {
    const p = floorPix.data, lay = want.layer;
    for (let i = 0; i < N; i++) {
      let r = 21, q = 29, u = 46; const j = i * 4;
      if (lay === 'Warmth') { const h = heatAt(T[i]); r = h[0] * 0.94; q = h[1] * 0.94; u = h[2] * 0.94; }
      else if (lay === 'Scent') { const s = S[i], a = Math.min(1, s * 0.95) * 0.8; if (s > 0.004) { r += (SR[i] / s - r) * a; q += (SG[i] / s - q) * a; u += (SB[i] / s - u) * a; } }
      else if (lay === 'Music') { const a = M[i] * 0.26; r += a * 120; q += a * 140; u += a * 200; }
      else { r = Math.max(r, out(LR[i] * 1.3)); q = Math.max(q, out(LG[i] * 1.3)); u = Math.max(u, out(LB[i] * 1.3)); }
      p[j] = r; p[j + 1] = q; p[j + 2] = u; p[j + 3] = 255;
    }
    floorPen.putImageData(floorPix, 0, 0);
  };
  // Music: rings that travel outward by the same paths the sound takes
  const paintWaves = (strong) => {
    const p = wavePix.data, kx = W / RW, ky = H / RH, who = folk.filter((q) => q.loud > 0.02 && (q !== me || want.known)); let o = 0;
    for (let y = 0; y < RH; y++) { const fy = Math.min(H - 1.01, Math.max(0, (y + 0.5) * ky - 0.5)), j = fy | 0, v = fy - j; for (let x = 0; x < RW; x++, o += 4) {
      const fx = Math.min(W - 1.01, Math.max(0, (x + 0.5) * kx - 0.5)), i = fx | 0, u = fx - i, n = j * W + i; let sum = 0; p[o + 3] = 0; if (M[n] < 0.02 || cost[n] > 1 || cost[n + 1] > 1 || cost[n + W] > 1 || cost[n + W + 1] > 1) continue;
      for (let k = 0; k < who.length; k++) { const q = who[k], a = q.near[n] * q.loud; if (a < 0.03) continue; const f0 = q.far, d = (f0[n] * (1 - u) + f0[n + 1] * u) * (1 - v) + (f0[n + W] * (1 - u) + f0[n + W + 1] * u) * v, f = d / 6.5 - song - k * 0.37, c = f - Math.floor(f), line = Math.max(0, 1 - Math.abs(c - 0.5) * 5.2); sum += line * line * a * Math.min(1, d / 7); }
      p[o] = p[o + 1] = p[o + 2] = 255; p[o + 3] = Math.min(255, sum * strong);
    } }
    wavePen.putImageData(wavePix, 0, 0);
  };
  const motes = Array.from({ length: 220 }, (_, i) => ({ c: [255, 255, 255], x: 0, y: 0, age: 1, life: 1, size: 0.7 + (i % 7) * 0.22 })); 
  // Floors, furniture and fittings, drawn the way an architect would
  const boards = (() => { const p = new Path2D(); for (const [x, y, w, h] of [[7, 55, 46, 38], [55, 7, 30, 24], [113, 7, 40, 38], [113, 59, 32, 34]]) for (let i = y + 3, n = 0; i < y + h; i += 3, n++) { p.moveTo(x, i); p.lineTo(x + w, i); for (let j = x + (n % 2 ? 7 : 15); j < x + w; j += 16) { p.moveTo(j, i); p.lineTo(j, Math.min(y + h, i + 3)); } } return p; })();
  const tiles = (() => { const p = new Path2D(); for (const [x, y, w, h, k] of [[7, 17, 46, 36, 4], [87, 13, 24, 18, 2.5], [66, 40, 36, 28, 6]]) { for (let i = x + k; i < x + w; i += k) { p.moveTo(i, y); p.lineTo(i, y + h); } for (let i = y + k; i < y + h; i += k) { p.moveTo(x, i); p.lineTo(x + w, i); } } return p; })();
  const things = (() => {
    const solid = new Path2D(), fine = new Path2D(), box = (p, x, y, w, h, r = 0.8) => p.roundRect(x, y, w, h, r), dot = (p, x, y, r, q = r) => { p.moveTo(x + r, y); p.ellipse(x, y, r, q, 0, 0, FULL); }, line = (x1, y1, x2, y2) => { fine.moveTo(x1, y1); fine.lineTo(x2, y2); };
    // kitchen: worktop, fridge, sink, hob, island and stools
    box(solid, 14.500, 17.500, 31, 5.4, 0.3); box(solid, 7.500, 17.500, 6.6, 6.2, 0.4); box(solid, 7.500, 24.100, 5.4, 21, 0.3); line(7.500, 21.500, 14.100, 21.500); box(fine, 24, 18.500, 7.500, 3.4, 0.8); line(27.700, 18.500, 27.700, 21.900); for (const [x, y] of [[8.900, 32], [11.300, 32], [8.900, 35], [11.300, 35]]) dot(fine, x, y, 1); box(fine, 7.700, 30.300, 5, 6.400, 0.4);
    box(solid, 21, 30, 22, 7, 0.6); for (const x of [25, 32, 39]) dot(solid, x, 40, 1.7);
    // living room: dining table, sofa, low table, rug, screen, plant
    box(solid, 15, 60, 16, 7.500, 1.2); for (const x of [17, 21.500, 26]) { box(solid, x, 57.200, 3, 2.3, 0.7); box(solid, x, 68, 3, 2.3, 0.7); }
    box(fine, 14.500, 74.500, 25, 15.500, 0.6); box(solid, 8.500, 75.500, 7, 16, 1.2); box(solid, 15.500, 85.500, 19, 6.5, 1.2); line(8.500, 83, 15.500, 83); line(25, 85.500, 25, 92); box(solid, 21.500, 77.500, 10, 4.6, 0.8); box(solid, 50.600, 77.500, 2, 9.500, 0.3); dot(fine, 49.500, 90.500, 2); dot(fine, 49.500, 90.500, 0.9);
    // study: desk, chair, shelves, armchair
    box(solid, 62, 8, 17, 5.600, 0.5); dot(solid, 70.500, 16.200, 1.9); box(solid, 55.600, 9.500, 2.8, 20, 0.2); for (let y = 13; y < 29; y += 4) line(55.600, y, 58.400, y); box(solid, 78, 23.500, 6, 6, 1.6); box(fine, 79.300, 24.200, 4.4, 4, 1);
    // bathroom: bath, basin, toilet
    box(solid, 87.600, 14, 6.800, 15.800, 0.8); box(fine, 88.500, 15, 5, 13.800, 2.300); dot(fine, 91, 17, 0.4); box(solid, 97, 13.700, 6.5, 3.900, 0.4); dot(fine, 100.300, 15.600, 2, 1.2); box(solid, 106, 13.700, 4.400, 1.800, 0.3); dot(solid, 108.200, 17.700, 1.7, 2.200);
    // main bedroom: bed, bedside tables, rug; wardrobe with its rail
    box(fine, 129, 13, 14, 22, 0.6); box(solid, 134, 15, 18.500, 18, 0.8); line(145, 15, 145, 33); box(fine, 146.500, 16.300, 4.700, 7, 1); box(fine, 146.500, 24.700, 4.700, 7, 1); box(solid, 148.300, 10.300, 4.200, 3.800, 0.4); box(solid, 148.300, 34, 4.200, 3.800, 0.4); dot(fine, 150.400, 12.200, 1); dot(fine, 150.400, 35.900, 1);
    box(solid, 129, 51.500, 23.500, 5, 0.2); line(129, 54, 152.500, 54); for (let x = 130.500; x < 152; x += 1.700) line(x, 52.300, x + 0.500, 55.700);
    // guest room: bed, desk, chair
    box(solid, 122, 74.500, 14, 18, 0.8); line(122, 82, 136, 82); box(fine, 123.300, 87, 5.200, 4.300, 1); box(fine, 129.600, 87, 5.200, 4.300, 1); box(solid, 137.200, 88.800, 3.800, 3.700, 0.4); box(solid, 139.500, 60, 5, 13, 0.4); dot(solid, 137, 66.500, 1.8);
    // hall: bench, mat and coat stand
    box(solid, 57, 82.500, 12, 3.600, 0.5); box(fine, 76.500, 81, 10, 5.500, 0.4); dot(fine, 108, 84.500, 1.6);
    return { solid, fine };
  })();
  const furnish = (c) => {
    c.lineWidth = 0.22; c.strokeStyle = 'rgba(232,240,250,0.10)'; c.stroke(boards); c.stroke(tiles);
    c.fillStyle = 'rgba(232,240,250,0.07)'; c.fill(things.solid); c.lineWidth = 0.42; c.strokeStyle = 'rgba(232,240,250,0.58)'; c.stroke(things.solid); c.lineWidth = 0.28; c.strokeStyle = 'rgba(232,240,250,0.42)'; c.stroke(things.fine);
  };
  const leafy = (c, x, y, r, tone) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * FULL, q = r * (1 + 0.09 * Math.sin(a * 9 + x)); c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } c.fillStyle = tone; c.fill(); };
  const tree = (c) => { leafy(c, 85, 52, 9, '#24613f'); leafy(c, 84, 51, 6.500, '#2f7a50'); leafy(c, 83, 50, 3.6, '#418f61'); c.fillStyle = '#ffd84a'; for (const [x, y] of [[80, 47.500], [87, 46.500], [90, 52], [84.500, 53], [79.500, 54.500], [87, 57.500]]) { c.beginPath(); c.arc(x, y, 0.95, 0, FULL); c.fill(); } };
  // What surrounds the house: shrubs in the corners, the path to the front door
  const garden = (c) => { for (const [x, y, r] of [[12, 9.500, 3.4], [19, 8.500, 4.4], [27, 9.800, 3.2], [34, 8.800, 4], [42, 9.600, 3.4], [48.500, 8.600, 3], [150.500, 64, 3.2], [151, 71.500, 3.8], [150.500, 79.500, 3.2], [151, 87.500, 3.8], [59.500, 92.500, 2.6], [66, 92.700, 2.2], [100, 92.700, 2.2], [106.500, 92.500, 2.6]]) { leafy(c, x, y, r, '#cfe0cf'); leafy(c, x - r * 0.15, y - r * 0.15, r * 0.55, '#b5cfb7'); } c.fillStyle = '#e4e8ec'; for (const y of [90.200, 92.800, 95.400]) { c.beginPath(); c.roundRect(76.500, y, 10, 1.9, 0.4); c.fill(); } };
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  let clock = 0, painted = '';
  const step = (dt, calm) => {
    clock += dt; if (!calm) wander(dt); for (const p of folk) { if (calm && p.to) { let guard = 0; while (p.to && guard++ < 900) walk(p, 0.05); } else walk(p, dt); } settle(dt, calm);
    if (!calm) { song += dt * 0.85; drift += dt; }
    const airy = folk.filter((p) => p.scent && (p !== me || want.known));
    for (const m of motes) { m.age += dt / m.life; if (m.age >= 1) { m.age = 0; m.life = 3 + Math.random() * 4; m.x = -9; const p = airy[(Math.random() * airy.length) | 0]; if (p) for (let t = 0; t < 14; t++) { const x = p.x + (Math.random() - 0.5) * 60, y = p.y + (Math.random() - 0.5) * 60, i = (y | 0) * W + (x | 0); if (x > 4 && y > 4 && x < 156 && y < 96 && inside[i] && p.near[i] * Math.min(1, S[i] * 1.4) > Math.random()) { m.x = x; m.y = y; m.c = p.scent; break; } } if (calm) m.age = Math.random(); } const u = m.x * 0.11, v = m.y * 0.13; m.x += dt * 2.6 * Math.sin(v + drift * 0.4 + Math.cos(u)); m.y += dt * 2.6 * Math.cos(u - drift * 0.33 + Math.sin(v)); }
    paintFloor(); const lay = want.layer; if (lay === 'Music' || lay === 'Everything') paintWaves(lay === 'Music' ? 330 : 190);
  };
  const ball = (c, p, tint, r) => { const g = c.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, 0, p.x, p.y, r); g.addColorStop(0, tint[2]); g.addColorStop(0.45, tint[1]); g.addColorStop(1, tint[0]); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, FULL); c.fill(); c.lineWidth = r * 0.16; c.strokeStyle = 'rgba(255,255,255,0.92)'; c.stroke(); };
  // The flat drawing, for browsers that can't show the model
  const draw = (el, tint) => {
    const c = el.getContext('2d'), k = Math.min(el.width / 154, el.height / 94), lay = want.layer, small = el.width < 900 && el.dataset.small;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height); c.translate(el.width / 2, el.height / 2); c.scale(k, k); c.translate(-80, -50);
    if (!small) garden(c);
    c.save(); c.clip(outline); c.imageSmoothingQuality = 'high'; c.drawImage(floor, 0, 0, W, H);
    if (lay === 'Music' || lay === 'Everything') c.drawImage(waves, 0, 0, W, H);
    { const day = lay === 'Everything' || lay === 'Light'; c.fillStyle = day ? css(want.sky, 0.46) : 'rgba(255,255,255,0.05)'; c.fillRect(...YARD); }
    if (!small) furnish(c); tree(c);
    c.restore(); c.lineCap = 'butt'; c.lineJoin = 'miter';
    const out = small ? 3 : 2.2, thin = small ? 2 : 1.3, bricks = (tone) => { c.strokeStyle = tone; c.lineWidth = out; c.stroke(outline); c.lineWidth = thin; c.stroke(inner); };
    c.lineWidth = small ? 1.2 : 0.7; c.strokeStyle = 'rgba(206,232,250,0.95)'; c.stroke(glass); if (!small) { c.lineWidth = 0.5; c.beginPath(); c.moveTo(65.300, 49); c.lineTo(65.300, 55.500); c.moveTo(66.700, 54.500); c.lineTo(66.700, 61); c.moveTo(78, 67.300); c.lineTo(85.500, 67.300); c.moveTo(84.500, 68.700); c.lineTo(92, 68.700); c.stroke(); }
    bricks('#cbd5e0');
    // windows: the wall opens, with two panes of glass
    for (const [x1, y1, x2, y2] of WINDOWS) { const flat = y1 === y2, w = out; c.fillStyle = small ? '#9cc4e6' : '#eaf4fc'; c.fillRect(flat ? x1 : x1 - w / 2, flat ? y1 - w / 2 : y1, flat ? x2 - x1 : w, flat ? w : y2 - y1); if (small) continue; c.strokeStyle = '#7fa9cc'; c.lineWidth = 0.26; c.beginPath(); for (const o of [-w / 2, -w * 0.14, w * 0.14, w / 2]) { c.moveTo(flat ? x1 : x1 + o, flat ? y1 + o : y1); c.lineTo(flat ? x2 : x1 + o, flat ? y1 + o : y2); } c.stroke(); }
    if (!small) for (const [i, [x, y, w, from, to]] of DOORS.entries()) { const a = i === 1 ? to : i === 2 ? from : i === 3 ? to : from; if (i === 5) { c.fillStyle = '#f4ead9'; c.fillRect(x, y - out / 2, w, out); } c.lineWidth = 0.75; c.strokeStyle = '#e8eef5'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * Math.cos(rad(a)), y + w * Math.sin(rad(a))); c.stroke(); c.lineWidth = 0.25; c.strokeStyle = 'rgba(232,240,250,0.6)'; c.beginPath(); c.arc(x, y, w, rad(from), rad(to)); c.stroke(); }
    for (const p of folk) if (p !== me || want.known) ball(c, p, p.tint || tint, (small ? 4.2 : 3) * (p === me ? 1.1 : 0.92));
  };
  // From a pointer on the picture to a spot in the house
  const spot = (el, e) => { const b = el.getBoundingClientRect(), k = Math.min(b.width / 154, b.height / 94); return [(e.clientX - b.left - b.width / 2) / k + 80, (e.clientY - b.top - b.height / 2) / k + 50]; };
  return {
    folk, me, raw: { folk, cost, LR, LG, LB, HOUSE, INNER, WINDOWS, DOORS, GLASS, YARD, W, H, L, S, M, T, me, want, motes, floor, waves, heatAt, BASE, soft },
    ROOMS, step, draw, spot, go, visit(room) { go(...ROOMS[room]); }, set(next) { Object.assign(want, next); }, mine(next) { Object.assign(me, next); },
    read() { const at = (f, room) => soft(f, ...ROOMS[room]); return { room: roomAt(me.x, me.y), temp: soft(T, me.x, me.y), others: folk.slice(1).map((p) => [p.name, roomAt(p.x, p.y)]), rooms: Object.keys(ROOMS).map((name) => ({ name, light: Math.min(1, at(L, name) * 1.08) * 100, temp: at(T, name), scent: Math.min(1, at(S, name)) * 100, sound: Math.min(1, at(M, name)) * 100 })) }; },
    sees: (x, y) => [((x - 80) / 154 + 0.5) * 100, ((y - 50) / 94 + 0.5) * 100]
  };
})();
