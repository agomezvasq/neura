// The same house as house.js, standing up. It reads the same fields of light, warmth, scent and music,
// so what you see here is always what the floor plan shows.
window.House3D = (() => {
  const { HOUSE, INNER, WINDOWS, DOORS, GLASS, YARD, W, H, LR, LG, LB, S, T, folk, me, want, motes, floor, waves, soft } = House.raw;
  const unit3 = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const TALL = 13, SILL = 6, PI = Math.PI, hex = (c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);
  const OAK = hex('#c2925f'), WHITE = hex('#eceef0'), LINEN = hex('#efe9de'), SAGE = hex('#7d9c8c'), CLAY = hex('#c9714d'), NAVY = hex('#3c5273'), DARK = hex('#2b3038'), STONE = hex('#b9bec2'), PLASTER = hex('#e9e6e0'), LEAF = hex('#3f7d4f'), LEMON = hex('#ffd23c'), WALNUT = hex('#7d573a'), GREY = hex('#9aa4ad'), WATER = hex('#a9d3e2'), GOLD = hex('#d9a441');
  // ---------- building the model. A corner is place, direction, colour and what it is made of
  let solid = []; const clear = [], heights = [];
  const corner = (out, p, n, c, k) => out.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], k), tri = (out, a, b, c, na, nb, nc, col, k) => { corner(out, a, na, col, k); corner(out, b, nb, col, k); corner(out, c, nc, col, k); };
  const quad = (out, a, b, c, d, n, col, k) => { tri(out, a, b, c, n, n, n, col, k); tri(out, a, c, d, n, n, n, col, k); };
  const block = (out, x, z, w, d, y0, y1, col, k = 0, top = k, capCol = col) => {
    const X = x + w, Z = z + d; quad(out, [x, y1, z], [x, y1, Z], [X, y1, Z], [X, y1, z], [0, 1, 0], capCol, top);
    quad(out, [x, y0, Z], [X, y0, Z], [X, y1, Z], [x, y1, Z], [0, 0, 1], col, k); quad(out, [X, y0, z], [x, y0, z], [x, y1, z], [X, y1, z], [0, 0, -1], col, k);
    quad(out, [X, y0, Z], [X, y0, z], [X, y1, z], [X, y1, Z], [1, 0, 0], col, k); quad(out, [x, y0, z], [x, y0, Z], [x, y1, Z], [x, y1, z], [-1, 0, 0], col, k);
  };
  // Soft-edged furniture: rounded corners and a small bevel around the top
  const cast = (x, z, w, d, h) => heights.push([x, z, w, d, h]);
  const cushion = (x, z, w, d, y0, y1, col, r = 0.6, bevel = 0.35, k = 0, shade = true) => {
    r = Math.min(r, w / 2, d / 2); bevel = Math.min(bevel, y1 - y0, w / 2.2, d / 2.2); const ring = [], steps = r > 2 ? 7 : 4;
    for (const [cx, cz, a0] of [[x + w - r, z + d - r, 0], [x + r, z + d - r, PI / 2], [x + r, z + r, PI], [x + w - r, z + r, PI * 1.5]]) for (let i = 0; i <= steps; i++) { const a = a0 + (i / steps) * PI / 2; ring.push([cx + r * Math.cos(a), cz + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    const mx = x + w / 2, mz = z + d / 2, B = bevel, q = 0.7071;
    ring.forEach((p, i) => {
      const o = ring[(i + 1) % ring.length], np = [p[2], 0, p[3]], no = [o[2], 0, o[3]], in1 = [p[0] - p[2] * B, y1, p[1] - p[3] * B], in2 = [o[0] - o[2] * B, y1, o[1] - o[3] * B], a = [p[0], y0, p[1]], b = [o[0], y0, o[1]], c = [o[0], y1 - B, o[1]], e = [p[0], y1 - B, p[1]], sp = [p[2] * q, q, p[3] * q], so = [o[2] * q, q, o[3] * q];
      tri(solid, a, c, b, np, no, no, col, k); tri(solid, a, e, c, np, np, no, col, k); tri(solid, e, in2, c, np, [0, 1, 0], no, col, k); tri(solid, e, in1, in2, sp, [0, 1, 0], [0, 1, 0], col, k); tri(solid, in1, [mx, y1, mz], in2, [0, 1, 0], [0, 1, 0], [0, 1, 0], col, k);
    });
    if (shade) cast(x, z, w, d, y1);
  };
  const post = (x, z, r, y0, y1, col, k = 0, shade = false) => cushion(x - r, z - r, r * 2, r * 2, y0, y1, col, r, Math.min(0.2, r / 2), k, shade);
  const ball = (cx, cy, cz, r, col, k = 0, rough = 0, flat = 1) => { const at = (i, j) => { const a = (i / 14) * PI * 2, b = (j / 9) * PI, n = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], q = r * (1 + rough * Math.sin(n[0] * 7 + cx) * Math.sin(n[1] * 8 + cy) * Math.sin(n[2] * 7 + cz)); return [[cx + n[0] * q, cy + n[1] * q * flat, cz + n[2] * q], n]; }; for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) { const [a, na] = at(i, j), [b, nb] = at(i + 1, j), [c, nc] = at(i + 1, j + 1), [d, nd] = at(i, j + 1); tri(solid, a, b, c, na, nb, nc, col, k); tri(solid, a, c, d, na, nc, nd, col, k); } };
  const table = (x, z, w, d, h, col, leg = col) => { cushion(x, z, w, d, h - 0.6, h, col, 0.7, 0.2, 0, false); for (const [a, b] of [[0.7, 0.7], [w - 1.3, 0.7], [0.7, d - 1.3], [w - 1.3, d - 1.3]]) block(solid, x + a, z + b, 0.6, 0.6, 0, h - 0.6, leg); cast(x, z, w, d, h * 0.55); };
  const seat = (x, z, w, d, back, col) => { cushion(x, z, w, d, 3, 3.8, col, 0.6, 0.25, 0, false); for (const [a, b] of [[0.3, 0.3], [w - 0.7, 0.3], [0.3, d - 0.7], [w - 0.7, d - 0.7]]) block(solid, x + a, z + b, 0.4, 0.4, 0, 3, WALNUT); const t = 0.5; if (back === 'n') cushion(x, z, w, t, 3.5, 7.4, col, 0.2, 0.15); if (back === 's') cushion(x, z + d - t, w, t, 3.5, 7.4, col, 0.2, 0.15); if (back === 'e') cushion(x + w - t, z, t, d, 3.5, 7.4, col, 0.2, 0.15); };

  // ---------- walls, with their windows
  const wallBox = (x1, y1, x2, y2, t, lo, hi, grow = 0) => { const flat = y1 === y2, x = Math.min(x1, x2), y = Math.min(y1, y2); block(solid, flat ? x - grow : x - t / 2, flat ? y - t / 2 : y - grow, flat ? Math.abs(x2 - x1) + grow * 2 : t, flat ? t : Math.abs(y2 - y1) + grow * 2, lo, hi, PLASTER, 1, hi >= TALL ? 2 : 1); };
  const holes = [...WINDOWS.map((w) => [...w, SILL]), [77, 88, 86, 88, 0]];
  HOUSE.forEach(([x1, y1], i) => {
    const [x2, y2] = HOUSE[(i + 1) % HOUSE.length], flat = y1 === y2, lo = flat ? Math.min(x1, x2) : Math.min(y1, y2), hi = flat ? Math.max(x1, x2) : Math.max(y1, y2), line = flat ? y1 : x1;
    const own = holes.filter((h) => (h[1] === h[3]) === flat && (flat ? h[1] : h[0]) === line && (flat ? h[0] : h[1]) >= lo && (flat ? h[2] : h[3]) <= hi).map((h) => [flat ? h[0] : h[1], flat ? h[2] : h[3], h[4]]).sort((a, b) => a[0] - b[0]);
    const run = (a, b, h0, h1) => wallBox(flat ? a : line, flat ? line : a, flat ? b : line, flat ? line : b, 2.2, h0, h1); let from = lo - 1.1;
    for (const [a, b, sill] of own) {
      run(from, a, 0, TALL); from = b; if (!sill) continue; run(a, b, 0, sill);
      const bar = (p, w, y0, y1, t = 0.7) => block(solid, flat ? p : line - t / 2, flat ? line - t / 2 : p, flat ? w : t, flat ? t : w, y0, y1, WHITE, 0); const n = Math.max(1, Math.round((b - a) / 9)); for (let j = 0; j <= n; j++) bar(a + ((b - a - 0.5) * j) / n, 0.5, sill, TALL); bar(a, b - a, sill, sill + 0.5, 2.6); bar(a, b - a, TALL - 0.5, TALL);
      block(clear, flat ? a : line - 0.1, flat ? line - 0.1 : a, flat ? b - a : 0.2, flat ? 0.2 : b - a, sill, TALL - 0.5, WATER, 9);
    }
    run(from, hi + 1.1, 0, TALL);
  });
  for (const w of INNER) wallBox(...w, 1.3, 0, TALL);
  for (const [x1, y1, x2, y2] of GLASS) { const flat = y1 === y2, len = flat ? x2 - x1 : y2 - y1, n = Math.max(1, Math.round(len / 9)); block(clear, flat ? x1 : x1 - 0.1, flat ? y1 - 0.1 : y1, flat ? len : 0.2, flat ? 0.2 : len, 0.4, TALL - 0.4, WATER, 9); for (let j = 0; j <= n; j++) { const p = ((len - 0.5) * j) / n; block(solid, flat ? x1 + p : x1 - 0.3, flat ? y1 - 0.3 : y1 + p, flat ? 0.5 : 0.6, flat ? 0.6 : 0.5, 0, TALL, DARK); } for (const y of [0, TALL - 0.5]) block(solid, flat ? x1 : x1 - 0.3, flat ? y1 - 0.3 : y1, flat ? len : 0.6, flat ? 0.6 : len, y, y + 0.5, DARK); }
  DOORS.forEach(([x, y, w, from, to], i) => { const a = ((i === 1 || i === 3 ? to : from) * PI) / 180, dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a)), col = i === 5 ? CLAY : OAK; block(solid, dx ? Math.min(x, x + dx * w) : x - 0.3, dy ? Math.min(y, y + dy * w) : y - 0.3, dx ? w : 0.6, dy ? w : 0.6, 0.1, TALL - 0.4, col); post(dx ? x + dx * (w - 1) : x + 0.6, dy ? y + dy * (w - 1) : y + 0.6, 0.25, 6.6, 7.2, GOLD); });

  // ---------- floors: 3 is timber, 4 is tile, 5 is stone
  for (const [x, z, w, d, k, c] of [[6, 16, 48, 38, 4, hex('#d3d6d6')], [6, 54, 48, 40, 3, OAK], [54, 6, 32, 26, 3, OAK], [86, 12, 26, 20, 4, hex('#c3d0d4')], [112, 6, 42, 40, 3, OAK], [112, 46, 42, 12, 3, OAK], [112, 58, 34, 36, 3, OAK], [54, 32, 58, 8, 3, OAK], [54, 68, 58, 20, 3, OAK], [54, 40, 12, 28, 3, OAK], [102, 40, 10, 28, 3, OAK], [...YARD, 5, STONE]]) { quad(solid, [x, 0, z], [x, 0, z + d], [x + w, 0, z + d], [x + w, 0, z], [0, 1, 0], c, k); }
  HOUSE.forEach(([x1, y1], i) => { const [x2, y2] = HOUSE[(i + 1) % HOUSE.length], dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), o = 1.7, nx = dy * o, nz = -dx * o; quad(solid, [x1 + nx - dx * o, -1.2, y1 + nz - dy * o], [x2 + nx + dx * o, -1.2, y2 + nz + dy * o], [x2 + nx + dx * o, 0, y2 + nz + dy * o], [x1 + nx - dx * o, 0, y1 + nz - dy * o], [dy, 0, -dx], GREY, 6); quad(solid, [x1 - dx * o + nx, 0, y1 - dy * o + nz], [x2 + dx * o + nx, 0, y2 + dy * o + nz], [x2, 0, y2], [x1, 0, y1], [0, 1, 0], GREY, 6); });

  // ---------- kitchen
  cushion(14.5, 17.4, 31, 5.4, 0, 6.8, WHITE, 0.2, 0.1); cushion(14.3, 17.2, 31.4, 5.9, 6.8, 7.3, WALNUT, 0.2, 0.1, 0, false); cushion(7.4, 24, 5.4, 21, 0, 6.8, WHITE, 0.2, 0.1); cushion(7.2, 23.9, 5.9, 21.3, 6.8, 7.3, WALNUT, 0.2, 0.1, 0, false); cushion(7.3, 17.4, 6.7, 6.3, 0, 14.2, GREY, 0.5, 0.3); block(solid, 13.9, 18.4, 0.3, 0.4, 5, 11, WHITE);
  for (let x = 18; x < 45; x += 4) block(solid, x, 22.75, 0.12, 0.1, 0.8, 6.4, GREY); block(solid, 24, 18.6, 7.5, 3.2, 7.3, 7.36, GREY); post(27.7, 18.5, 0.22, 7.3, 9.8, GREY); block(solid, 27.5, 18.5, 0.44, 1.6, 9.5, 9.8, GREY); block(solid, 7.8, 30.3, 4.7, 6.4, 7.3, 7.4, DARK); for (const [x, y] of [[8.9, 32], [11.3, 32], [8.9, 35], [11.3, 35]]) post(x, y, 0.85, 7.4, 7.5, GREY); post(11.3, 32, 0.9, 7.5, 9, CLAY); post(37, 20, 0.6, 7.3, 9.2, SAGE); post(38.7, 19.6, 0.45, 7.3, 8.8, GOLD);
  cushion(21.4, 30.4, 21.2, 6.2, 0, 6.8, NAVY, 0.4, 0.1); cushion(21, 30, 22, 7, 6.8, 7.4, LINEN, 0.5, 0.15, 0, false); for (const x of [25, 32, 39]) { post(x, 40, 1.6, 4.8, 5.4, WALNUT, 0, true); post(x, 40, 0.3, 0, 4.8, DARK); post(x, 40, 1.1, 0, 0.3, DARK); } post(29, 33.4, 1.5, 7.4, 8, WHITE); for (const [x, z] of [[28.5, 33.1], [29.5, 33.3], [29, 33.9]]) ball(x, 8.3, z, 0.55, LEMON);
  // ---------- living room
  table(15, 60, 16, 7.5, 6, WALNUT); for (const x of [16.8, 21.3, 25.8]) { seat(x, 57.2, 3.2, 2.9, 'n', SAGE); seat(x, 67.4, 3.2, 2.9, 's', SAGE); } post(23, 63.7, 0.9, 6, 8.2, CLAY); ball(23, 9.6, 63.7, 1.5, LEAF, 8, 0.16);
  cushion(14.5, 74.5, 25, 15.5, 0, 0.14, hex('#d9c9ae'), 0.5, 0.05, 0, false); cushion(8.4, 75.3, 7.2, 16.6, 0.6, 3.3, LINEN, 1, 0.4); cushion(15, 85.4, 19.6, 6.6, 0.6, 3.3, LINEN, 1, 0.4); cushion(8.2, 75.3, 2, 16.8, 0.6, 6.6, LINEN, 0.9, 0.6); cushion(8.4, 90.3, 26.2, 2, 0.6, 6.6, LINEN, 0.9, 0.6); cushion(32.8, 85.4, 1.9, 6.9, 0.6, 5, LINEN, 0.8, 0.6); cushion(8.4, 75.1, 7, 1.7, 0.6, 5, LINEN, 0.8, 0.6);
  for (const z of [77.2, 82.6]) cushion(10.3, z, 5.2, 5.1, 3.3, 4.3, LINEN, 0.8, 0.5, 0, false); for (const x of [16, 24.4]) cushion(x, 85.3, 8, 4.9, 3.3, 4.3, LINEN, 0.8, 0.5, 0, false); cushion(10.3, 78.2, 1.4, 3.6, 4.2, 7, CLAY, 0.6, 0.6, 0, false); cushion(27.5, 88.7, 3.6, 1.4, 4.2, 7, SAGE, 0.6, 0.6, 0, false); table(21.5, 77.5, 10, 4.8, 3, OAK); cushion(24, 79, 2.4, 1.7, 3, 3.3, NAVY, 0.1, 0.05, 0, false);
  cushion(50, 77, 3, 11, 0.8, 3.6, WALNUT, 0.3, 0.15); block(solid, 52.5, 78, 0.4, 9, 5, 10.6, DARK); post(49.3, 91, 1.4, 0, 3, CLAY, 0, true); for (const [x, y, z, r] of [[49.3, 5.4, 91, 2], [48.6, 7.8, 90.4, 1.6], [50, 9.3, 91.3, 1.3]]) ball(x, y, z, r, LEAF, 8, 0.2); post(9.4, 72.6, 0.25, 0, 11, DARK); post(9.4, 72.6, 1.2, 0, 0.3, DARK); post(9.4, 72.6, 1.5, 10, 12.2, LINEN, 7);
  // ---------- study
  table(62, 8, 17, 5.7, 6, OAK, DARK); block(solid, 67.5, 8.8, 6.6, 0.3, 7, 10.6, DARK); block(solid, 70.5, 8.9, 0.6, 0.8, 6, 7.2, DARK); cushion(68.2, 11.6, 5, 1.5, 6, 6.2, WHITE, 0.2, 0.05, 0, false); post(63.8, 10, 0.2, 6, 8.6, DARK); post(63.8, 10, 0.9, 8.4, 9.6, GOLD, 7); cushion(68.7, 14.6, 3.6, 3.4, 3.2, 4, NAVY, 1, 0.3); cushion(68.8, 17.4, 3.4, 0.7, 4.6, 8, NAVY, 0.3, 0.2, 0, false); post(70.5, 16.3, 0.3, 0.4, 3.2, DARK); post(70.5, 16.3, 1.6, 0, 0.4, DARK);
  block(solid, 55.2, 9.5, 0.3, 20, 0, 12.4, WALNUT); for (const y of [0.2, 3.2, 6.2, 9.2, 12.1]) block(solid, 55.2, 9.5, 2.9, 20, y, y + 0.35, WALNUT); for (const z of [9.5, 15.9, 22.6, 29.2]) block(solid, 55.2, z, 2.9, 0.35, 0, 12.4, WALNUT); cast(55.2, 9.5, 2.9, 20, 12.4); { const tones = [CLAY, SAGE, NAVY, LINEN, GOLD, GREY, WHITE]; let n = 0; for (const y of [0.55, 3.55, 6.55, 9.55]) for (let z = 10.1; z < 28.6; n++) { const w = 0.35 + ((n * 7) % 5) * 0.11; if ((n * 13) % 9 > 1) block(solid, 55.6, z, 1.9, w, y, y + 1.6 + ((n * 5) % 4) * 0.22, tones[(n * 3) % 7]); z += w + 0.04; } }
  cushion(78, 23.4, 6, 6, 0.8, 3.4, CLAY, 1.6, 0.4); cushion(82.4, 23.4, 1.7, 6, 1, 7, CLAY, 0.8, 0.6); cushion(78, 23.2, 5.6, 1.5, 1, 4.8, CLAY, 0.7, 0.5, 0, false); cushion(78, 28.1, 5.6, 1.5, 1, 4.8, CLAY, 0.7, 0.5, 0, false); cushion(60.5, 18, 14, 9, 0, 0.14, hex('#8da0b4'), 0.4, 0.05, 0, false);
  // ---------- bathroom
  for (const [x, z, w, d] of [[87.4, 14, 7, 1], [87.4, 28.8, 7, 1], [87.4, 14, 1, 15.8], [93.4, 14, 1, 15.8]]) cushion(x, z, w, d, 0, 4.8, WHITE, 0.4, 0.3, 0, false); block(solid, 88, 14.6, 6, 14.6, 3.6, 3.8, WATER); cast(87.4, 14, 7, 15.8, 4.6); post(91, 14.6, 0.22, 4.8, 6.4, GREY); cushion(97, 13.5, 6.6, 4, 2.4, 6.4, OAK, 0.2, 0.1); cushion(98.4, 14.1, 3.8, 2.8, 6.4, 7.3, WHITE, 1.3, 0.3, 0, false); block(solid, 98, 13.15, 4.6, 0.15, 8.4, 12.6, WATER); cushion(106, 13.4, 4.4, 1.8, 0, 6.6, WHITE, 0.4, 0.3); cushion(106.4, 15, 3.6, 4.9, 0, 3.4, WHITE, 1.8, 0.4); cushion(95.6, 22, 5, 3, 0, 0.14, SAGE, 0.3, 0.05, 0, false);
  // ---------- main bedroom and wardrobe
  const bed = (x, z, w, d, head, throwCol) => { const flat = head === 'e'; cushion(x, z, w, d, 0.6, 2.6, WALNUT, 0.4, 0.2); cushion(x + 0.3, z + 0.3, w - 0.6, d - 0.6, 2.6, 4.4, WHITE, 0.8, 0.5, 0, false); if (flat) { cushion(x + 0.1, z + 0.1, w * 0.66, d - 0.2, 2.9, 4.9, LINEN, 0.8, 0.6); cushion(x + 0.05, z, w * 0.26, d, 2.8, 5.05, throwCol, 0.8, 0.5, 0, false); cushion(x + w - 0.7, z - 0.4, 0.9, d + 0.8, 0, 8.4, WALNUT, 0.3, 0.3); for (const q of [z + d * 0.08, z + d * 0.53]) cushion(x + w - 5.6, q, 4.4, d * 0.39, 4.3, 5.7, WHITE, 1, 0.7, 0, false); } else { cushion(x + 0.1, z + 0.1, w - 0.2, d * 0.66, 2.9, 4.9, LINEN, 0.8, 0.6); cushion(x, z + 0.05, w, d * 0.26, 2.8, 5.05, throwCol, 0.8, 0.5, 0, false); cushion(x - 0.4, z + d - 0.7, w + 0.8, 0.9, 0, 8.4, WALNUT, 0.3, 0.3); for (const q of [x + w * 0.08, x + w * 0.53]) cushion(q, z + d - 5.6, w * 0.39, 4.4, 4.3, 5.7, WHITE, 1, 0.7, 0, false); } };
  cushion(128, 12, 15, 24, 0, 0.14, hex('#cbb9a2'), 0.5, 0.05, 0, false); bed(134, 15, 18, 18, 'e', NAVY); for (const z of [10.2, 34.2]) { cushion(148.4, z, 4.2, 3.8, 0, 4, OAK, 0.3, 0.2); post(150.5, z + 1.9, 0.25, 4, 5.6, GOLD); post(150.5, z + 1.9, 1.1, 5.4, 7.2, LINEN, 7); } cushion(115, 8, 11, 3.6, 0, 6, OAK, 0.3, 0.2); post(118, 9.8, 0.8, 6, 7.6, CLAY); ball(118, 8.8, 9.8, 1.2, LEAF, 8, 0.2);
  block(solid, 129, 56, 23.5, 0.5, 0, 12.4, WALNUT); block(solid, 129, 51.6, 23.5, 4.6, 11.9, 12.4, WALNUT); block(solid, 129, 51.6, 23.5, 4.6, 0.3, 0.8, WALNUT); for (const x of [128.8, 140.4, 152.2]) block(solid, x, 51.6, 0.4, 4.6, 0, 12.4, WALNUT); cast(129, 51.6, 23.5, 4.6, 12.4); { const tones = [NAVY, LINEN, CLAY, SAGE, WHITE, GREY, GOLD]; let n = 0; for (let x = 129.7; x < 151.6; x += 0.86, n++) if (Math.abs(x - 140.4) > 0.8 && (n * 5) % 7) cushion(x, 52.2, 0.5, 3.2, 3.4 + ((n * 3) % 4), 11, tones[(n * 4) % 7], 0.2, 0.2, 0, false); }
  // ---------- guest room and hall
  cushion(119.5, 72, 18, 13, 0, 0.14, hex('#b9c3b4'), 0.5, 0.05, 0, false); bed(122, 74.5, 14, 17.8, 's', CLAY); cushion(137.3, 88.7, 3.8, 3.7, 0, 4, OAK, 0.3, 0.2); post(139.2, 90.5, 0.25, 4, 5.6, GOLD); post(139.2, 90.5, 1.1, 5.4, 7.2, LINEN, 7); table(139.6, 60, 5, 13, 6, OAK); seat(135.6, 64.9, 3.2, 3.2, '', SAGE); cushion(135.4, 64.9, 0.5, 3.2, 3.5, 7.4, SAGE, 0.2, 0.15); cushion(141.4, 62, 2, 2.6, 6, 6.3, NAVY, 0.1, 0.05, 0, false);
  cushion(57, 82.6, 12, 3.6, 2.8, 3.6, OAK, 0.4, 0.2); for (const x of [57.6, 67.7]) block(solid, x, 83, 0.7, 2.8, 0, 2.8, DARK); cushion(76.5, 80.8, 10, 5.4, 0, 0.14, GREY, 0.3, 0.05, 0, false); post(108.4, 84.8, 0.3, 0, 12, WALNUT); post(108.4, 84.8, 1.4, 0, 0.4, WALNUT); cushion(107.6, 83.6, 1.7, 2.2, 5, 11, NAVY, 0.8, 0.6, 0, false);
  // ---------- courtyard, shrubs and the path
  cushion(78.5, 46.5, 12, 11.5, 0, 1.3, GREY, 5.6, 0.3); cushion(79.1, 47.1, 10.8, 10.3, 1, 1.4, hex('#5d4a3a'), 5, 0.1, 0, false); post(84.5, 52.2, 0.75, 1.2, 10, WALNUT, 0, true); for (const [x, y, z, r] of [[84.5, 14, 52.2, 4.9], [81.6, 12, 53.6, 3.4], [87.3, 12.6, 51, 3.5], [84.2, 11.4, 49.4, 3], [85.4, 11.8, 55.2, 3], [83.6, 17, 51.6, 3.2]]) ball(x, y, z, r, LEAF, 8, 0.13); for (let i = 0; i < 17; i++) { const a = i * 2.4, b = 0.5 + ((i * 37) % 100) / 70, r = 5.3; ball(84.5 + r * Math.sin(b) * Math.cos(a), 13.4 + r * 0.95 * Math.cos(b), 52.2 + r * Math.sin(b) * Math.sin(a), 0.62, LEMON); } cushion(93.5, 60.5, 6.6, 3, 2.6, 3.4, OAK, 0.4, 0.2); for (const x of [94, 99]) block(solid, x, 60.9, 0.6, 2.2, 0, 2.6, DARK);
  for (const [x, z, r] of [[12, 9.5, 3.2], [19, 8.5, 4.2], [27, 9.8, 3], [34, 8.8, 3.8], [42, 9.6, 3.2], [48.5, 8.6, 2.8], [150.5, 64, 3], [151, 71.5, 3.6], [150.5, 79.5, 3], [151, 87.5, 3.6], [59.5, 92.6, 2.4], [66, 92.8, 2.1], [100, 92.8, 2.1], [106.5, 92.6, 2.4]]) ball(x, r * 0.6 - 1.2, z, r, hex('#7fae86'), 11, 0.12, 0.86); for (const z of [91, 94, 97]) cushion(76.5, z, 10, 2.2, -1.3, -0.9, WHITE, 0.3, 0.1, 11, false);
  const FLOOR = -1.25, plate = []; quad(plate, [-60, FLOOR, -60], [-60, FLOOR, 160], [220, FLOOR, 160], [220, FLOOR, -60], [0, 1, 0], WHITE, 12);
  const sphere = []; { const keep = solid.length; ball(0, 0, 0, 1, WHITE, 10); sphere.push(...solid.splice(keep)); }
  const model = new Float32Array(solid), panes = new Float32Array([...clear]), ground = new Float32Array(plate), orb = new Float32Array(sphere);

  // How tall things are at each spot, for shadows
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tall = sheet(640, 400); { const g = tall.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 640, 400); g.scale(4, 4); const grey = (h) => { const v = Math.round(h * 10); return `rgb(${v},${v},${v})`; }; for (const [x, z, w, d, h] of heights.slice().sort((a, b) => a[4] - b[4])) { g.fillStyle = grey(h); g.fillRect(x, z, w, d); } g.strokeStyle = grey(TALL + 2); g.lineCap = 'butt'; g.lineWidth = 2.2; g.beginPath(); HOUSE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.stroke(); g.lineWidth = 1.9; for (const [a, b, c, d] of INNER) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.lineWidth = 2.4; for (const [a, b, c, d, h] of holes) { g.strokeStyle = grey(h); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }
  const cloud = sheet(280, 220); { const g = cloud.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 280, 220); g.translate(60, 60); g.fillStyle = '#fff'; g.filter = 'blur(7px)'; g.beginPath(); HOUSE.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + 3, y + 4)); g.fill(); }

  // ---------- the outside: the whole house with its roof on, in a garden
  const PLOT = [-36, -32, 232, 168], EDGE = -1.3; solid = []; heights.length = 0;
  const noisy = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  { // the plot, with rounded corners, like a slab lifted out of the ground
    const [x, z, w, d] = PLOT, q = 16, ring = []; for (const [cx, cz, a0] of [[x + w - q, z + d - q, 0], [x + q, z + d - q, PI / 2], [x + q, z + q, PI], [x + w - q, z + q, PI * 1.5]]) for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * PI / 2; ring.push([cx + q * Math.cos(a), cz + q * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    ring.forEach((p, i) => { const o = ring[(i + 1) % ring.length], np = [p[2], 0, p[3]], no = [o[2], 0, o[3]], up = [0, 1, 0]; tri(solid, [p[0], EDGE, p[1]], [x + w / 2, EDGE, z + d / 2], [o[0], EDGE, o[1]], up, up, up, hex('#7fa860'), 13); tri(solid, [p[0], -7, p[1]], [p[0], EDGE, p[1]], [o[0], EDGE, o[1]], np, np, no, hex('#8a6a4c'), 17); tri(solid, [p[0], -7, p[1]], [o[0], EDGE, o[1]], [o[0], -7, o[1]], np, no, no, hex('#8a6a4c'), 17); });
  }
  const LOW = 21, UP = 26, shine = [];
  // Outside walls: timber for the bedrooms and study, plaster for the taller living wing
  HOUSE.forEach(([x1, y1], i) => {
    const [x2, y2] = HOUSE[(i + 1) % HOUSE.length], flat = y1 === y2, lo = flat ? Math.min(x1, x2) : Math.min(y1, y2), hi = flat ? Math.max(x1, x2) : Math.max(y1, y2), line = flat ? y1 : x1, west = Math.max(x1, x2) <= 54 && Math.min(y1, y2) >= 16, top = west ? UP : LOW, nx = Math.sign(y2 - y1), nz = -Math.sign(x2 - x1), col = west ? hex('#efece6') : hex('#b98a5c'), k = west ? 0 : 15;
    const part = (a, b, y0, y3, t = 2.2, c = col, kk = k, push = 0) => { if (b > a) block(solid, flat ? a : line - t / 2 + nx * push, flat ? line - t / 2 + nz * push : a, flat ? b - a : t, flat ? t : b - a, y0, y3, c, kk); };
    const own = holes.filter((h) => (h[1] === h[3]) === flat && (flat ? h[1] : h[0]) === line && (flat ? h[0] : h[1]) >= lo && (flat ? h[2] : h[3]) <= hi).map((h) => [flat ? h[0] : h[1], flat ? h[2] : h[3], h[4]]).sort((a, b) => a[0] - b[0]); let from = lo - 1.1;
    for (const [a, b, sill] of own) {
      const base = !sill ? 0 : b - a > 24 ? 1 : 6, head = west ? 20 : 17; part(from, a, EDGE, top); from = b; part(a, b, EDGE, base); part(a, b, head, top);
      if (!sill) { part(a + 0.4, b - 0.4, 0, head - 0.4, 0.7, CLAY, 0); block(solid, b - 2, line + 0.4, 0.4, 0.5, 5.5, 10.5, GOLD); part(a, b, head - 0.4, head, 1.6, DARK, 0); continue; }
      part(a, b, base, head, 0.5, DARK, 16, -0.3); const n = Math.max(1, Math.round((b - a) / 9)); for (let j = 0; j <= n; j++) part(a + ((b - a - 0.5) * j) / n, a + ((b - a - 0.5) * j) / n + 0.5, base, head, 1.3, DARK, 0); part(a, b, base, base + 0.5, 1.8, DARK, 0); part(a, b, head - 0.5, head, 1.3, DARK, 0);
      shine.push([flat ? (a + b) / 2 : line, flat ? line : (a + b) / 2, nx, nz, (b - a) / 2, base]);
    }
    part(from, hi + 1.1, EDGE, top);
  });
  // The high strip of windows where the living wing rises above the rest
  block(solid, 53, 16, 1.6, 78, LOW - 1, UP, hex('#efece6')); block(solid, 54.45, 22, 0.35, 60, LOW + 1.2, UP - 0.8, DARK, 16); for (let z = 22; z <= 82; z += 10) block(solid, 54.4, z - 0.2, 0.6, 0.4, LOW + 1.2, UP - 0.8, DARK);
  // Courtyard glass, seen from above
  for (const [x, z, w, d] of [[66, 40, 36, 0.5], [66, 67.5, 36, 0.5], [66, 40, 0.5, 28], [101.5, 40, 0.5, 28]]) block(solid, x, z, w, d, 0, LOW, DARK, 16); quad(solid, [66, 0, 40], [66, 0, 68], [102, 0, 68], [102, 0, 40], [0, 1, 0], STONE, 5);
  cushion(78.5, 46.5, 12, 11.5, 0, 1.3, GREY, 5.6, 0.3, 0, false); post(84.5, 52.2, 0.9, 1.2, 18, WALNUT); for (const [x, y, z, r] of [[84.5, 22, 52.2, 6], [80.6, 19.6, 54, 4.2], [88.2, 20.4, 50.6, 4.3], [84, 19, 48, 3.8], [85.8, 19.4, 56.2, 3.8]]) ball(x, y, z, r, LEAF, 8, 0.13); for (let i = 0; i < 20; i++) { const a = i * 2.4, b = 0.35 + ((i * 37) % 100) / 75, q = 6.5; ball(84.5 + q * Math.sin(b) * Math.cos(a), 21.4 + q * 0.95 * Math.cos(b), 52.2 + q * Math.sin(b) * Math.sin(a), 0.72, LEMON); }
  // Roofs: a planted middle inside a stone rim, with panels and rooflights
  const roof = (list, edges, y, out) => { for (const [x, z, w, d] of list) block(solid, x, z, w, d, y - 0.1, y + 0.9, hex('#7d9358'), 0, 18); for (const [x1, y1, x2, y2] of edges) { const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), nx = dy, nz = -dx, a = 1.8, X = Math.min(x1, x2), Z = Math.min(y1, y2), len = Math.abs(x2 - x1) + Math.abs(y2 - y1); dx ? block(solid, X - out, nz > 0 ? Z - a : Z - out, len + out * 2, out + a, y - 0.3, y + 1.4, WHITE) : block(solid, nx > 0 ? X - a : X - out, Z - out, out + a, len + out * 2, y - 0.3, y + 1.4, WHITE); } };
  roof([[6, 16, 48, 78]], [[6, 16, 54, 16], [54, 16, 54, 94], [54, 94, 6, 94], [6, 94, 6, 16]], UP, 2.6);
  roof([[54, 6, 32, 34], [86, 12, 26, 28], [112, 6, 42, 52], [112, 58, 34, 36], [54, 40, 12, 48], [102, 40, 10, 48], [66, 68, 36, 20]], [[55, 6, 86, 6], [86, 6, 86, 12], [86, 12, 112, 12], [112, 12, 112, 6], [112, 6, 154, 6], [154, 6, 154, 58], [154, 58, 146, 58], [146, 58, 146, 94], [146, 94, 112, 94], [112, 94, 112, 88], [112, 88, 55, 88], [66, 40, 66, 68], [66, 68, 102, 68], [102, 68, 102, 40], [102, 40, 66, 40]].filter(([a, b, c, d]) => !(a >= 66 && c <= 102 && b >= 40 && d >= 40 && b <= 68 && d <= 68)), LOW, 2.2);
  for (const [x, z, w, d] of [[66, 38.2, 36, 1.8], [66, 68, 36, 1.8], [64.2, 38.2, 1.8, 31.6], [102, 38.2, 1.8, 31.6]]) block(solid, x, z, w, d, LOW - 0.3, LOW + 1.4, WHITE);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = 12 + i * 7.6, z = 24 + j * 11, y = UP + 1.2; quad(solid, [x, y, z + 9], [x + 7, y, z + 9], [x + 7, y + 2.6, z], [x, y + 2.6, z], unit3([0, 9, 2.6]), hex('#27406b'), 19); quad(solid, [x, y - 0.4, z + 9], [x, y + 2.6, z], [x + 7, y + 2.6, z], [x + 7, y - 0.4, z + 9], [0, 0, -1], DARK, 0); block(solid, x, z, 0.4, 0.4, UP + 0.8, y + 2.5, DARK); block(solid, x + 6.6, z, 0.4, 0.4, UP + 0.8, y + 2.5, DARK); }
  for (const [x, z, w, d, y] of [[20, 62, 18, 9, UP], [90, 20, 9, 7, LOW], [124, 20, 12, 8, LOW], [122, 70, 10, 10, LOW]]) { block(solid, x - 0.7, z - 0.7, w + 1.4, d + 1.4, y + 0.8, y + 2, WHITE); block(solid, x, z, w, d, y + 1, y + 2.1, DARK, 16); }
  for (let i = 0; i < 46; i++) { const a = noisy(i), b = noisy(i + 90), east = i % 3; const [x, z, y] = east ? [114 + a * 36, 9 + b * 44, LOW] : [10 + a * 40, 48 + b * 42, UP]; if ((x > 121 && x < 139 && z > 17 && z < 31) || (x > 17 && x < 41 && z > 59 && z < 74)) continue; ball(x, y + 1, z, 0.7 + noisy(i + 40) * 0.8, [LEAF, SAGE, hex('#b8a14f'), hex('#a66a6a')][i % 4], 8, 0.15, 0.7); }
  cast(4, 14, 52, 82, UP + 1.4); for (const [x, z, w, d] of [[54, 4, 34, 36], [86, 10, 26, 30], [110, 4, 46, 56], [110, 58, 38, 38], [54, 40, 12, 50], [102, 40, 10, 50], [66, 68, 36, 22]]) cast(x, z, w, d, LOW + 1.4);
  // porch
  cushion(70, 88.8, 22, 9, LOW - 5, LOW - 4.2, WHITE, 0.4, 0.2); for (const x of [71, 90]) block(solid, x, 96, 0.8, 0.8, EDGE, LOW - 5, DARK); cushion(73, 89, 16, 7.5, EDGE, -0.5, STONE, 0.3, 0.15, 5, false);

  // ---------- plants
  const leafTree = (x, z, size, tone, seedy) => { post(x, z, 0.9 * size, EDGE, 13 * size, WALNUT, 0, false); const c = hex(tone); for (let i = 0; i < 9; i++) { const a = i * 2.4 + seedy, q = i ? 4.6 * size * (0.55 + noisy(i + seedy) * 0.6) : 0; ball(x + q * Math.cos(a), (16 + (i % 3) * 3.2 + (i ? 0 : 3)) * size, z + q * Math.sin(a), (4.6 + noisy(i * 3 + seedy) * 2) * size, c.map((v) => v * (0.82 + noisy(i + seedy * 7) * 0.36)), 8, 0.13); } heights.push([x, z, 8.2 * size, -1, 21 * size]); };
  const poplar = (x, z, h) => { post(x, z, 0.6, EDGE, 6, WALNUT, 0, false); for (let i = 0; i < 6; i++) ball(x, 5 + i * h * 0.15, z, 3.3 * Math.sin(0.55 + i * 0.42) + 0.4, hex('#3d6f49').map((v) => v * (0.85 + i * 0.05)), 8, 0.12, 1.5); heights.push([x, z, 3.2, -1, h * 0.95]); };
  leafTree(-18, 46, 1.35, '#4f8a4a', 3); leafTree(-20, 104, 1.05, '#6b9a46', 8); leafTree(36, 124, 0.95, '#e3a9b4', 12); leafTree(172, 34, 1.2, '#5a9150', 21); leafTree(182, 72, 0.85, '#e3a9b4', 5); leafTree(-20, -12, 0.95, '#6b9a46', 31); leafTree(118, 122, 1.1, '#4f8a4a', 17); leafTree(66, -18, 0.8, '#7ba552', 44); leafTree(178, -12, 1.05, '#5a9150', 9);
  for (let i = 0; i < 6; i++) poplar(92 + i * 11, -22, 26 + (i % 2) * 4);
  const bush = (x, z, r, tone) => { ball(x, EDGE + r * 0.55, z, r, hex(tone), 8, 0.14, 0.85); heights.push([x, z, r * 0.8, -1, r]); };
  for (const [x, z, r] of [[60, 91.5, 2.2], [65.5, 92, 1.9], [97, 91.8, 1.9], [103, 91.4, 2.3], [108.5, 91.6, 2], [149.5, 62, 2.4], [150, 68, 2.9], [149.6, 75, 2.4], [150, 82, 2.8], [149.6, 89, 2.4]]) bush(x, z, r, '#5f9358');
  for (let i = 0; i < 15; i++) { const x = -31 + noisy(i + 300) * 3, z = -6 + i * 8.6; if (Math.abs(z - 46) > 9 && Math.abs(z - 104) > 7) bush(x, z, 2.6 + noisy(i) * 1.4, i % 3 ? '#4f8453' : '#6f9d55'); }
  // lavender and flowers: many small heads
  const bloom = (x, z, tone, h, r = 0.55) => ball(x, EDGE + h, z, r, hex(tone), 8, 0.1, 1.5);
  for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, t = (i / 90) * 34, x = 81.5 + Math.sin(t * 0.09) * 7 + side * (7.5 + noisy(i) * 3), z = 98 + t; bloom(x, z, ['#8d78c9', '#7a66bd', '#a893dc'][i % 3], 1.2 + noisy(i + 7) * 0.8, 0.65); if (i % 3 === 0) ball(x, EDGE + 0.5, z, 1.1, hex('#7f9a78'), 8, 0.1, 0.7); }
  for (let i = 0; i < 44; i++) bloom(114 + noisy(i + 500) * 30, 97 + noisy(i + 600) * 4, ['#f2c14e', '#e8705a', '#f7f3ea', '#e59ab0'][i % 4], 0.9 + noisy(i) * 0.9);
  // kitchen garden behind the kitchen: raised beds in rows
  for (let b = 0; b < 4; b++) { const x = 4 + b * 13; cushion(x, -14, 10, 20, EDGE, 0.8, WALNUT, 0.3, 0.1); cushion(x + 0.6, -13.4, 8.8, 18.8, 0.4, 0.95, hex('#5b4433'), 0.2, 0.05, 0, false); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const px = x + 2 + j * 3, pz = -11.8 + i * 3.1; ball(px, 1.7, pz, 0.95, hex(['#6da24f', '#8cb857', '#4c8650', '#93ad5a'][b]), 8, 0.2, 0.9); if (b === 1 && i % 2) ball(px + 0.5, 2.1, pz + 0.5, 0.45, CLAY); if (b === 3 && j === 1) ball(px, 2.5, pz, 0.6, hex('#f2c14e')); } }
  // path, terrace, pond
  for (let i = 0; i < 11; i++) { const t = i * 3.5, x = 81.5 + Math.sin(t * 0.09) * 7; cushion(x - 5, 97.5 + t, 10, 2.8, EDGE, EDGE + 0.35, hex('#d8d6cf'), 0.6, 0.12, 0, false); }
  cushion(2, 96.5, 52, 20, EDGE, -0.6, hex('#b28758'), 0.3, 0.15, 3); table(10, 102, 13, 7, 5, WALNUT); for (const x of [11.5, 17.5]) { seat(x, 98.6, 3.4, 3.2, 'n', LINEN); seat(x, 109.4, 3.4, 3.2, 's', LINEN); } post(16.5, 105.5, 0.25, 0, 17, DARK); cushion(8, 97, 17, 17, 15.6, 16.6, CLAY, 8.4, 0.9); for (const z of [100, 107]) { cushion(33, z, 14, 5, 0.6, 1.8, LINEN, 1, 0.4); cushion(43.5, z, 3.6, 5, 1.6, 4.6, LINEN, 1, 0.8); } for (const [x, z] of [[4.5, 98.5], [51, 98.5], [51, 114]]) { post(x, z, 1.4, -0.6, 1.8, CLAY, 0, false); ball(x, 3.4, z, 2, LEAF, 8, 0.18); }
  cushion(148, 98, 36, 25, EDGE - 0.4, EDGE + 0.12, hex('#4c8fa6'), 12.4, 0.05, 14, false); for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2, w = 18.6, d = 13.1, e = 3.2, c = Math.cos(a), q = Math.sin(a), x = 166 + w * Math.sign(c) * Math.abs(c) ** (2 / e), z = 110.5 + d * Math.sign(q) * Math.abs(q) ** (2 / e); ball(x, EDGE + 0.2, z, 0.9 + noisy(i + 80) * 0.9, hex(['#b4b3ac', '#9c9b94', '#c6c4bb'][i % 3]), 0, 0.12, 0.6); } for (let i = 0; i < 9; i++) ball(156 + noisy(i + 20) * 22, EDGE + 0.25, 103 + noisy(i + 30) * 15, 1.1 + noisy(i) * 0.6, hex('#5f9a57'), 0, 0, 0.1); for (const [x, z] of [[158, 107], [171, 113]]) ball(x, EDGE + 0.7, z, 0.6, hex('#f3b9c9'), 0, 0.2, 0.8); for (let i = 0; i < 22; i++) { const x = 180 + noisy(i + 60) * 5, z = 100 + noisy(i + 70) * 14; block(solid, x, z, 0.22, 0.22, EDGE, 3 + noisy(i) * 4, hex('#7c9a50')); }
  cushion(-14, 62, 12, 3.4, 1.6, 2.4, OAK, 0.3, 0.2); cushion(-14, 65, 12, 0.6, 2.4, 6, OAK, 0.2, 0.2); for (const x of [-13, -3.4]) block(solid, x, 62.4, 0.6, 2.8, EDGE, 1.6, DARK);
  const LAMPS = [[71, 101], [94, 108], [74, 117], [92, 127], [56.5, 114], [146, 112]]; for (const [x, z] of LAMPS) { post(x, z, 0.3, EDGE, 3.4, DARK); post(x, z, 0.75, 3.2, 4.6, LINEN, 7); }
  const estate = new Float32Array(solid);
  const tall2 = sheet(1160, 840); { const g = tall2.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1160, 840); g.scale(5, 5); g.translate(-PLOT[0], -PLOT[1]); for (const [x, z, w, d, h] of heights.slice().sort((a, b) => a[4] - b[4])) { const v = Math.round(h * 7); g.fillStyle = `rgb(${v},${v},${v})`; if (d < 0) { g.beginPath(); for (let i = 0; i <= 30; i++) { const a = (i / 30) * PI * 2, q = w * (1 + 0.1 * Math.sin(a * 7 + x)); g[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), z + q * Math.sin(a)); } g.fill(); } else g.fillRect(x, z, w, d); } }
  const cloud2 = sheet(320, 256); { const g = cloud2.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 320, 256); g.fillStyle = '#fff'; g.filter = 'blur(9px)'; g.beginPath(); g.roundRect(44, 44, 232, 168, 16); g.fill(); }
  const plate2 = []; quad(plate2, [-80, -7.05, -76], [-80, -7.05, 180], [240, -7.05, 180], [240, -7.05, -76], [0, 1, 0], WHITE, 12); const ground2 = new Float32Array(plate2);

  // ---------- light and material
  const daylight = () => { const h = want.hour, up = Math.sin(((h - 6) / 12.4) * PI); return h < 5.4 || h > 19 ? 0 : Math.max(0, Math.min(1, (up + 0.16) / 0.5)); };
  const VS = `attribute vec3 p; attribute vec3 n; attribute vec3 c; attribute float k; uniform mat4 view; uniform vec4 put; varying vec3 P, N, C; varying float K; void main(){ P = p * put.w + put.xyz; N = n; C = c; K = k; gl_Position = view * vec4(P, 1.); }`;
  const FS = `precision highp float; varying vec3 P, N, C; varying float K; uniform sampler2D fields, tint, rings, high, under; uniform vec3 eye, amb, t0, t1, t2, who[4], shine[4]; uniform float layer, follow, sound;
  vec3 lamp(vec2 u){ vec3 c = texture2D(fields, u).rgb; return c*c; }
  vec3 heat(float t){ vec3 c = mix(vec3(.034,.076,.45), vec3(.17,.107,.49), clamp((t-17.5)/1.5, 0., 1.)); c = mix(c, vec3(.63,.117,.255), clamp((t-19.)/1.5, 0., 1.)); c = mix(c, vec3(.89,.182,.106), clamp((t-20.5)/1.5, 0., 1.)); return mix(c, vec3(1.,.48,.067), clamp((t-22.)/4., 0., 1.)); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  vec2 uv(vec2 p){ return p / vec2(160., 100.); }
  float shade(vec3 q, vec3 l){ float s = 0., j = hash(gl_FragCoord.xy); for (int i = 0; i < 34; i++) { float t = (float(i) + j) / 34.; vec3 a = mix(q, l, t); s = max(s, smoothstep(.0, 1.1, texture2D(high, uv(a.xz)).r * 25.5 - a.y)); } return 1. - s; }
  float nook(vec3 p, vec3 n){ float s = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .785 + .3; vec2 o = vec2(cos(a), sin(a)) * (i < 4 ? 1.3 : 2.9); s += clamp((texture2D(high, uv(p.xz + n.xz * 1.6 + o)).r * 25.5 - p.y - .3) / 5., 0., 1.); } return 1. - s / 8. * .62; }
  void main(){
    vec3 n = normalize(N), v = normalize(eye - P); if (dot(n, v) < 0. && K < 8.5) n = -n; vec3 col = C; float a = 1.;
    if (K > 11.5) { float s = texture2D(under, (P.xz + 60.) / vec2(280., 220.)).r; gl_FragColor = vec4(vec3(.09, .13, .2) * s * .5, s * .5); return; }
    if (K > 10.5) { float s = .62 + .38 * max(dot(n, normalize(vec3(-.4, .9, .35))), 0.); gl_FragColor = vec4(pow(C * s * 1.25 * clamp(amb.g*2.75, .10, 1.), vec3(.4545)), 1.); return; }
    if (K > 9.5) { float f = max(dot(n, v), 0.), h = max(dot(n, normalize(v + vec3(-.35, .7, 0.))), 0.); col = mix(t0, t1, smoothstep(.1, .8, f)); col = mix(col, t2, pow(h, 5.) * .95); gl_FragColor = vec4(col + pow(1. - f, 3.) * .35, 1.); return; }
    vec2 s = uv(P.xz + n.xz * 1.9); vec4 f = texture2D(fields, s); float wood = 0.;
    if (K > 2.5 && K < 3.5) { float row = floor(P.z / 1.5), end = fract((P.x + row * 5.7) / 13.); float r = hash(vec2(row, floor((P.x + row * 5.7) / 13.))); col *= .84 + r * .3; col *= .97 + .05 * sin(P.x * 1.3 + r * 40. + sin(P.z * 3.) * 1.5); float g = min(abs(fract(P.z / 1.5) - .5), .5); col *= 1. - .28 * smoothstep(.455, .5, g) - .28 * smoothstep(.495, .5, abs(end - .5)); }
    if (K > 3.5 && K < 4.5) { vec2 t = abs(fract(P.xz / 3.) - .5); col *= (.95 + .08 * hash(floor(P.xz / 3.))) * (1. - .2 * smoothstep(.47, .5, max(t.x, t.y))); }
    if (K > 4.5 && K < 5.5) { vec2 q = P.xz / vec2(6., 4.); q.x += .5 * mod(floor(q.y), 2.); vec2 t = abs(fract(q) - .5); col *= (.88 + .2 * hash(floor(q))) * (1. - .3 * smoothstep(.465, .5, max(t.x, t.y))); }
    float ao = nook(P, n), up = .72 + .28 * n.y + .08 * n.x; float lum = dot(pow(C, vec3(.4545)), vec3(.3, .6, .1));
    float ring = texture2D(rings, s).a * sound;
    if (layer < 1.5) {
      vec3 near = lamp(s), beams = vec3(0.); float warm = f.a*11. + 15.;
      if (follow > .5) for (int i = 0; i < 4; i++) { vec3 l = vec3(who[i].x, 11.6, who[i].z), d = l - P; float dist = length(d); if (dist > 46. || shine[i].g < .004) continue; float r = exp(-pow(dist/36., 1.5))*smoothstep(46., 28., dist), face = max(dot(n, d/dist)*.85 + .15, 0.); if (r*face > .015) beams += shine[i]*r*face*shade(P + n*.55, l); }
      vec3 light = amb*up*ao + (follow > .5 ? near*.62*ao*(.75 + .25*n.y) + beams*1.35 : near*1.45*ao*up);
      if (K > 6.5 && K < 7.5) light += near*3.; if (K > 7.5 && K < 8.5) { light += near*.12; col *= .9 + .5*hash(floor(P.xy*1.6) + floor(P.z*1.6))*.4; }
      col *= light; if (layer < .5 && K > .5 && K < 2.5) col = mix(col, heat(warm) * (.25 + light), smoothstep(17.9, 20.6, warm) * .5);
      if (K > 1.5 && K < 2.5) { vec3 cap = vec3(.60, .66, .74); if (layer < .5) cap = mix(cap, heat(warm)*1.1, smoothstep(17.9, 20.6, warm) * .7); col = max(col * .6, cap * .92); }
      col = 1. - exp(-col * 1.55); col = pow(col, vec3(.4545)); if (layer < .5) col = mix(col, vec3(1.), ring * (n.y > .5 ? .62 : .3));
      if (K > 8.5) { float fr = pow(1. - abs(dot(n, v)), 3.); a = .1 + .4 * fr; col = mix(vec3(.75, .87, .95), vec3(1.), fr) * (.55 + .5 * near.g + amb.b); }
    } else {
      col = texture2D(tint, s).rgb * (.45 + .75 * lum) * (up * .85 + .2) * (.35 + .65 * ao) * 1.18; if (K > 1.5 && K < 2.5) col = mix(col * 1.1, vec3(.8, .84, .9), .62); if (layer > 3.5) col += vec3(.82, .9, 1.) * ring * (n.y > .5 ? .95 : .4) * (.5 + .5 * lum);
      if (K > 8.5) { a = .12; col = vec3(.7, .82, .95); }
    }
    gl_FragColor = vec4(col * a, a);
  }`;
  const FS2 = `precision highp float; varying vec3 P, N, C; varying float K; uniform sampler2D fields, high, under; uniform vec3 eye, sun, sunCol, skyCol; uniform vec4 win[13]; uniform vec3 power[13]; uniform vec3 lamp[6]; uniform float gain, dark, time;
  vec3 room(vec2 u){ vec3 c = texture2D(fields, u).rgb; return c*c; }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  float top(vec2 p){ vec2 u = (p - vec2(-36., -32.)) / vec2(232., 168.); vec2 e = step(0., u) * step(u, vec2(1.)); return texture2D(high, u).r * 36.43 * e.x * e.y; }
  float shade(vec3 p){ float s = 0., j = hash(gl_FragCoord.xy), far = min(62., max(0., 32. - p.y) / max(sun.y, .12)); for (int i = 0; i < 38; i++) { float t = (float(i) + j) / 38.; vec3 a = p + sun * far * t * t; s = max(s, smoothstep(0., 1.5, top(a.xz) - a.y)); } return 1. - s; }
  float nook(vec3 p, vec3 n){ float s = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .785 + .3; vec2 o = vec2(cos(a), sin(a)) * (i < 4 ? 2. : 5.); s += clamp((top(p.xz + n.xz * 1.8 + o) - p.y - .4) / 12., 0., 1.); } return 1. - s / 8. * .6; }
  void main(){
    vec3 n = normalize(N), v = normalize(eye - P), col = C;
    if (K > 11.5 && K < 12.5) { float s = texture2D(under, (P.xz + vec2(80., 76.)) / vec2(320., 256.)).r; gl_FragColor = vec4(vec3(.09, .13, .2) * s * .42, s * .42); return; }
    if (dot(n, v) < 0. && K < 7.5) n = -n; float leaf = K > 7.5 && K < 8.5 ? 1. : 0., soft = leaf;
    if (leaf > .5) { float q = noise(P.xz * 2.1 + P.y * 1.7) * .6 + noise(P.zy * 4.3 + P.x * 3.) * .4; col *= .62 + .8 * q; n = normalize(n + (vec3(noise(P.xy * 3.1), noise(P.yz * 3.1), noise(P.zx * 3.1)) - .5) * .9); }
    if (K > 12.5 && K < 13.5) { float q = noise(P.xz * .09), g = noise(P.xz * 1.7) * .5 + noise(P.xz * 5.) * .5; col *= .8 + .3 * q; col = mix(col, col * vec3(1.18, 1.08, .7), smoothstep(.5, .9, noise(P.xz * .05 + 9.)) * .5); col *= .84 + .3 * g; col *= 1. + .055 * sign(sin(P.x * .42)); n = normalize(vec3((g - .5) * .3, 1., (noise(P.zx * 3.) - .5) * .3)); }
    if (K > 16.5 && K < 17.5) { col *= .75 + .35 * noise(vec2(P.x + P.z, P.y * 1.8)); col = mix(col, vec3(.16, .26, .1), smoothstep(-2.4, -1.5, P.y + noise(vec2((P.x + P.z) * .8, 1.)) * .8 - .4)); }
    if (K > 2.5 && K < 3.5) { float row = floor(P.z / 1.6); col *= .82 + .3 * hash(vec2(row, 4.)); col *= 1. - .35 * smoothstep(.44, .5, abs(fract(P.z / 1.6) - .5)); }
    if (K > 4.5 && K < 5.5) { vec2 q = P.xz / vec2(6., 4.); vec2 t = abs(fract(q) - .5); col *= (.88 + .2 * hash(floor(q))) * (1. - .3 * smoothstep(.465, .5, max(t.x, t.y))); }
    if (K > 14.5 && K < 15.5) { float h = abs(n.x) > .5 ? P.z : P.x, b = floor(h / 1.15); col *= .78 + .36 * hash(vec2(b, 2.)); col *= 1. - .5 * smoothstep(.42, .5, abs(fract(h / 1.15) - .5)); col *= .95 + .1 * noise(vec2(h * 3., P.y * .35)); }
    if (K > 17.5 && K < 18.5) { float q = noise(P.xz * .35), g = noise(P.xz * 2.4); col = mix(col, vec3(.36, .22, .16), smoothstep(.62, .8, q) * .5); col = mix(col, vec3(.42, .40, .14), smoothstep(.6, .8, noise(P.xz * .28 + 20.)) * .5); col *= .7 + .55 * g; }
    float sh = shade(P + n * .7), ao = nook(P, n), nl = dot(n, sun), day = max(nl, 0.) * sh; if (leaf > .5) day = (max(nl * .7 + .3, 0.)) * mix(.45, 1., sh);
    vec3 light = skyCol * (.62 + .38 * n.y) * ao + vec3(.10, .13, .06) * sunCol * max(-n.y * .5 + .5, 0.) * ao + sunCol * day; vec3 warm = vec3(0.);
    if (P.y < 9.) { for (int i = 0; i < 13; i++) { vec2 d = P.xz - win[i].xy; float side = abs(win[i].z) > .5 ? d.y : d.x, off = dot(d, win[i].zw); vec3 w = power[i]; if (max(w.r, w.b) > .006 && off > 0.) warm += w * exp(-off / 11.) * smoothstep(1.35, .55, abs(side) / (12. + off * .7)) * (.35 + .65 * max(n.y, 0.)); } for (int i = 0; i < 6; i++) { vec3 d = lamp[i] - P; warm += vec3(1., .62, .28) * dark * 5. / (6. + dot(d, d)) * (.3 + .7 * max(dot(n, normalize(d)), 0.)); } }
    col *= light + warm * bright2(1.);
    if (K > 6.5 && K < 7.5) col = C * light + vec3(1., .72, .4) * dark * 1.7;
    if (K > 13.5 && K < 14.5) { vec2 q = P.xz * .55; float t = time; vec2 w = vec2(noise(q + t * .5) - noise(q + vec2(3.1, -t * .4)), noise(q.yx - t * .45) - noise(q.yx + vec2(t * .35, 7.))); n = normalize(vec3(w.x * .22, 1., w.y * .22)); float fr = pow(1. - max(dot(n, v), 0.), 4.); vec3 h = normalize(v + sun); col = C * (light * .55 + .05) * (.8 + .3 * noise(P.xz * .2)); col = mix(col, skyCol * 1.25, .16 + .7 * fr); col += sunCol * pow(max(dot(n, h), 0.), 220.) * 2.5 * sh; }
    if (K > 15.5 && K < 16.5) { float fr = pow(1. - max(dot(n, v), 0.), 3.); vec3 r = reflect(-v, n); vec3 mirror = mix(skyCol * .5 + sunCol * vec3(.03, .045, .03), skyCol * 1.25, smoothstep(-.05, .3, r.y)); vec3 in1 = room((P.xz - n.xz * 4.) / vec2(160., 100.)); if (n.y > .5) in1 = room(P.xz / vec2(160., 100.)); vec3 lit = gain * (in1 * 1.9 + .012) * (.82 + .18 * noise(vec2(P.x + P.z, P.y) * .4)); col = lit + mirror * (.2 + .7 * fr) * (1. - .5 * dark); }
    if (K > 18.5) { vec2 g = abs(fract(vec2(P.x - 12., P.z) / vec2(3.5, 2.25)) - .5); col = C * light * .5 + skyCol * .16; col += vec3(.12, .16, .24) * light * smoothstep(.46, .5, max(g.x, g.y)); col += sunCol * pow(max(dot(n, normalize(v + sun)), 0.), 60.) * .6 * sh; }
    col = 1. - exp(-col * 1.5); gl_FragColor = vec4(pow(col, vec3(.4545)), 1.);
  }`.replace('bright2(1.)', '1.1');
  const PVS = 'attribute vec4 p; attribute float s; attribute vec3 c; uniform mat4 view; uniform float px; varying float A; varying vec3 Q; void main(){ gl_Position = view * vec4(p.xyz, 1.); gl_PointSize = max(1., s * px / gl_Position.w); A = p.w; Q = c; }', PFS = 'precision mediump float; varying float A; varying vec3 Q; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = A * (smoothstep(1., 0., d) * .45 + smoothstep(.45, 0., d) * .55); gl_FragColor = vec4(Q * a, a); }';
  // ---------- the camera goes around the house; zooming in stays with the person
  // The floor plan is this same model from straight above, with a very long lens so that nothing leans.
  const HOME = { plan: [0, PI / 2 - 0.0005, 0.03], in: [-0.5, 0.86, 0.24], out: [-0.5, 0.5, 0.24] }, LIFT = 6.2;
  const eyes = (view) => { const [yaw, tilt, lens] = HOME[view]; return { view, yaw, tilt, lens, zoom: 1, toYaw: yaw, toTilt: tilt, toLens: lens, toZoom: 1, x: 80, z: 50, last: 0, seen: null }; };
  const main = eyes('plan'), tiny = eyes('plan'); let rig = null, cam = main;
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  let TAN = 0.24;
  // When what the camera holds on to changes, the difference melts away instead of jumping
  const steady = (aim) => { if (cam.fresh && cam.seen) cam.slip = cam.seen.aim.map((v, i) => v - aim[i]); cam.fresh = false; if (cam.slip) aim.forEach((v, i) => { aim[i] = v + cam.slip[i]; }); };
  const look = (el) => {
    const _ = (TAN = Math.tan(cam.lens)), f = [-Math.sin(cam.yaw) * Math.cos(cam.tilt), -Math.sin(cam.tilt), -Math.cos(cam.yaw) * Math.cos(cam.tilt)], r = unit(cross(f, [0, 1, 0])), u = cross(r, f), wide = el.width / el.height;
    // Stand far enough back for the whole house, and centre it
    const flat = cam.view !== 'out'; pad = cam === main && edge.on ? [edge.l + edge.r, edge.t + edge.b] : [0, 0]; let far = 25 / TAN, cx = 0, cy = 0; for (let k = 0; k < 4; k++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, z, y0a, y1a] of flat ? [[4, 5, 0, TALL], [156, 5, 0, TALL], [156, 60, 0, TALL], [150, 96, 0, TALL], [80, 98, 0, TALL], [4, 96, 0, TALL]] : [[-32, -28, -7, 14], [192, -28, -7, 14], [192, 132, -7, 4], [-32, 132, -7, 4], [-20, 46, 0, 30], [150, -22, 0, 30], [92, -22, 0, 30], [172, 34, 0, 31], [118, 122, 0, 28], [-20, 104, 0, 26], [36, 124, 0, 24], [-20, -12, 0, 24], [178, -12, 0, 27]]) for (const y of [y0a, y1a]) { const q = [x - 80 - r[0] * cx - u[0] * cy, y - r[1] * cx - u[1] * cy, z - 50 - r[2] * cx - u[2] * cy], w = dot(q, f) + far, a = dot(q, r) / (w * TAN * wide), b = dot(q, u) / (w * TAN); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } cx += ((x0 + x1) / 2) * far * TAN * wide; cy += ((y0 + y1) / 2) * far * TAN; far *= Math.max((x1 - x0) / 2 / (1 - pad[0]), (y1 - y0) / 2 / (1 - pad[1])) * 1.01; } const e = cam === main && edge.on ? edge : { l: 0, r: 0, t: 0, b: 0 }; far *= 1.01; cx -= (e.l - e.r) * far * TAN * wide; cy -= (e.b - e.t) * far * TAN;
    const near = Math.min(1, (cam.zoom - 1) / 0.9), back = far / cam.zoom, pin = cam.pin, held = pin ? (pin.out ? Math.min(1, (cam.zoom - 1) / 0.6) : 1) : 0, aim = [0, 1, 2].map((i) => { const whole = [80, 0, 50][i] + r[i] * cx + u[i] * cy; if (pin) return whole + (pin.p[i] - (f[i] + r[i] * pin.x * TAN * wide + u[i] * pin.y * TAN) * pin.far / cam.zoom + f[i] * back - whole) * held; const me2 = flat ? [cam.x, 3, cam.z][i] : [80, 8, 56][i]; return whole + (me2 - whole) * near; }), _2 = steady(aim), eye = aim.map((v, i) => v - f[i] * back), n = Math.max(3, back - 330), F = back + 420, sx = 1 / (TAN * wide), sy = 1 / TAN;
    const m = new Float32Array([r[0] * sx, u[0] * sy, f[0] * (F + n) / (F - n), f[0], r[1] * sx, u[1] * sy, f[1] * (F + n) / (F - n), f[1], r[2] * sx, u[2] * sy, f[2] * (F + n) / (F - n), f[2], -dot(r, eye) * sx, -dot(u, eye) * sy, -dot(f, eye) * (F + n) / (F - n) - 2 * F * n / (F - n), -dot(f, eye)]);
    return { m, eye, f, r, u, wide, aim };
  };
  const start = () => {
    const el = document.createElement('canvas'), gl = el.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
    const store = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / 10 }; };
    const picture = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t; };
    return { gl, el, main: make(VS, FS), dust: make(PVS, PFS), model: store(model), panes: store(panes), ground: store(ground), orb: store(orb), yardman: make(VS, FS2), estate: store(estate), ground2: store(ground2), tex2: { fields: picture(), high: picture(tall2), under: picture(cloud2) }, points: gl.createBuffer(), tex: { fields: picture(), tint: picture(), rings: picture(), high: picture(tall), under: picture(cloud) } };
  };
  const pack = new Uint8Array(W * H * 4), specks = new Float32Array((motes.length + 60) * 8), rgb = (t) => t.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
  // The part of the picture that nothing covers, so that the house can sit in the middle of it
  const edge = { on: false, l: 0, r: 0, t: 0, b: 0, to: null };
  let still3 = false, pace = 0, frames = 0;
  // Everything is drawn on one hidden picture and copied to where it's needed: the Home screen, the widget
  const draw = (seat, tint, pulse, calm) => {
    still3 = calm; cam = seat.dataset.small ? tiny : main; if (!rig || rig.gl.isContextLost()) { rig = start(); if (!rig) { api.works = false; return; } }
    const t = performance.now(), gap = t - cam.last, dt = cam.last ? Math.min(0.1, gap / 1000) : 0.016, k = (s) => (calm ? 1 : 1 - Math.exp(-dt / s)); if (cam === main && cam.last && gap < 400) { pace += (gap - pace) * 0.08; if (++frames > 45 && pace > 50 && api.quality > 0.5) { api.quality = Math.max(0.5, api.quality - 0.2); frames = 0; } } cam.last = t;
    cam.yaw += (cam.toYaw - cam.yaw) * k(0.2); cam.tilt += (cam.toTilt - cam.tilt) * k(0.24); cam.lens += (cam.toLens - cam.lens) * k(0.2); cam.zoom += (cam.toZoom - cam.zoom) * k(0.14); if (cam === main && edge.to) for (const q of ['l', 'r', 't', 'b']) edge[q] += (edge.to[q] - edge[q]) * k(0.16); if (cam.slip) { cam.slip = cam.slip.map((v) => v * (1 - k(0.16))); if (Math.hypot(...cam.slip) < 0.01) cam.slip = null; } if (cam.pin && cam.toZoom === 1 && cam.zoom < 1.004) cam.pin = null; cam.x += (me.x - cam.x) * k(0.14); cam.z += (me.y - cam.z) * k(0.14);
    const { gl, dust, tex, el, main: skin } = rig; if (el.width !== seat.width || el.height !== seat.height) { el.width = seat.width; el.height = seat.height; }
    const enc = (v) => Math.min(255, Math.sqrt(Math.max(0, v)) * 255); for (let i = 0; i < W * H; i++) { pack[i * 4] = enc(LR[i]); pack[i * 4 + 1] = enc(LG[i]); pack[i * 4 + 2] = enc(LB[i]); pack[i * 4 + 3] = Math.max(0, Math.min(255, ((T[i] - 15) / 11) * 255)); }
    if (cam.view === 'out') outside(el, t); else within(el, t, tint, pulse, calm, gl, dust, tex, skin);
    const pen = seat.getContext('2d'); pen.clearRect(0, 0, seat.width, seat.height); pen.drawImage(el, 0, 0); label(seat, cam.seen);
  };
  const within = (el, t, tint, pulse, calm, gl, dust, tex, main) => {
    const c = (cam.seen = look(el)), here = folk.filter((p) => p !== me || want.known), lay = ['Everything', 'Light', 'Warmth', 'Scent', 'Music'].indexOf(want.layer), lin = (v) => (v / 255) ** 2.2;
    gl.viewport(0, 0, el.width, el.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.useProgram(main.p);
    Object.keys(tex).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); if (n === 'fields') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, pack); if (n === 'tint') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, floor); if (n === 'rings') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, waves); gl.uniform1i(main.u[n], i); });
    const U = main.u, v3 = (n, v) => U[n] && gl.uniform3f(U[n], ...v), v1 = (n, v) => U[n] && gl.uniform1f(U[n], v); gl.uniformMatrix4fv(U.view, false, c.m); v3('eye', c.eye); v3('amb', [0.035, 0.05, 0.095].map((v, i) => v + daylight() * [0.3, 0.32, 0.36][i])); v1('layer', lay); v1('follow', want.follow && want.known ? 1 : 0); v1('sound', 1);
    gl.uniform3fv(U['who[0]'], new Float32Array(folk.flatMap((p) => [p.x, 0, p.y]))); gl.uniform3fv(U['shine[0]'], new Float32Array(folk.flatMap((p) => (here.includes(p) ? p.glow.map((v) => lin(v) * p.light / 100) : [0, 0, 0]))));
    const put = (x, y, z, s) => gl.uniform4f(U.put, x, y, z, s), show = (o) => { gl.bindBuffer(gl.ARRAY_BUFFER, o.b); for (const [n, size, at] of [['p', 3, 0], ['n', 3, 12], ['c', 3, 24], ['k', 1, 36]]) { gl.enableVertexAttribArray(main.a[n]); gl.vertexAttribPointer(main.a[n], size, gl.FLOAT, false, 40, at); } gl.drawArrays(gl.TRIANGLES, 0, o.n); };
    put(0, 0, 0, 1); gl.depthMask(false); show(rig.ground); gl.depthMask(true); show(rig.model); const small = cam === tiny, size = (p) => (p === me ? 2.7 : 2.3) * (small ? 1.6 : 1), high = (p, i) => LIFT + (calm ? 0 : Math.sin(t / 900 + i * 1.7) * 0.35), hue = (p) => p.tint || tint;
    here.forEach((p) => { hue(p).forEach((q, i) => v3(`t${i}`, rgb(q))); put(p.x, high(p, folk.indexOf(p)), p.y, size(p) * (1 + (p === me ? 0.09 * pulse : 0))); show(rig.orb); });
    gl.depthMask(false); put(0, 0, 0, 1); show(rig.panes);
    // scent in the air, and a glow around each person
    let n = 0; const add = (x, y, z, a, s, c3) => { specks.set([x, y, z, a, s, ...c3], n * 8); n++; }; here.forEach((p) => add(p.x, high(p, folk.indexOf(p)), p.y, 0.42 + (p === me ? 0.2 * pulse : 0), size(p) * 5.4, rgb(hue(p)[1])));
    if (lay !== 1 && lay !== 2 && lay !== 4) motes.forEach((m, i) => { if (m.x > 0) add(m.x, 1.5 + ((i * 37) % 100) / 9 + m.age * 2.5, m.y, Math.min(1, soft(S, m.x, m.y) * 1.1) * Math.sin(m.age * PI) * (lay === 3 ? 0.95 : 0.7), m.size * 1.25, m.c.map((v) => (v + (255 - v) * 0.35) / 255)); });
    sprinkle(gl, dust, c, n, el);
    gl.depthMask(true);
  };
  const sprinkle = (gl, dust, c, n, el) => { if (!n) return; gl.useProgram(dust.p); gl.uniformMatrix4fv(dust.u.view, false, c.m); gl.uniform1f(dust.u.px, el.height / TAN); gl.bindBuffer(gl.ARRAY_BUFFER, rig.points); gl.bufferData(gl.ARRAY_BUFFER, specks, gl.DYNAMIC_DRAW); for (const [k, q, at] of [['p', 4, 0], ['s', 1, 16], ['c', 3, 20]]) { gl.enableVertexAttribArray(dust.a[k]); gl.vertexAttribPointer(dust.a[k], q, gl.FLOAT, false, 32, at); } gl.drawArrays(gl.POINTS, 0, n); };
  const flies = Array.from({ length: 46 }, (_, i) => [-26 + noisy(i + 11) * 212, 0.5 + noisy(i + 22) * 7, noisy(i + 33) < 0.5 ? 98 + noisy(i + 44) * 32 : -26 + noisy(i + 44) * 150, noisy(i + 55) * 6.3]);
  const outside = (el, t) => {
    const { gl, yardman: y, dust, tex2 } = rig, c = (cam.seen = look(el)), U = y.u, day = daylight(), a = Math.max(0, Math.min(1, (want.hour - 6) / 12.4)) * PI, low = 1 - Math.min(1, Math.sin(a) * 1.7), sun = day > 0.02 ? unit([Math.cos(a) * 0.95, 0.2 + 0.95 * Math.sin(a), 0.62]) : unit([0.45, 0.8, 0.5]), mix3 = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
    const sunCol = day > 0.02 ? mix3([1.75, 1.6, 1.32], [1.7, 0.78, 0.34], low).map((v) => v * Math.min(1, day * 1.3)) : [0.05, 0.075, 0.14], skyCol = mix3([0.028, 0.045, 0.1], mix3([0.36, 0.5, 0.74], [0.42, 0.36, 0.5], low), day), dark = 1 - Math.min(1, day * 1.6);
    gl.viewport(0, 0, el.width, el.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(y.p);
    Object.keys(tex2).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex2[n]); if (n === 'fields') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, pack); gl.uniform1i(U[n], i); });
    gl.uniformMatrix4fv(U.view, false, c.m); gl.uniform3f(U.eye, ...c.eye); gl.uniform3f(U.sun, ...sun); gl.uniform3f(U.sunCol, ...sunCol); gl.uniform3f(U.skyCol, ...skyCol); gl.uniform1f(U.gain, 0.55 + 0.6 * dark); gl.uniform1f(U.dark, dark); gl.uniform1f(U.time, still3 ? 1 : (t / 1000) % 1000); gl.uniform4f(U.put, 0, 0, 0, 1);
    const spots = new Float32Array(52), power = new Float32Array(39); shine.slice(0, 13).forEach(([x, z, nx, nz], i) => { spots.set([x, z, nx, nz], i * 4); power.set([LR, LG, LB].map((f) => soft(f, x - nx * 5, z - nz * 5) * (0.12 + 0.95 * dark)), i * 3); }); gl.uniform4fv(U['win[0]'], spots); gl.uniform3fv(U['power[0]'], power); gl.uniform3fv(U['lamp[0]'], new Float32Array(LAMPS.flatMap(([x, z]) => [x, 4, z])));
    const show = (o) => { gl.bindBuffer(gl.ARRAY_BUFFER, o.b); for (const [n, size, at] of [['p', 3, 0], ['n', 3, 12], ['c', 3, 24], ['k', 1, 36]]) { gl.enableVertexAttribArray(y.a[n]); gl.vertexAttribPointer(y.a[n], size, gl.FLOAT, false, 40, at); } gl.drawArrays(gl.TRIANGLES, 0, o.n); };
    gl.depthMask(false); show(rig.ground2); gl.depthMask(true); show(rig.estate);
    if (dark > 0.3) { gl.depthMask(false); let n = 0; const q = still3 ? 1 : t / 1000; for (const [x, h, z, p] of flies) { specks.set([x + 3 * Math.sin(q * 0.4 + p), h + Math.sin(q * 0.7 + p * 2), z + 3 * Math.cos(q * 0.33 + p), dark * Math.max(0, Math.sin(q * 1.3 + p * 3)), 1.3, 1, 0.8, 0.42], n * 8); n++; } for (const [x, z] of LAMPS) { specks.set([x, 4, z, dark * 0.75, 11, 1, 0.8, 0.42], n * 8); n++; } sprinkle(gl, dust, c, n, el); gl.depthMask(true); }
  };
  // The room names are ordinary buttons; they are moved to where each room is
  const project = (c, x, y, z) => { const m = c.m, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]; };
  const SPOTS = { Kitchen: [30, 49], Study: [70, 27.5], Bedroom: [124, 41], Bathroom: [101, 28.5], 'Living room': [44, 90], 'Guest room': [120, 90], Courtyard: [84, 64.5] };
  const label = (el, c) => {
    const box = el.parentElement; if (!box || el.dataset.small) return; const w = box.clientWidth, h = box.clientHeight, inside = main.view !== 'out';
    const move = (b, x, y, extra) => { const out = !inside || Math.abs(x) > 0.96 || Math.abs(y) > 0.96; b.style.transform = `translate(${((x * 0.5 + 0.5) * w).toFixed(1)}px, ${((0.5 - y * 0.5) * h + extra).toFixed(1)}px) translate(-50%, -50%)`; b.style.visibility = out ? 'hidden' : 'inherit'; };
    box.querySelectorAll('[data-room]').forEach((b) => { const at = SPOTS[b.dataset.room]; move(b, ...project(c, at[0], 1, at[1]), 0); });
    box.querySelectorAll('[data-who]').forEach((b) => { const p = folk.find((q) => q.name === b.dataset.who); if (!p || (p === me && !want.known)) { b.style.visibility = 'hidden'; return; } const [x, y] = project(c, p.x, LIFT, p.y), [, y2] = project(c, p.x, LIFT + 3, p.y + (main.view === 'plan' ? -3 : 0)); move(b, x, y, -Math.max(13, Math.abs(y2 - y) * h * 0.5) - 13); });
  };
  const from = (el, e) => { const b = el.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2]; };
  const api = {
    frame(next) { if (!next) { edge.on = false; return; } if (!edge.on) Object.assign(edge, next, { on: true }); edge.to = next; },
    quality: 1, draw, get view3() { return main.view; }, works: (() => { try { const c = document.createElement('canvas').getContext('webgl'); if (!c) return false; const x = c.getExtension('WEBGL_lose_context'); x && x.loseContext(); return true; } catch (e) { return false; } })(),
    // From a pointer on the picture to a spot on the floor
    spot(el, e) { const seen = main.seen; if (!seen) return null; const [x, y] = from(el, e), lens = Math.tan(main.lens), d = seen.f.map((v, i) => v + seen.r[i] * x * lens * seen.wide + seen.u[i] * y * lens); if (d[1] > -0.02) return null; const k = -seen.eye[1] / d[1]; return [seen.eye[0] + d[0] * k, seen.eye[2] + d[2] * k]; },
    onPerson(el, e) { if (main.view === 'out' || !main.seen || !want.known) return false; const b = el.getBoundingClientRect(), [x, y] = from(el, e), [a, c] = project(main.seen, me.x, LIFT, me.y); return Math.hypot((x - a) * b.width, (y - c) * b.height) / 2 < 26; },
    turn(dx, dy) { main.toYaw -= dx * 0.0085; main.toTilt = Math.max(main.view === 'in' ? 0.42 : 0.16, Math.min(1.5, main.toTilt + dy * 0.006)); }, zoom(k) { main.toZoom = Math.max(1, Math.min(3.4, main.toZoom * k)); }, 
    // The wheel zooms towards the pointer: the spot under it stays under it
    wheel(el, e) {
      const s = main.seen; if (!s) return; const step = e.deltaY * (e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? 240 : 1) * (e.ctrlKey ? 0.01 : 0.0018), next = Math.max(1, Math.min(6, main.toZoom * Math.exp(-Math.max(-0.4, Math.min(0.4, step))))); if (next === main.toZoom) return; main.toZoom = next;
      const at = api.spot(el, e), p = at && at[0] > -40 && at[0] < 200 && at[1] > -40 && at[1] < 140 ? [at[0], 0, at[1]] : [80, 0, 50], d = p.map((v, i) => v - s.eye[i]), dot3 = (v) => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], w = dot3(s.f), lens = Math.tan(main.lens); main.pin = { p, x: dot3(s.r) / (w * lens * s.wide), y: dot3(s.u) / (w * lens), far: w * main.zoom, out: e.deltaY > 0 }; main.fresh = true;
    },
    reset() { main.pin = null; main.fresh = true; const [yaw, tilt] = HOME[main.view]; main.toYaw = yaw + Math.round((main.toYaw - yaw) / (2 * PI)) * 2 * PI; main.toTilt = tilt; main.toZoom = 1; },
    // Going between the plan and the inside view, the camera simply travels
    view(next) { if (next === main.view) return; main.pin = null; main.fresh = true; const jump = next === 'out' || main.view === 'out', [yaw, tilt, lens] = HOME[next]; main.view = next; main.yaw -= Math.round((main.yaw - yaw) / (2 * PI)) * 2 * PI; main.toYaw = yaw; main.toTilt = tilt; main.toLens = lens; main.toZoom = 1; if (jump) { main.fresh = false; main.slip = null; main.zoom = 1; main.lens = lens; main.yaw = yaw + 0.25; main.tilt = Math.min(1.5, tilt + 0.35); if (next === 'plan') { main.yaw = yaw; main.tilt = tilt; } } }
  };
  addEventListener('wheel', (e) => { const el = e.target.closest && e.target.closest('[data-zoom]')?.querySelector('canvas'); if (!el || !api.works) return; e.preventDefault(); api.wheel(el, e); }, { passive: false, capture: true });
  return api;
})();
