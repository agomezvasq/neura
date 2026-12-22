// The Moon as a wallpaper: a real sphere, with the map and relief of the real Moon, lit from one side.
// One lap takes a little over half an hour: low over the three southern settlements at dusk, then up and around the whole Moon. Nothing the person does disturbs it.
// The settlements are really there: each is thirteen glass domes, roads, small houses, a landing field and rows of solar panels.
window.Moon = (() => {
  const SPACE = `#version 300 es
precision highp float; uniform vec2 R, LEAN, AT, HOME; uniform float T, FAR, FOV, TILT, NEAR, SIZE, DAYS, OVER; uniform mat3 M; uniform vec3 SUN, C[3]; uniform vec4 D[39]; uniform sampler2D skin, relief, land, sky; out vec4 O;
const float PI = 3.14159265;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y); }
vec3 stars(vec2 p){ vec3 c = vec3(0.); for (int k = 0; k < 3; k++) { float z = 26. + float(k)*31.; vec2 q = p*z + float(k)*17.3, i = floor(q), f = fract(q) - .5; float h = hash(i + float(k)*7.); if (h > .80) { vec2 o = (vec2(hash(i+3.1), hash(i+9.7)) - .5)*.7; float d = length(f - o), s = pow((h - .80)/.20, 7.); c += mix(vec3(.72,.82,1.), vec3(1.,.90,.76), hash(i+5.))*(.10 + 1.1*s)*smoothstep(.085*(.5+s), 0., d)*(.85 + .15*sin(T*.9 + h*90.)); } } return c; }
// Small craters for when we fly low: the slope of the ground at p
vec2 pits(vec2 p){ vec2 g = vec2(0.); float z = 34., f = 1.; for (int k = 0; k < 4; k++) { vec2 q = p*z + float(k)*5.7, i = floor(q); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 c = i + vec2(x, y); float h = hash(c + float(k)*3.1); if (h > .52) { vec2 o = q - c - vec2(hash(c + 4.3), hash(c + 8.9)); float rr = .16 + .42*pow((h - .52)/.48, 3.), d = length(o)/rr; if (d < 1.7) { float bowl = d < 1. ? d*1.5*smoothstep(1.02, .86, d) : -1.1*exp(-(d - 1.)*5.)*smoothstep(1.7, 1.3, d); g += o/max(length(o), 1e-4)*bowl*f; } } } z *= 2.35; f *= .82; } return g; }
float line(vec2 p, vec2 a, vec2 b, out float along){ vec2 v = b - a, w = p - a; along = clamp(dot(w, v)/dot(v, v), 0., 1.); return length(w - v*along); }
vec3 lamp(float h){ return h < .55 ? vec3(1., .66, .32) : h < .8 ? vec3(1., .80, .54) : vec3(.55, .86, 1.); }
void main(){
  float wide = R.x/R.y, unit = R.y*min(1., wide*1.12)/OVER; vec2 q = (gl_FragCoord.xy - .5*R)/unit; vec3 sun = SUN;
  vec3 col = vec3(.0008,.0012,.0026) + stars(q + LEAN*.06) + vec3(.0024,.0032,.0062)*smoothstep(.35, .9, noise(q*2.1 + 4.))*(1. - .7*abs(q.y + q.x*.35));
  // Home, a long way off
  vec2 e = (q - vec2(HOME.x*min(1., wide), HOME.y))/SIZE; float er = length(e);
  vec3 noon = normalize(vec3(-.80, .30, .52)); float rim = 1.4/(SIZE*unit), facing = dot(normalize(vec3(e, .25)), noon);
  col += vec3(.22,.46,1.)*exp(-max(er - 1., 0.)*26.)*step(1., er)*smoothstep(-.15, .75, facing)*.34 + vec3(.20,.42,1.)*exp(-max(er - 1., 0.)*7.)*step(1., er)*smoothstep(0., .9, facing)*.022;
  if (er < 1. + rim) { vec3 n = vec3(e/max(1., er), sqrt(max(0., 1. - er*er))), g = vec3(n.x*.94 + n.y*.34, n.y*.94 - n.x*.34, n.z); 
    float lod = log2(1536./(6.2832*SIZE*unit)) - .5, turn = atan(g.x, g.z)/6.2832; vec2 at = vec2(turn + .5 + DAYS, .5 - asin(clamp(g.y, -1., 1.))/PI); vec3 soil = pow(textureLod(land, at, lod).rgb, vec3(2.2)), air = textureLod(sky, at, lod).rgb; float cloud = textureLod(sky, at + vec2(DAYS*.06, 0.), lod).r;
    float mu = dot(n, noon), day = smoothstep(-.06, .20, mu)*(.12 + .88*max(mu, 0.)), water = smoothstep(.35, .65, air.b); vec3 k = mix(soil*2.3 + vec3(.004,.006,.004), soil*1.2 + vec3(.003,.014,.044), water);
    k += vec3(1.,.90,.72)*pow(max(dot(reflect(-noon, n), vec3(0,0,1)), 0.), 38.)*water*.32; float veil = smoothstep(.09, .80, cloud)*.95; k = mix(k, vec3(.90,.93,.97), veil)*day*1.55; k = mix(k, k*vec3(1.25,.82,.58), smoothstep(.22, .0, abs(mu - .06))*.55);
    k += vec3(.16,.36,.90)*(pow(1. - n.z, 2.6)*.80 + .018)*smoothstep(-.12, .45, mu); k += vec3(1.,.68,.34)*air.g*air.g*(1. - veil*.8)*smoothstep(.05, -.14, mu)*.55; k += vec3(.0012,.0020,.0040);
    col = mix(col, 1. - exp(-k*1.15), smoothstep(1. + rim*.5, 1. - rim*.5, er)); }
  // The Moon
  vec2 p = q - AT*vec2(min(1., wide), 1.); vec3 ro = vec3(0,0,FAR), rd = normalize(vec3(p*FOV, -1.)); rd = vec3(rd.x, rd.y*cos(TILT) - rd.z*sin(TILT), rd.z*cos(TILT) + rd.y*sin(TILT)); float b = dot(ro, rd), c = dot(ro, ro) - 1., h = b*b - c, edge = fwidth(h) + 1e-5;
  float glow = max(0., -h); col += vec3(.60,.68,.80)*exp(-glow*7.)*.018*(1. - NEAR)*(h < 0. ? 1. : 0.)*smoothstep(1.2, -.4, dot(normalize(p), -normalize(sun.xy)));
  vec3 RO = M*ro, RD = M*rd, S = M*sun, m = vec3(0.); float ground = 1e3, px = FOV/unit;
  if (h > -edge) {
    ground = -b - sqrt(max(h, 0.)); vec3 n = normalize(ro + rd*ground); m = M*n; if (h < 0.) ground = 1e3;
    vec2 uv = vec2(atan(m.x, m.z)/(2.*PI) + .5, .5 - asin(clamp(m.y, -1., 1.))/PI), g1 = dFdx(uv), g2 = dFdy(uv); g1.x -= floor(g1.x + .5); g2.x -= floor(g2.x + .5);
    vec3 s = textureGrad(skin, uv, g1, g2).rgb, t = textureGrad(relief, uv, g1, g2).rgb; vec2 d = (t.rg - .5)*vec2(1.);
    float fine = noise(uv*vec2(1400., 700.)) - .5, fine2 = noise(uv*vec2(3100., 1550.) + 9.) - .5; d += vec2(fine, fine2)*.035;
    vec3 E = normalize(cross(vec3(0,1,0), m)), N = cross(m, E), pit = vec3(0.); float low = NEAR*smoothstep(.95, .70, abs(m.x))*step(0., m.z)*smoothstep(1.4, .5, ground), town = 1e3; vec2 P0 = vec2(m.x, asin(clamp(m.y, -1., 1.)));
    if (low > .01) { for (int j = 0; j < 3; j++) town = min(town, distance(m, C[j])); vec2 g = pits(P0)*low*mix(.10, .46, smoothstep(.05, .12, town)); g += (vec2(noise(P0*420.), noise(P0*420. + 9.)) - .5)*.30*low + (vec2(noise(P0*1300.), noise(P0*1300. + 9.)) - .5)*.22*low*smoothstep(.9, .3, ground); pit = vec3(g.x, 0., 0.) + N*g.y; pit -= m*dot(pit, m); }
    vec3 w = normalize(m - (E*d.x + N*d.y)*3.4*mix(1., smoothstep(.02, .10, town)*.85 + .15, low) - pit)*M;
    float flat0 = dot(n, sun), mu0 = max(dot(w, sun), 0.)*smoothstep(-.10, .12, flat0), mu = max(dot(w, -rd), .06), shadow = 1.;
    // mountains and crater walls throw shadows when the sun is low
    if (flat0 > -.05 && flat0 < .55) { vec2 dir = vec2(dot(S, E)/max(cos(asin(clamp(m.y,-1.,1.))), .15)/(2.*PI), -dot(S, N)/PI); float rise = max(flat0, .02)*.62, rough = low*((noise(P0*150.) - .5)*.050 + (noise(P0*520.) - .5)*.026); for (int i = 1; i < 14; i++) { float k = float(i)*.0045; shadow = min(shadow, 1. - smoothstep(0., mix(.035, .022, low), texture(relief, uv + dir*k*1.6).b - t.b - rise*k*9. + rough)); } shadow = mix(shadow, 1., smoothstep(.25, .55, flat0)); shadow = mix(1., shadow, mix(1., smoothstep(.055, .11, town + rough), low)); }
    float light = mu0*(.42 + 1.05/(mu0 + max(mu, .34*NEAR))*.62)*mix(.10, 1., shadow); vec3 base = pow(s, vec3(2.2)); base = pow(base*1.9, vec3(1.12)); base *= mix(vec3(1.05,1.,.94), vec3(.96,1.,1.06), noise(uv*vec2(14., 7.)));
    base *= 1. + low*(.34*(noise(P0*95.) - .5) + .30*(noise(P0*310.) - .5));
    vec3 k = base*light*mix(2.1, .94, NEAR) + base*vec3(.018,.028,.052)*(.4 + .6*max(n.z, 0.)); 
    // What people built, on the ground
    for (int j = 0; j < 3; j++) { float away = distance(m, C[j]); if (away > .30) continue;
      vec3 X = normalize(cross(vec3(0,1,0), C[j])), Y = cross(C[j], X); vec2 L = vec2(dot(m, X), dot(m, Y)); vec2 sunward = vec2(dot(S, X), dot(S, Y)); float low2 = max(dot(S, normalize(m)), .06); sunward = normalize(sunward)/low2; float seed = float(j)*11.3, soft = max(px*ground/max(dot(n, -rd), .12), 1e-5)*.8, shade = 1., street = 1e3, lampLine = 0.; vec3 spill = vec3(0.);
      for (int i = 0; i < 13; i++) { vec4 o = D[j*13 + i]; vec3 v = m - o.xyz; float l2 = dot(v, v), r2 = o.w*o.w, bb = dot(v, S); spill += lamp(hash(vec2(i, j)))*r2/(l2 + r2*.6)*exp(-l2*3600.)*smoothstep(.30, .10, away)*1.5; if (bb < 0.) { float reach = -bb/o.w; shade = min(shade, smoothstep(o.w*(.98 - .03*reach), o.w*(1.01 + .03*reach), sqrt(max(l2 - bb*bb, 0.)))); } shade *= mix(.45, 1., smoothstep(o.w*.96, o.w*1.32, sqrt(l2)));
        if (i > 0) { vec4 u = D[j*13 + (i - 1)/2]; vec2 A = vec2(dot(o.xyz, X), dot(o.xyz, Y)), B = vec2(dot(u.xyz, X), dot(u.xyz, Y)); float al, dl = line(L, A, B, al), run = length(B - A); street = min(street, dl); float beat = (fract(al*run/.0042) - .5)*.0042; lampLine += exp(-(dl*dl + beat*beat)/(2.6e-7 + soft*soft))*2.6e-7/(2.6e-7 + soft*soft)*5.; } }
      float sunlit = clamp(light*2.2, 0., 1.)*shade; k *= mix(.07, 1., shade); k += base*spill*mix(.28, .03, sunlit)*(.45 + .9*max(dot(w, n), 0.)*(.5 + noise(L*240.)));
      float road = smoothstep(.0013 + soft, .0013 - soft*.2, street); k = mix(k, k*1.25 + vec3(.030,.026,.022), road*.8); k += vec3(1., .74, .42)*lampLine*1.5;
      // houses, close to a road
      vec2 g = mat2(.86,.5,-.5,.86)*L/.0043 + seed, gi = floor(g), gf = fract(g) - .5; float hh = hash(gi + 2.7), tall = .55, dark = 0., sz = .20 + .18*hash(gi + 6.1), ss = soft/.0043, box = smoothstep(sz + ss, sz - ss*.3, max(abs(gf.x), abs(gf.y))), by = smoothstep(.0145, .0055, street)*step(.0022, street)*step(.50, hh); mat2 turnd = mat2(.86,.5,-.5,.86); for (int i = 1; i < 6; i++) { vec2 g2 = turnd*(L + sunward*float(i)*.00034)/.0043 + seed, i2 = floor(g2), f2 = fract(g2) - .5; float s2 = .20 + .18*hash(i2 + 6.1); dark = max(dark, step(.50, hash(i2 + 2.7))*smoothstep(s2 + .06, s2 - .03, max(abs(f2.x), abs(f2.y)))); } k *= 1. - .80*dark*(1. - box)*smoothstep(.0165, .0075, street)*step(.0022, street)*sunlit;
      k = mix(k, k*.75 + lamp(hash(gi + 1.9))*(hash(gi + 5.5) > .35 ? .42 : .05)*(.55 + .45*step(.5, fract(gf.x*7.))), box*by);
      // landing field
      vec2 P = L - (j == 1 ? vec2(-.066, .040) : j == 2 ? vec2(.072, .022) : vec2(.066, -.034)); for (int i = 0; i < 3; i++) { vec2 u = P - vec2(float(i)*.0205 - .0205, float(i == 1)*.010); float l = length(u), sm = soft*1.2; k = mix(k, base*.35*(light + .1) + vec3(.012), smoothstep(.0082 + sm, .0082 - sm, l)*.85); k += vec3(.60, .80, 1.)*smoothstep(.0009 + sm, 0., abs(l - .0070))*(.55 + .45*step(.5, fract(atan(u.y, u.x)*12./6.2832)))*.55*.0009/(.0009 + sm*.5); k += vec3(1., .25, .16)*exp(-l*l/(6e-7 + sm*sm))*(.45 + .55*sin(T*.7 + float(i)*2.1))*.9; }
      // solar rows
      vec2 q2 = L - (j == 1 ? vec2(.094, .034) : j == 2 ? vec2(-.092, .036) : vec2(-.096, .026)); q2 = mat2(.94,.34,-.34,.94)*q2; vec2 cell = q2/vec2(.0092, .0036), cf = abs(fract(cell) - .5); float in2 = smoothstep(.0320 + soft, .0320 - soft, abs(q2.x))*smoothstep(.0175 + soft, .0175 - soft, abs(q2.y)), pan = smoothstep(.46 + soft/.0092, .44, cf.x)*smoothstep(.34 + soft/.0036, .30, cf.y); { vec2 q3 = q2 + mat2(.94,.34,-.34,.94)*sunward*.0011; vec2 c3 = abs(fract(q3/vec2(.0092, .0036)) - .5); float in3 = smoothstep(.0320 + soft, .0320 - soft, abs(q3.x))*smoothstep(.0175 + soft, .0175 - soft, abs(q3.y)); k *= 1. - .82*in3*smoothstep(.46 + soft/.0092, .44, c3.x)*smoothstep(.36 + soft/.0036, .30, c3.y)*sunlit; } k = mix(k, vec3(.010,.022,.060) + vec3(.20,.32,.62)*pow(max(dot(reflect(rd, normalize(n + vec3(-.42,.05,.0))), sun), 0.), 5.)*.7*smoothstep(-.05,.05,flat0), in2*pan*.95);
    }
    k = 1. - exp(-k*1.25);
    col = mix(col, k, smoothstep(-edge, edge, h));
  }
  // The domes stand up from the ground, so the view meets them before it
  for (int j = 0; j < 3; j++) { vec3 oc = RO - C[j]; float bq = dot(oc, RD); if (bq > 0. || dot(oc, oc) - bq*bq > .0225 || -bq > ground + .10) continue; vec3 X = normalize(cross(vec3(0,1,0), C[j])), Y = cross(C[j], X); float best = 1e3, cover = 0.; int who = -1;
    for (int i = 0; i < 13; i++) { vec4 o = D[j*13 + i]; vec3 v = RO - o.xyz; float bb = dot(v, RD), miss = sqrt(max(dot(v, v) - bb*bb, 0.)), t1 = -bb - sqrt(max(o.w*o.w - miss*miss, 0.)), pw = px*t1; if (t1 > ground + .001) continue; col += lamp(hash(vec2(i, j)))*exp(-max(miss - o.w*.8, 0.)/o.w*3.0)*.022*o.w/(o.w + pw*2.); float cv = smoothstep(o.w + pw*.7, o.w - pw*.7, miss)*min(1., o.w*1.6/pw); if (cv > .01 && t1 < best) { best = t1; cover = cv; who = i; } }
    if (who < 0) continue; vec4 o = D[j*13 + who]; vec3 at = RO + RD*best, nd = normalize(at - o.xyz), up = normalize(o.xyz), glow1 = lamp(hash(vec2(who, j))); float seed = hash(vec2(who, j) + 3.3), face = max(dot(nd, -RD), 0.), high = dot(nd, up), pr = px*best/o.w;
    if (high < -.12) continue;
    vec3 inside; if (ground < 1e2) { vec3 f = (m - o.xyz)/o.w; vec2 u = vec2(dot(f, X), dot(f, Y)); float len = length(u), leaf = noise(u*5. + seed*40.), leaf2 = noise(u*13. + seed*20.); vec3 green = mix(vec3(.05,.15,.045), vec3(.17,.34,.09), leaf2)*(.55 + .7*leaf); float ang = atan(u.y, u.x) + seed*6., path = min(abs(len - .52), min(abs(sin(ang*1.5))*len*.62, 1.)); inside = mix(green, vec3(.50,.40,.28), smoothstep(.075 + pr, .035, path)); vec2 b2 = u*7. + seed*9., bi = floor(b2); float home = step(.60, hash(bi))*smoothstep(.40 + pr*5., .30, max(abs(fract(b2.x) - .5), abs(fract(b2.y) - .5))); inside = mix(inside, glow1*(.7 + .9*hash(bi + 2.)), home*step(.14, path)); inside *= glow1*1.25; inside += glow1*.85*exp(-len*len*9.); inside *= smoothstep(1.25, .75, len) + .25; } else inside = glow1*.30;
    inside += glow1*(.10 + .16*(1. - high));
    float az = atan(dot(nd, Y), dot(nd, X)), el = asin(clamp(high, -1., 1.)), rows = 4.5, cols = 14.; float r1 = abs(fract(el/1.5708*rows) - .5), r2 = abs(fract(az/6.2832*cols + .5*mod(floor(el/1.5708*rows), 2.)) - .5); float wr = .035 + pr*1.1; float ribs = max(smoothstep(.5 - wr*rows/1.57, .5, r1), smoothstep(.5 - wr*cols/6.28/max(cos(el), .2), .5, r2)*step(high, .96))/(1. + pr*9.);
    float wall = smoothstep(.20, .15, high); inside = mix(inside, vec3(.16,.17,.19) + glow1*1.5*step(.45, fract(az*6.366))*step(.05, high)*step(high, .13)/(1. + pr*6.), wall*.9);
    float hid = 1.; for (int i = 0; i < 13; i++) { if (i == who) continue; vec4 u = D[j*13 + i]; vec3 v = at - u.xyz; float bb = dot(v, S); if (bb < 0.) hid = min(hid, smoothstep(u.w*.92, u.w*1.06, sqrt(max(dot(v, v) - bb*bb, 0.)))); }
    float lit = max(dot(nd, S), 0.)*hid, rim = pow(1. - face, 3.); vec3 g3 = inside*(1. - .35*ribs)*(1. - rim*.55) + vec3(.80,.86,.95)*ribs*(.12 + .75*lit)*(1. - wall) + vec3(.42,.62,.95)*rim*(.30 + .9*lit)*(1. - wall) + vec3(1.,.96,.88)*pow(max(dot(reflect(RD, nd), S), 0.), 90.)*2.4 + vec3(1.,.95,.88)*lit*.16; g3 *= mix(.62, 1., smoothstep(-.35, .45, dot(nd, S)*hid)); g3 = 1. - exp(-g3*1.35);
    col = mix(col, g3, cover*smoothstep(-.12, -.02, high));
  }
  O = vec4(pow(col, vec3(1./2.2)) + (hash(gl_FragCoord.xy + fract(T)) - .5)/255., 1.);
}`;
  // Between two finished pictures: slides each one along the camera's path and fades from the first to the second
  const SLIDE = `#version 300 es
precision highp float; uniform vec2 R, AT, AT1, AT2; uniform float FAR, FOV, TILT, FAR1, FOV1, TILT1, FAR2, FOV2, TILT2, MIX, OVER, T; uniform mat3 M, M1, M2; uniform sampler2D one, two; out vec4 O;
vec2 back(vec3 m, vec2 q, float far, float fov, float tilt, vec2 at, mat3 k){
  vec3 n = m*k, v = n - vec3(0,0,far); if (dot(n, v) > -.0004) return q; v = vec3(v.x, v.y*cos(tilt) + v.z*sin(tilt), v.z*cos(tilt) - v.y*sin(tilt)); return v.xy/(-v.z*fov) + at; }
void main(){
  float wide = R.x/R.y, w = min(1., wide), unit = R.y*min(1., wide*1.12); vec2 q = (gl_FragCoord.xy - .5*R)/unit, a = q, b = q, s = vec2(w, 1.);
  vec3 rd = normalize(vec3((q - AT*s)*FOV, -1.)); rd = vec3(rd.x, rd.y*cos(TILT) - rd.z*sin(TILT), rd.z*cos(TILT) + rd.y*sin(TILT)); float h = dot(vec3(0,0,FAR), rd), d = h*h - FAR*FAR + 1.;
  if (d > 0.) { vec3 m = M*(vec3(0,0,FAR) + rd*(-h - sqrt(d))); float limb = smoothstep(0., .02, d); a = mix(q, back(m, q, FAR1, FOV1, TILT1, AT1*s, M1), limb); b = mix(q, back(m, q, FAR2, FOV2, TILT2, AT2*s, M2), limb); }
  vec2 k = unit/(R*OVER); vec3 c = mix(texture(one, a*k + .5).rgb, texture(two, b*k + .5).rgb, MIX);
  O = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + T)*43758.5453) - .5)/255., 1.);
}`;
  let gl = null, canvas = null, at = {}, to = {}, scene = null, slide = null, ready = 0, failed = false, flown = 0, last = 0;
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k, RAD = Math.PI / 180;
  // The settlements, all in the south, one after another along the way north: degrees north, degrees east
  const TOWNS = [[-64, 2], [-47, -5], [-30, 4]].map(([lat, lon], n) => {
    const c = [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)], X = norm([c[2], 0, -c[0]]), Y = [c[1] * X[2] - c[2] * X[1], c[2] * X[0] - c[0] * X[2], c[0] * X[1] - c[1] * X[0]];
    let seed = 71 + n * 37; const any = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, put = [[0, 0, 0.0185]];
    for (let i = 1; i < 13; i++) { const [px, py, pr] = put[(i - 1) >> 1]; let spot = null; for (let k = 0; k < 400 && !spot; k++) { const r = 0.006 + 0.0075 * any() ** 1.4, a = any() * Math.PI * 2, d = pr + r + 0.007 + 0.012 * any() + k * 0.00006, x = px + Math.cos(a) * d * 1.15, y = py + Math.sin(a) * d * 0.85; if (Math.hypot(x, y) < 0.066 && put.every(([ox, oy, or]) => Math.hypot(ox - x, oy - y) > or + r + 0.004)) spot = [x, y, r]; } put.push(spot || [px, py + pr + 0.012, 0.005]); }
    return { at: c, domes: put.map(([x, y, r]) => [...norm(c.map((v, i) => v + X[i] * x + Y[i] * y)).map((v) => v * (1 - r * 0.10)), r]) };
  });
  // How far round we are at each moment: slow while low, so the whole lap still closes
  const LAP = 2200, LOW = 0.00088, near = (s) => ease(0.02, 0.16, s) * (1 - ease(0.62, 0.86, s)), WAY = (() => { const N = 900; let low = 0; for (let i = 0; i < N; i++) low += near((i + 0.5) / N) / N; const high = (Math.PI * 2 / LAP - LOW * low) / (1 - low), way = [0]; for (let i = 0; i < N; i++) { const k = near((i + 0.5) / N); way.push(way[i] + (LOW * k + high * (1 - k)) * LAP / N); } return way; })(), along = (s) => { const x = s * 900, i = Math.min(899, Math.floor(x)); return mix(WAY[i], WAY[i + 1], x - i); };
  const load = () => {
    if (canvas || failed) return; canvas = document.createElement('canvas'); gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) { failed = true; return; }
    const build = (code, names) => { const p = gl.createProgram(), where = {}; for (const [t, x] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }'], [gl.FRAGMENT_SHADER, code]]) { const k = gl.createShader(t); gl.shaderSource(k, x); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS)) { console.error('moon', gl.getShaderInfoLog(k)); failed = true; return []; } gl.attachShader(p, k); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); for (const n of names) where[n] = gl.getUniformLocation(p, n); return [p, where]; };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    [slide, to] = build(SLIDE, ['R', 'AT', 'AT1', 'AT2', 'FAR', 'FOV', 'TILT', 'FAR1', 'FOV1', 'TILT1', 'FAR2', 'FOV2', 'TILT2', 'MIX', 'OVER', 'T', 'M', 'M1', 'M2', 'one', 'two']); if (failed) return;
    [scene, at] = build(SPACE, ['R', 'LEAN', 'HOME', 'T', 'AT', 'FAR', 'FOV', 'TILT', 'NEAR', 'SIZE', 'DAYS', 'OVER', 'M', 'SUN', 'C', 'D', 'skin', 'relief', 'land', 'sky']); if (failed) return;
    gl.uniform3fv(at.C, TOWNS.flatMap((t) => t.at)); gl.uniform4fv(at.D, TOWNS.flatMap((t) => t.domes.flat()));
    const soft = gl.getExtension('EXT_texture_filter_anisotropic');
    ['img/moon-map.jpg', 'img/moon-relief.jpg', 'img/earth.jpg', 'img/earth-sky.jpg'].forEach((src, i) => { const pic = new Image(); pic.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (soft) gl.texParameterf(gl.TEXTURE_2D, soft.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.useProgram(scene); gl.uniform1i(at[['skin', 'relief', 'land', 'sky'][i]], i); ready++; }; pic.onerror = () => { failed = true; }; pic.src = (window.PICTURES && window.PICTURES[src]) || src; });
  };
  // Where the camera is at one moment of the lap. The lap begins with the first settlement ahead of us
  const camera = (when) => {
    const s = (((0.20 + when / LAP) % 1) + 1) % 1, k = near(s), far = mix(4.2, 1.22, k), fov = mix(0.5, 0.74, k), sky = mix(0.9, 0.27, k), tilt = k * (Math.asin(1 / far) - Math.atan(fov * sky)), lat = -78 * RAD + along(s) - along(0.20);
    return { when, k, far, fov, tilt, lat, at: [0.17 * (1 - k), -0.055 * (1 - k)], sun: norm([mix(-0.80, -0.92, k), mix(0.34, 0.22, k), mix(0.46, 0.33, k)]), M: [1, 0, 0, 0, Math.cos(lat), -Math.sin(lat), 0, Math.sin(lat), Math.cos(lat)] };
  };
  // Finished pictures are a little wider than the screen, so that sliding never shows an edge
  const OVER = 1.05, EVERY = 4, TILES = [8, 6], shelf = []; let size = '';
  const picture = (w, h) => { const tex = gl.createTexture(), box = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, box); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, box, w, h, done: 0, n: null, cam: null }; };
  const begin = (p, n) => { p.n = n; p.done = 0; p.cam = camera(n * EVERY); };
  // Paints a picture up to the given number of tiles
  const paint = (p, upTo) => {
    if (p.done >= upTo) return; const { cam: c, w, h } = p, k = c.k; gl.useProgram(scene); gl.bindFramebuffer(gl.FRAMEBUFFER, p.box); gl.viewport(0, 0, w, h);
    gl.uniform2f(at.R, w, h); gl.uniform1f(at.OVER, OVER); gl.uniform2f(at.LEAN, 0, -c.lat * 2.2); gl.uniform2f(at.AT, ...c.at); gl.uniform2f(at.HOME, mix(-0.30, 0.155, k), mix(0.335, 0.378, k)); gl.uniform1f(at.DAYS, -0.135 - c.when / 20000);
    // The Earth is to scale: its radius over its distance, through this camera
    gl.uniform1f(at.SIZE, 6371 / 384400 / c.fov); gl.uniform1f(at.FAR, c.far); gl.uniform1f(at.FOV, c.fov); gl.uniform1f(at.TILT, c.tilt); gl.uniform1f(at.NEAR, k); gl.uniformMatrix3fv(at.M, false, c.M); gl.uniform3f(at.SUN, ...c.sun); gl.uniform1f(at.T, (c.when * 0.6) % 1000);
    gl.enable(gl.SCISSOR_TEST); for (; p.done < upTo; p.done++) { const i = p.done % TILES[0], j = Math.floor(p.done / TILES[0]), x = Math.floor(w * i / TILES[0]), y = Math.floor(h * j / TILES[1]); gl.scissor(x, y, Math.floor(w * (i + 1) / TILES[0]) - x, Math.floor(h * (j + 1) / TILES[1]) - y); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.SCISSOR_TEST);
  };
  return {
    get broken() { return failed; },
    show(yes) { if (yes) load(); },
    // For looking at one moment of the lap
    skip(seconds) { flown += seconds; },
    // Paints the next moment and hands over the picture, or nothing while the map is still loading
    render(w, h, calm) {
      if (failed || ready < 4) return null; const t = performance.now() / 1000, dt = last ? Math.min(1, t - last) : 0.03; last = t; if (!calm) flown += dt;
      const all = TILES[0] * TILES[1], bw = Math.round(w * OVER * 1.14), bh = Math.round(h * OVER * 1.14), n = Math.floor(flown / EVERY), part = flown / EVERY - n;
      if (size !== `${bw} ${bh}`) { size = `${bw} ${bh}`; for (const p of shelf.splice(0)) { gl.deleteTexture(p.tex); gl.deleteFramebuffer(p.box); } for (let i = 0; i < 3; i++) shelf.push(picture(bw, bh)); }
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const of = (m) => { let p = shelf.find((x) => x.n === m); if (!p) { p = shelf.find((x) => x.n === null || x.n < n || x.n > n + 2); begin(p, m); } return p; };
      const one = of(n), two = of(n + 1); paint(one, all); paint(two, all); if (!calm) paint(of(n + 2), Math.min(all, Math.ceil(all * part * 1.08)));
      const c = camera(flown); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(slide); gl.viewport(0, 0, w, h); gl.uniform2f(to.R, w, h); gl.uniform1f(to.OVER, OVER); gl.uniform1f(to.MIX, part * part * (3 - 2 * part)); gl.uniform1f(to.T, calm ? 1 : t % 10);
      [[c, ''], [one.cam, '1'], [two.cam, '2']].forEach(([k, e]) => { gl.uniform2f(to['AT' + e], ...k.at); gl.uniform1f(to['FAR' + e], k.far); gl.uniform1f(to['FOV' + e], k.fov); gl.uniform1f(to['TILT' + e], k.tilt); gl.uniformMatrix3fv(to['M' + e], false, k.M); });
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, one.tex); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, two.tex); gl.uniform1i(to.one, 4); gl.uniform1i(to.two, 5); gl.drawArrays(gl.TRIANGLES, 0, 3); return canvas;
    }
  };
})();
