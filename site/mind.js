// Neura's living pictures: the mood orb, the wallpaper, the dreams and the body views.
// One hidden WebGL canvas draws everything; each visible <canvas> gets a copy of the part it needs.
const Mind = (() => {
  const NOISE = `
precision highp float;
uniform vec2 R; uniform float T;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return .5*ns(p) + .27*ns(p*2.1+7.) + .15*ns(p*4.3+19.) + .08*ns(p*8.7+31.); }
vec3 show(vec3 c){ c = c*(1.+c*.12)/(1.+c*.22); return pow(clamp(c,0.,1.), vec3(1./2.2)); }
`;
  // Slow folds of light, coloured by how the system answers your mood.
  const WALL = NOISE + `
uniform vec3 A, B, C, D;
// Noise together with its own slope. Taking the slope from two neighbouring samples drew a fine line wherever the grid behind the noise changes cell.
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.), v = 30.*f*f*(f*(f-2.)+1.);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return vec3(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), v.x*mix(b-a, d-c, u.y), v.y*mix(c-a, d-b, u.x)); }
// Height in x, slope in yz
vec3 silk(vec2 p){ vec3 qx = nd(p*.9 + vec2(4. + T*.021, 0.)), qy = nd(p*.9 + vec2(9.2, 1.3 - T*.017)); vec2 gx = qx.yz*.9, gy = qy.yz*.9;
  vec3 r = nd(p*.7 + 2.4*vec2(qx.x,qy.x) + 3.); vec2 gr = r.y*(vec2(.7,0.) + 2.4*gx) + r.z*(vec2(0.,.7) + 2.4*gy);
  float a = 5.2*r.x + 2.6*qx.x + p.x*1.1, b = 11.*r.x + 4.*qy.x, c = 26.*r.x + 7.*qx.x;
  return vec3(.5*sin(a) + .2*sin(b) + .035*sin(c), .5*cos(a)*(5.2*gr + 2.6*gx + vec2(1.1,0.)) + .2*cos(b)*(11.*gr + 4.*gy) + .035*cos(c)*(26.*gr + 7.*gx)); }
void main(){
  vec2 u = (gl_FragCoord.xy - .5*R)/R.y; u.y = -u.y; u *= 1.05;
  vec2 p = vec2(u.x*.86 + u.y*.5, (-u.x*.5 + u.y*.86)*1.5) + 2.;
  vec3 fold = silk(p); float h = fold.x; vec3 n = normalize(vec3(-fold.yz*.32, 1.));
  float d = max(dot(n, normalize(vec3(-.55,-.6,.62))),0.), d2 = max(dot(n, normalize(vec3(.7,.35,.45))),0.);
  float sp = pow(max(dot(n, normalize(vec3(-.55,-.6,1.62))),0.), 26.);
  float t = ns(u*.8 + 5. + T*.01);
  vec3 base = mix(B, C, smoothstep(.3,.8,t + .18*h));
  base = mix(base, D, .6*smoothstep(.45,.85, ns(u*1.1 + 21. - T*.012)));
  vec3 c = mix(A, base, clamp(.12 + d,0.,1.)) + base*.26*d2 + C*.4*sp;
  c *= .84 + .3*smoothstep(-.7,.6,h);
  gl_FragColor = vec4(show(c) + (hash(gl_FragCoord.xy)-.5)*.012, 1.);
}`;
  // The mood itself: a glass sphere with currents of colour inside, beating with the heart.
  const ORB = NOISE + `
uniform vec3 A, B, C, D; uniform float E, H;
void main(){
  vec2 u = (gl_FragCoord.xy*2. - R)/R.y; u *= 1.27 - .075*H; float r = length(u);
  float z = sqrt(max(0., 1. - r*r)); vec2 q = u/(.55 + .85*z); float t = T*(.35 + .55*E);
  vec2 w = vec2(ns(q*1.5 + vec2(t*.6, 3.)), ns(q*1.5 + vec2(8., -t*.5)));
  float a = ns(q*1.1 + 2.6*w + t*.25), b = ns(q*1.7 - 2.2*w - t*.3 + 11.);
  vec3 c = mix(A, B, smoothstep(.25,.7,a)); c = mix(c, C, smoothstep(.5,.86,b)); c = mix(c, D, smoothstep(.58,.92, ns(q*1.3 + 3.*w.yx + 23. + t*.2)));
  float l1 = q.y + .42*sin(q.x*1.9 + t*1.4 + 3.*w.x), l2 = q.y*.9 - .38*sin(q.x*2.3 - t*1.1 + 3.*w.y);
  float lum = smoothstep(0., .25, max(C.r, max(C.g, C.b))); c += (C*.75 + .25*lum)*(exp(-abs(l1)*(9. - 3.*E))*.75 + exp(-abs(l2)*10.)*.5)*(.55 + .5*E + .25*H)*z;
  c += pow(1.-z, 3.)*mix(C, vec3(1.), .45)*.75*mix(.34, 1., lum);
  c += pow(max(0., 1. - length(u - vec2(-.34,.5))*1.5), 3.)*.55*mix(.42, 1., lum);
  c *= .8 + .35*z;
  float m = smoothstep(1., .975, r), g = exp(-max(r-1.,0.)*9.)*.38*(1.-m)*smoothstep(1.24,1.02,r);
  gl_FragColor = vec4(show(c)*m + show(B)*g, m + g);
}`;
  // The same sphere, as large as the lungs are full
  const LUNGS = ORB.replace('uniform float E, H;', 'uniform float E, LUNG; float H;').replace('u *= 1.27 - .075*H;', 'H = 0.; u *= mix(2.2, 1.2, LUNG);');
  // Two people in one sphere: the same currents run through both halves, and only the colour changes at the seam
  const DUO = ORB.replace('uniform vec3 A, B, C, D; uniform float E, H;', 'uniform vec3 A1, B1, C1, D1, A2, B2, C2, D2; uniform float E1, E2, H1, H2, SYNC; vec3 A, B, C, D; float E, H;')
    // Each half swells with its own heart, and the outline eases from one to the other
    .replace('u *= 1.27 - .075*H;', 'H = mix(H1, H2, smoothstep(-.45, .45, u.x - .3*sin(u.y*2.5 + T*.16)*.5)); u *= 1.27 - .085*H;')
    .replace('vec2 q = u/(.55 + .85*z); float t = T*(.35 + .55*E);', `float seam = u.x - (.30 - .12*SYNC)*sin(u.y*2.5 + T*.16)*(.35 + .65*z) - .05*sin(u.y*5.3 - T*.27)*z, soft = .035 + .05*SYNC + .75*smoothstep(.94, 1.12, r), side = smoothstep(-soft, soft, seam);
  A = mix(A1, A2, side); B = mix(B1, B2, side); C = mix(C1, C2, side); D = mix(D1, D2, side); E = mix(E1, E2, side); H = mix(H1, H2, side); vec2 q = u/(.55 + .85*z); float t = T*(.35 + .275*(E1 + E2));`)
    .replace('c *= .8 + .35*z;', `c *= .8 + .35*z; c = c*(1. - .30*exp(-pow((seam - .045)/.05, 2.))*z) + (.35 + .65*mix(C1, C2, .5))*exp(-pow(seam/.017, 2.))*.62*(.25 + .75*z);`);
  const DREAM = (scene) => NOISE + `
#define SCENE ${scene}
uniform float K, EDGE; uniform vec3 PAPER, MIST;
float box(vec3 p, vec3 b){ vec3 q = abs(p)-b; return length(max(q,0.)) + min(max(q.x,max(q.y,q.z)),0.); }
float ell(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.)/b; }
float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h) - k*h*(1.-h); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c,-s,s,c); }
vec3 glow;
#if SCENE == 0
float ter(vec2 p){ float w = ns(p*.055)*7.; float d = 1.-abs(sin(p.x*.15 + p.y*.07 + w*.5)); return pow(d,1.5)*2.1 + ns(p*.028+4.)*4.; }
vec3 wc(){ return vec3(0., 10.2 + .7*sin(T*.32), T*1.3 + 6.); }
float whale(vec3 p){ p -= wc(); p.y -= .34*sin(p.z*.42 + T*1.15)*smoothstep(3.,-7.,p.z); 
  float d = ell(p - vec3(0.,0.,.6), vec3(1.45,1.3,4.3)); d = smin(d, ell(p-vec3(0.,-.28,2.6), vec3(1.15,.95,2.6)), .5);
  float k = clamp((-p.z-2.)/5.4,0.,1.); d = smin(d, length(p - vec3(0.,.1*k,-2.-5.4*k)) - mix(1.,.2,k), .7);
  vec3 f = p - vec3(0.,.15,-7.7); f.z += abs(f.x)*.5; d = smin(d, ell(f, vec3(2.1,.13,.62)), .25);
  vec3 a = p; a.x = abs(a.x); a -= vec3(1.15,-.7,1.5); a.xy *= rot(.95 + .2*sin(T*.9)); a.x -= 1.1; a.z += a.x*.95; return smin(d, ell(a, vec3(1.75,.12,.5)), .22); }
vec2 map(vec3 p){ float g = (p.y - ter(p.xz))*.62, w = p.y > 4.5 ? whale(p) : 9.; return g < w ? vec2(g,1.) : vec2(w,2.); }
#elif SCENE == 1
vec2 map(vec3 p){ vec2 s = vec2(7.,9.), c = floor(p.xz/s); vec3 q = p; q.xz = mod(p.xz,s) - .5*s; float h = hash(c + 3.);
  q.x += (h-.5)*2.; q.xz *= rot((h-.5)*1.5); if (h < .3 || abs(c.x+.5) < .6 && h < .5) return vec2(2.2, 0.);
  q.y -= 2. + .05*sin(T*.7 + h*20.);
  float d = max(box(q, vec3(1.05,2.1,.1)), -box(q + vec3(0.,.12,0.), vec3(.84,1.98,.4)));
  vec3 o = q + vec3(.84,.12,0.); o.xz *= rot(-1.1 - .5*sin(T*.25 + h*30.)); d = min(d, box(o - vec3(.8,0.,0.), vec3(.8,1.95,.035)));
  if (h > .56) glow += vec3(1.,.55,.22)*.007/(.05 + dot(q*vec3(1.1,.55,1.1), q*vec3(1.1,.55,1.1)));
  return vec2(min(d, 2.4), 3.); }
#elif SCENE == 2
vec3 stepAt(float k, float z){ float far = smoothstep(7.,21., k*.9 - z); return vec3(2.*sin(k*.2), k*.4 - far*far*9. + .05*sin(T + k), k*.9); }
vec2 map(vec3 p){ float z = T*.9, d = 9.; float k0 = floor(p.z/.9 + .5);
  for (int j = -1; j < 2; j++) d = min(d, box(p - stepAt(k0 + float(j), z), vec3(1.5,.07,.34)) - .035);
  float y = z/.9*.4; float s = min(length(p - vec3(-10.,y+9.,z+30.)) - 4.2, length(p - vec3(9.,y+3.5,z+21.)) - 1.5); s = min(s, length(p - vec3(5.5,y+13.,z+38.)) - 2.4);
  return d < s ? vec2(d*.8, 4.) : vec2(s, 5.); }
#elif SCENE == 5
vec2 map(vec3 p){ return vec2(6., 0.); }
#elif SCENE == 4
float ter(vec2 p){ float flat1 = smoothstep(9.,24., length(p - vec2(-1.,24.))); float far = smoothstep(34.,62.,p.y); return (ns(p*.13)*1.9 + ns(p*.45)*.35)*mix(.12,1.,flat1) + far*(ns(p*.06+3.)*13. + ns(p*.19)*3.5) - 1.; }
vec3 DC(){ return vec3(-1.5, -.85, 27.); }
float pod(vec3 p, vec3 c, float r){ c.y = ter(c.xz) - .1; return ell(p-c, vec3(r, r*.62, r)); }
vec2 map(vec3 p){ float g = (p.y - ter(p.xz))*.6; float d = length(p - DC()) - 6.4;
  float q = min(pod(p, vec3(8.2,0.,23.5), 1.9), pod(p, vec3(11.8,0.,27.), 1.5)); q = min(q, pod(p, vec3(-10.4,0.,22.4), 1.7)); q = min(q, pod(p, vec3(6.2,0.,18.2), 1.15)); q = min(q, pod(p, vec3(-7.4,0.,17.4), .95)); q = min(q, pod(p, vec3(-14.,0.,28.), 2.));
  vec3 m = p - vec3(9.6, ter(vec2(9.6,31.)), 31.); q = min(q, max(length(m.xz) - .07, abs(m.y-3.6)-3.6)); 
  vec3 l = p; float z = clamp(floor(l.z/2.6+.5), 3., 8.)*2.6; float x = .9*sin(z*.16) - .4; for (int i = 0; i < 2; i++) { vec3 b = p - vec3(x + (float(i)*2.-1.)*1.05, ter(vec2(x,z)) + .3, z); float e = length(b) - .055; glow += vec3(1.,.62,.28)*.0022/(.012 + e*e); q = min(q, max(e,.02)); }
  return d < g && d < q ? vec2(d, 9.) : g < q ? vec2(g, 10.) : vec2(q, 11.); }
#else
float ter(vec2 p){ return ns(p*.11)*2.4 + ns(p*.5)*.25; }
vec2 map(vec3 p){ float g = (p.y - ter(p.xz))*.7; vec2 c = floor(p.xz/3.6); vec3 q = p; q.xz = mod(p.xz,3.6) - 1.8; float h = hash(c + 9.), h2 = hash(c + 41.);
  q.xz -= (vec2(h,h2)-.5)*1.7; float y = 1.6 + mod(h*11. + T*(.22 + .2*h2), 11.); q.y -= y; float l = ell(q, vec3(.25,.34,.25));
  glow += vec3(1.,.52,.16)*exp(-max(l,0.)*2.4)*.034; l = min(l, 1.3);
  vec3 b = p - vec3(1.5, ter(vec2(1.5,31.)) + 1., 31.); float r = max(box(b, vec3(2.1,1.3,1.6)), -9.); vec3 f = b - vec3(0.,1.25,0.); r = min(r, max(max(abs(f.x)*.62 + f.y*.8 - 1.1, -f.y), abs(f.z)-1.85));
  vec2 m = g < l ? vec2(g,6.) : vec2(l,7.); return r < m.x ? vec2(r,8.) : m; }
#endif
vec3 nor(vec3 p){ vec2 e = vec2(.012,0.); float d = map(p).x; return normalize(vec3(map(p+e.xyy).x-d, map(p+e.yxy).x-d, map(p+e.yyx).x-d)); }
vec3 sky(vec3 d){
#if SCENE == 0
  vec3 s = normalize(vec3(-.75,.16,.62)); float k = max(dot(d,s),0.); return mix(vec3(.95,.42,.2), vec3(.13,.18,.42), pow(clamp(d.y*1.5+.06,0.,1.),.6)) + vec3(1.,.55,.25)*(pow(k,5.)*.35 + pow(k,400.)*2.) + .1*fbm(d.xz/(abs(d.y)+.2)*1.6)*vec3(1.,.5,.4);
#elif SCENE == 1
  vec3 m = normalize(vec3(.28,.34,1.)); float k = dot(d,m); vec3 c = mix(vec3(.36,.2,.22), vec3(.012,.035,.09), pow(clamp(d.y*1.7+.03,0.,1.),.5));
  c += vec3(.9,.93,1.)*(smoothstep(.9868,.9874,k)*(.75 + .3*fbm(d.xy*24.)) + pow(max(k,0.),40.)*.22); vec2 g = floor(d.xy/max(d.z,.2)*130.); return c + step(.9965, hash(g))*max(d.y,0.)*1.3;
#elif SCENE == 2
  float c = fbm(d.xz/(abs(d.y)+.32)*1.3 + T*.02); return mix(mix(vec3(.98,.42,.36), vec3(.09,.25,.72), smoothstep(-.18,.5,d.y)), vec3(1.,.86,.8), smoothstep(.42,.72,c)*.8);
#elif SCENE == 5
  float c = fbm(d.xz/(abs(d.y)+.2)*.9 + T*.01); return mix(mix(vec3(.62,.8,.92), vec3(.07,.27,.62), pow(clamp(d.y*1.5,0.,1.),.6)), vec3(1.), smoothstep(.42,.75,c)*.75) + vec3(1.,.9,.7)*pow(max(dot(d,normalize(vec3(-.35,.3,1.))),0.),60.)*.8;
#elif SCENE == 4
  vec3 s = normalize(vec3(.5,.262,1.)); float k = max(dot(d,s),0.); vec3 c = mix(vec3(.46,.23,.13), vec3(.045,.03,.045), pow(clamp(d.y*1.55+.04,0.,1.),.62)); c = mix(c, vec3(.2,.42,.68), pow(k,14.)*.85); c += vec3(.75,.9,1.)*(pow(k,90.)*.5 + smoothstep(.99955,.9997,k)*3.);
  vec2 g = d.xy/max(d.z,.2); c += vec3(.7,.85,1.)*smoothstep(.006,.0,length(g - vec2(-.33,.43)))*2.5; return c + step(.9975, hash(floor(g*130.)))*smoothstep(.12,.5,d.y)*.6;
#else
  return mix(vec3(.05,.13,.17), vec3(.008,.02,.06), pow(clamp(d.y*1.6,0.,1.),.5)) + step(.996, hash(floor(d.xy/max(d.z,.2)*120.)))*max(d.y,0.)*.9;
#endif
}
vec3 shade(vec3 p, vec3 d, float m, float t){ vec3 n = nor(p), c;
#if SCENE == 0
  vec3 s = normalize(vec3(-.75,.3,.62)); float l = max(dot(n,s),0.);
  if (m < 1.5) { vec3 k = p; float sh = 1.; float q = whale(p + s*(8.-p.y)/s.y*.0 + vec3(0.)); n.x += .1*sin(p.z*7. + p.x*2. + 5.*ns(p.xz*.4)); l = max(dot(normalize(n),s),0.); vec2 g = p.xz - wc().xz; sh = 1. - .55*smoothstep(5.,1., length(g*vec2(1.6,.55)));
    c = vec3(.95,.4,.16)*(l*1.15*sh + .1) + vec3(.12,.12,.3)*(.4 + .4*n.y); }
  else { vec3 k = p - wc(); float belly = smoothstep(.05,-.55, n.y); c = mix(vec3(.05,.09,.17), vec3(.62,.55,.55)*(.75 + .25*smoothstep(-.3,.3,sin(k.x*17.))), belly*smoothstep(-3.6,.4,k.z)*.85);
    c = c*(.35 + 1.3*l) + vec3(1.,.5,.25)*pow(1.-max(dot(n,-d),0.),3.)*.5 + vec3(.5,.2,.1)*max(-n.y,0.)*.25; }
#elif SCENE == 1
  c = vec3(.5,.5,.55)*(.12 + .8*max(dot(n, normalize(vec3(.28,.4,-.5))),0.)) + vec3(.2,.1,.08)*.4;
#elif SCENE == 2
  float l = max(dot(n, normalize(vec3(-.4,.8,-.35))),0.); c = m < 4.5 ? mix(vec3(.42,.16,.34), vec3(1.,.94,.86), l) : mix(vec3(.5,.35,.6), vec3(1.,.8,.62), l) + .25*pow(1.-max(dot(n,-d),0.),2.);
#elif SCENE == 5
  c = vec3(1.);
#elif SCENE == 4
  vec3 s = normalize(vec3(.5,.262,1.)); vec3 w = DC();
  if (m < 9.5) { vec3 q = p - w; float a = atan(q.x, -q.z), y = q.y; float tree = .7 + 1.7*ns(vec2(a*7.,2.)) + .7*ns(vec2(a*19.,8.)); vec3 air = mix(vec3(1.25,.72,.34), vec3(.55,.3,.2), smoothstep(0.,6.,y)); vec3 leaf = vec3(.05,.22,.07)*(.8 + 1.4*ns(vec2(a*34., y*7.))) + vec3(.35,.24,.06)*smoothstep(tree-.5,tree,y);
    c = mix(leaf, air, smoothstep(tree-.08, tree+.08, y)); if (y < .5) c = vec3(.42,.3,.16)*(.7+.6*ns(vec2(a*50.,1.))); float lon = abs(fract(a*2.55)-.5), lat = abs(fract(y*.62 + .5*floor(mod(a*2.55,2.)))-.5); c = mix(c, vec3(.12,.1,.1), .75*max(smoothstep(.045,.02,.5-lon), smoothstep(.05,.02,.5-lat)));
    float fr = pow(1.-max(dot(n,-d),0.),3.); c = c*(1.-.6*fr) + sky(reflect(d,n))*(.18 + 1.1*fr); }
  else if (m < 10.5) { float l = max(dot(n,s),0.); vec2 z = p.xz - w.xz; float near = exp(-max(length(z)-6.4,0.)*.42); c = mix(vec3(.36,.13,.06), vec3(.5,.22,.11), ns(p.xz*1.7))*(.16 + .9*l + .1*n.y) + vec3(.9,.45,.17)*near*.42*max(n.y,0.); c *= .75 + .5*ns(p.xz*5.); float road = smoothstep(.95,.6,abs(p.x - (.9*sin(p.z*.16)-.4)))*step(p.z,21.); c = mix(c, vec3(.17,.1,.075), road*.6); }
  else { c = vec3(.42,.34,.3)*(.13 + .8*max(dot(n,s),0.)) + vec3(.8,.4,.16)*.07; if (n.y < .82 && n.z < .1 && fract(p.x*1.7) > .35 && fract(p.x*1.7) < .8 && abs(p.y-ter(p.xz)-.36) < .13) c = vec3(1.5,.82,.36); }
#else
  if (m < 6.5) c = vec3(.03,.11,.07)*(.4 + .8*n.y) * (.6 + .8*ns(p.xz*vec2(9.,3.))); else if (m < 7.5) c = vec3(1.6,.85,.32)*(.8 + .4*dot(n,-d)); else { vec3 b = p - vec3(1.5, ter(vec2(1.5,31.)) + 1., 31.); c = vec3(.05,.06,.08)*(.7 + .6*n.y); if (abs(abs(b.x)-1.) < .42 && abs(b.y-.1) < .5 && n.z < -.5) c = vec3(1.5,.8,.3); }
#endif
  return c; }
vec3 trace(vec3 o, vec3 d, float far, out float t, out float m){ t = .05; m = 0.;
  for (int i = 0; i < ${scene === 4 ? 170 : 96}; i++) { vec2 h = map(o + d*t); if (h.x < .0016*t + .001) { m = h.y; break; } t += h.x; if (t > far) break; }
  return m > .5 ? shade(o + d*t, d, m, t) : sky(d); }
void main(){
  vec2 uv = gl_FragCoord.xy/R, id = uv; float k = K*K*(3.-2.*K);
  // While it is being rebuilt, the dream is a few coarse pieces that sharpen into a picture.
  float cells = mix(10., 260., k*k*k); if (K < .995) { vec2 g = vec2(cells*R.x/R.y, cells); id = (floor(uv*g)+.5)/g; }
  uv = mix(id, uv, smoothstep(.75,1.,K)); uv += (vec2(ns(uv*4.+T*.3), ns(uv*4.+9.-T*.25))-.5)*(.012 + .22*(1.-k));
  vec2 u = (uv*2.-1.)*vec2(R.x/R.y,1.); vec3 o, look; glow = vec3(0.); float far = 90.;
#if SCENE == 0
  float a = -.9 + T*.034; vec3 w = wc(); o = w + vec3(15.*cos(a), -5.2 + 1.2*sin(T*.1), 15.*sin(a)); o.y = max(o.y, ter(o.xz) + 1.2); look = w + vec3(0.,-1.1,0.);
#elif SCENE == 5
  o = vec3(0., 2.1 + .1*sin(T*.6), T*.5); look = o + vec3(-.12,.06,1.); far = 70.;
#elif SCENE == 4
  o = vec3(3.4*sin(T*.035) + .6, 0., 1.5 + 2.2*sin(T*.028)); o.y = ter(o.xz) + 3.1; look = vec3(1.9, 2.5, 27.); far = 95.;
#elif SCENE == 1
  o = vec3(.3*sin(T*.2), 1.75 + .12*sin(T*.6), T*1.15); look = o + vec3(.35*sin(T*.11), .1, 1.); far = 70.;
#elif SCENE == 2
  float z = T*.9, s = z/.9; o = vec3(2.*sin(s*.2), s*.4 + 1.75 + .04*sin(T*5.), z); look = o + vec3(2.*sin((s+7.)*.2)-o.x, 1.5, 6.); far = 60.;
#else
  o = vec3(.6*sin(T*.1), 0., T*.32); o.y = ter(o.xz) + 1.7; look = o + vec3(.25*sin(T*.13)+.05, .2, 1.); far = 60.;
#endif
  vec3 f = normalize(look-o), r = normalize(cross(vec3(0.,1.,0.),f)), d = normalize(f*1.55 + r*u.x + cross(f,r)*u.y); float t, m; vec3 c;
#if SCENE == 1 || SCENE == 5
  float tw = d.y < -.001 ? -o.y/d.y : 1e4; c = trace(o, d, min(far,tw), t, m);
  if (m < .5 && tw < 1e3) { vec3 p = o + d*tw; float q = .09/(1.+tw*.05); vec3 n = normalize(vec3((ns(p.xz*1.6+T*.35)-.5)*q, 1., (ns(p.xz*1.6+30.-T*.3)-.5)*q)); vec3 e = reflect(d,n); e.y = abs(e.y); float t2, m2; vec3 g0 = glow; c = trace(p, e, 42., t2, m2); glow = g0 + (glow-g0)*.7; c = c*(.45 + .5*pow(1.-max(-d.y,0.),4.)) + vec3(.004,.02,.035); t = tw; }
  c = mix(c, sky(normalize(vec3(d.x,.02,d.z))), 1.-exp(-t*t*.0004)*step(t,69.) - step(69.,t)*(d.y > 0. ? 1. : 0.)*1.*0.);
  if (m < .5 && d.y > 0.) c = sky(d);
#else
  c = trace(o, d, far, t, m); if (m > .5) c = mix(c, sky(normalize(vec3(d.x, max(d.y,.03), d.z))), 1.-exp(-pow(t*${scene === 0 ? '.017' : scene === 2 ? '.019' : scene === 4 ? '.0135' : '.024'}, 2.)));
#endif
  c += glow; c = show(c); c = mix(c, vec3(dot(c,vec3(.33))), .25*(1.-k));
  float veil = step(hash(floor(id*97.)+floor(T*3.)*.0), K*1.25 + .08); c = mix(MIST, c, max(veil, smoothstep(.9,1.,K)));
  vec2 b = min(gl_FragCoord.xy/R, 1.-gl_FragCoord.xy/R)*vec2(R.x/R.y,1.); float rim = min(b.x,b.y) - .10*fbm(gl_FragCoord.xy/R.y*4.5 + T*.12);
  c = mix(PAPER, c, mix(1., smoothstep(-.015,.075,rim), EDGE)); gl_FragColor = vec4(c + (hash(gl_FragCoord.xy+T)-.5)*.02, 1.);
}`;

  const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const lab = document.createElement('canvas'), gl = lab.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), kit = {};
  lab.width = 960; lab.height = 600;
  const program = (name, source) => {
    if (kit[name] !== undefined) return kit[name];
    const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(name, gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }')); gl.attachShader(p, make(gl.FRAGMENT_SHADER, source)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return (kit[name] = null);
    const at = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); }
    return (kit[name] = { p, at, a: gl.getAttribLocation(p, 'a') });
  };
  if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); }
  const paint = (name, source, w, h, values) => {
    const k = gl && program(name, source); if (!k) return false;
    gl.viewport(0, 0, w, h); gl.useProgram(k.p); gl.enableVertexAttribArray(k.a); gl.vertexAttribPointer(k.a, 2, gl.FLOAT, false, 0, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(k.at.R, w, h); for (const [n, v] of Object.entries(values)) if (k.at[n]) Array.isArray(v) ? gl.uniform3f(k.at[n], ...v) : gl.uniform1f(k.at[n], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  };

  const seats = new Map(); // key -> { kind, el, on }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = ['A', 'B', 'C', 'D'];
  const now = { orb: null, wall: null, energy: 0.5, bpm: 62, waves: [0.3, 0.3, 0.3, 0.3, 0.3] };
  let goal = null, clock = 0, wallClock = 0, beat = 0, last = 0, frame = 0, homeWait = 0, lunar = false, dreamSize = 1, moonSize = 1, moonSlow = 0.02, slow = 0, dark = 0, night = 0; const lungs = { rate: 15, turn: 0, full: 0.3, fn: null, calm: 0, to: 0, rest: ['#0d7f8a', '#3fc4b6', '#c9f4e6', '#7fbdf5'].map(lin) }, mate = { goal: null, now: null, energy: 0.3, to: 0.3, sync: 0.5, close: 0.5, bpm: 60, pace: 60, beat: 0.4 };
  const dream = { scene: 0, t: 0, clarity: 0, playing: false, length: 48 };
  const ease = (a, b, k) => a + (b - a) * k;
  const seat = (kind) => [...seats.values()].filter((s) => s.kind === kind && s.on);
  const fit = (s) => {
    const box = s.el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1) * (s.kind === 'house3d' && window.House3D ? House3D.quality : 1), w = Math.max(1, Math.round(box.width * d)), h = Math.max(1, Math.round(box.height * d));
    if (Math.abs(s.el.width - w) > 1 || Math.abs(s.el.height - h) > 1) { s.el.width = w; s.el.height = h; s.fresh = true; }
    s.on = box.width > 0 && (s.el.checkVisibility ? s.el.checkVisibility({ visibilityProperty: true }) : true);
  };
  const copy = (s, w, h) => { const c = s.el.getContext('2d'); c.clearRect(0, 0, s.el.width, s.el.height); c.imageSmoothingQuality = 'high'; const k = Math.max(s.el.width / w, s.el.height / h), sw = s.el.width / k, sh = s.el.height / k; c.drawImage(lab, (w - sw) / 2, lab.height - h + (h - sh) / 2, sw, sh, 0, 0, s.el.width, s.el.height); };

  // ---------- body: a figure made of points
  const figure = (() => {
    const parts = [[0, 1.62, 0.01, 0.078, 0.112, 0.092], [0, 1.27, 0, 0.175, 0.19, 0.105], [0, 1.05, 0, 0.138, 0.17, 0.092], [0, 0.91, 0, 0.165, 0.115, 0.105]].map((p) => ({ ell: p }));
    const limb = (a, b, r, q) => { for (const s of [-1, 1]) parts.push({ a: [a[0] * s, a[1], a[2]], b: [b[0] * s, b[1], b[2]], r, q }); };
    parts.push({ a: [0, 1.42, 0], b: [0, 1.53, 0], r: 0.05, q: 0.045 });
    limb([0.17, 1.38, 0], [0.265, 1.12, 0], 0.056, 0.04); limb([0.265, 1.12, 0], [0.31, 0.87, 0.04], 0.038, 0.025); limb([0.31, 0.87, 0.04], [0.32, 0.77, 0.055], 0.03, 0.018);
    limb([0.085, 0.87, 0], [0.1, 0.49, 0.01], 0.083, 0.052); limb([0.1, 0.49, 0.01], [0.105, 0.09, -0.01], 0.055, 0.032); limb([0.105, 0.05, -0.02], [0.118, 0.035, 0.12], 0.036, 0.026);
    limb([0.035, 1.475, -0.008], [0.158, 1.392, -0.004], 0.042, 0.052);
    const dist = (p, o) => {
      if (o.ell) { const [x, y, z, a, b, c] = o.ell, u = [p[0] - x, p[1] - y, p[2] - z]; const k = Math.hypot(u[0] / a, u[1] / b, u[2] / c); return (k - 1) * Math.min(a, b, c); }
      const v = o.b.map((n, i) => n - o.a[i]), w = p.map((n, i) => n - o.a[i]), t = Math.max(0, Math.min(1, (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2))); return Math.hypot(...w.map((n, i) => n - v[i] * t)) - ease(o.r, o.q, t);
    };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const out = [];
    for (const o of parts) {
      const count = Math.round(o.ell ? 15000 * (o.ell[3] * o.ell[4] + o.ell[4] * o.ell[5]) : 7600 * (o.r + o.q) * Math.hypot(...o.b.map((n, i) => n - o.a[i])) * 1.6) + 24;
      for (let i = 0; i < count; i++) {
        const z = rnd() * 2 - 1, f = rnd() * 6.283, d = [Math.sqrt(1 - z * z) * Math.cos(f), z, Math.sqrt(1 - z * z) * Math.sin(f)]; let p, base;
        if (o.ell) p = [0, 1, 2].map((n) => o.ell[n] + d[n] * o.ell[n + 3]); else { const t = rnd(); base = [0, 1, 2].map((n) => ease(o.a[n], o.b[n], t)); if (rnd() < 0.9) { const v = o.b.map((n, i) => n - o.a[i]), l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, q = (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / l2, w = d.map((n, i) => n - v[i] * q), l = Math.hypot(...w) || 1; w.forEach((n, i) => { d[i] = n / l; }); } p = base.map((v, n) => v + d[n] * ease(o.r, o.q, t)); }
        if (parts.every((q) => q === o || dist(p, q) > -0.002)) { const c = o.ell ? o.ell.slice(0, 3) : base; out.push([...c, p[0] - c[0], p[1] - c[1], p[2] - c[2], parts.indexOf(o), Math.hypot(p[0] - 0.03, p[1] - 1.31, p[2] - 0.05)]); }
      }
    }
    // Ears, held by the head
    for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const f = rnd() * 6.283, q = 0.55 + 0.45 * rnd(), x = [s * (0.079 + 0.010 * q), -0.012 + 0.030 * q * Math.sin(f), -0.006 + 0.017 * q * Math.cos(f)]; out.push([0, 1.62, 0.01, ...x, 0, 9]); }
    return out;
  })();
  // Where a memory lives in the body: x, y, z and size
  const SPOTS = { wrist: [[0.315, 0.85, 0.045, 0.06]], chest: [[-0.07, 1.3, 0.06, 0.1], [0.08, 1.27, 0.06, 0.1]], legs: [[0.09, 0.7, 0.03, 0.11], [-0.09, 0.7, 0.03, 0.11]], head: [[0, 1.64, 0.04, 0.09]], bones: [[0.1, 0.5, 0.01, 0.08], [-0.1, 0.5, 0.01, 0.08], [0, 1.1, -0.04, 0.13]], heart: [[0.03, 1.31, 0.05, 0.09]] };
  const shape = { muscle: 43, fat: 19, height: 1.76, spot: null, seen: null, glow: 0 }, aim = { muscle: 43, fat: 19, height: 1.76 };
  const rgb = (c, a) => `rgba(${c.map((v) => Math.round(255 * Math.min(1, v) ** (1 / 2.2))).join()},${a})`;
  const drawBody = (s) => {
    const c = s.el.getContext('2d'), W = s.el.width, H = s.el.height, k = H / 1.86, a = clock * 0.35, ca = Math.cos(a), sa = Math.sin(a), wave = (beat % 1) * 1.9, dot = H / 420; c.clearRect(0, 0, W, H);
    const hot = rgb(mark(), 1), ink = `rgb(${tint3([36, 49, 63], [176, 200, 222]).map(Math.round)})`;
    // A child is not a small adult: the head is larger, the legs are shorter, the belly is rounder, and the arms and legs are softer
    const tall = shape.height / 1.76, young = Math.max(0, Math.min(1, (1 - tall) / 0.55)), grown = 1 - young, body = 1.732 * tall, crotch = body * ease(0.502, 0.375, young), chin = body * ease(0.871, 0.775, young), top = body - chin, rise = (chin - body * ease(0.045, 0.012, young) - crotch) / 0.56;
    const line = chin - body * ease(0.045, 0.012, young), up = (y) => (y < 0.87 ? (y / 0.87) * crotch : y < 1.43 ? crotch + ((y - 0.87) / 0.56) * (line - crotch) : y < 1.508 ? line + ((y - 1.43) / 0.078) * (chin - line) : chin + ((y - 1.508) / 0.224) * top);
    const limbs = Math.max(0.55, 1 + grown * ((shape.muscle - 43) * 0.034 + (shape.fat - 19) * 0.016)) * (1 + 0.30 * young), trunk = Math.max(0.6, 1 + grown * ((shape.muscle - 43) * 0.017 + (shape.fat - 19) * 0.04)), skull = top / 0.224;
    const put = (bx, by, bz, ox, oy, oz, part) => {
      // A skull: wide and deep above, narrowing to the chin, with rounder cheeks when young
      if (part === 0) { const q = oy / 0.112, jaw = q < 0 ? 1 - (0.30 - 0.16 * young) * q * q : 1 + 0.05 * q * (1 - q), back = oz < 0 && q > -0.4 ? 1.10 : q < -0.2 ? 1 + 0.05 * (1 - young) : 1; return [ox * skull * jaw * (1 + 0.13 * young), up(by) + oy * skull, bz * tall + oz * skull * back * (q < 0 ? 1 - 0.14 * q * q : 1)]; }
      if (part < 4) { const wide = tall * trunk * (part === 1 ? 1 - 0.06 * young : 1 + 0.10 * young), soft = part === 2 && oz > 0 ? 1 + 0.42 * young : part === 3 && oz < 0 ? 1 + 0.12 * young : 1; return [ox * wide, up(by) + oy * rise, bz * tall + oz * tall * trunk * soft]; }
      const arm = (part > 4 && part < 11) || part > 16, r = tall * (part === 4 ? 1 : limbs), open2 = arm ? 1 + 0.10 * young * Math.max(0, 1.4 - by) : 1; return [bx * tall * open2 * (arm ? 1 - 0.07 * young : 1 + 0.08 * young) + ox * r, Math.max(0.004, up(by) + oy * r), bz * tall + oz * r];
    };
    for (const [bx, by, bz, ox, oy, oz, part, h] of figure) {
      const [x, y, z] = put(bx, by, bz, ox, oy, oz, part), X = x * ca + z * sa, Z = -x * sa + z * ca, p = 1 + Z * 0.16, near = Math.max(0, 1 - Math.abs(h - wave) * 9) * Math.max(0, 1 - wave / 1.7), depth = 0.5 + Z * 2.1;
      c.globalAlpha = Math.max(0.13, Math.min(0.92, depth)) * (near > 0.05 ? 1 : 0.8); c.fillStyle = near > 0.05 ? hot : ink; const r = dot * (0.75 + near * 1.3) * p; c.beginPath(); c.arc(W / 2 + X * k * p, H * 0.978 - y * k, r, 0, 7); c.fill();
    }
    c.globalAlpha = 1; const light = (x, y, z, size, tint, alpha) => { const X = W / 2 + (x * ca + z * sa) * tall * k, Y = H * 0.978 - up(y) * k, g = c.createRadialGradient(X, Y, 0, X, Y, size); g.addColorStop(0, rgb(tint, alpha)); g.addColorStop(1, rgb(tint, 0)); c.fillStyle = g; c.fillRect(X - size, Y - size, size * 2, size * 2); };
    light(0.03, 1.31, 0.05, H * 0.05 * (1 + 0.35 * thump()), mark(), 0.9);
    shape.glow = ease(shape.glow, shape.spot ? 1 : 0, 0.12); if (shape.spot) shape.seen = shape.spot;
    if (shape.glow > 0.02 && shape.seen) for (const [x, y, z, r] of SPOTS[shape.seen]) light(x, y, z, H * r * (0.92 + 0.1 * Math.sin(clock * 2.4)), lin('#ff7a2f'), 0.85 * shape.glow);
  };
  const mark = () => { const c = now.orb[1], dim = Math.max(0, 1 - Math.max(...c) / 0.03) * Math.max(0.35, night); return c.map((v, i) => ease(v, [0.62, 0.68, 0.76][i], dim)); };
  const tint3 = (day, late) => day.map((v, i) => ease(v, late[i], night));
  const thump = (at = beat) => { const f = at % 1; return Math.exp(-f * 9) + 0.55 * Math.exp(-Math.abs(f - 0.24) * 16); };

  // ---------- heart: a warm light that swells with every beat, in step with the orb and the body
  const drawHeart = (s) => {
    const c = s.el.getContext('2d'), W = s.el.width, H = s.el.height, t = still.matches ? 0.3 : thump(), r = Math.min(W, H) * (0.3 + 0.1 * t), x = W / 2, y = H / 2; c.clearRect(0, 0, W, H);
    const halo = c.createRadialGradient(x, y, 0, x, y, Math.min(W, H) * 0.5); halo.addColorStop(0, rgb(mark(), 0.35 + 0.4 * t)); halo.addColorStop(1, rgb(mark(), 0)); c.fillStyle = halo; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r); g.addColorStop(0, rgb(now.orb[2], 1)); g.addColorStop(0.6, rgb(mark(), 1)); g.addColorStop(1, rgb(now.orb[0], 1)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  };

  // ---------- mind: five kinds of brain wave, drawn live
  const BANDS = [1.1, 2.4, 4.6, 9.5, 17];
  const drawWaves = (s) => {
    const c = s.el.getContext('2d'), W = s.el.width, H = s.el.height, d = H / 270; c.clearRect(0, 0, W, H);
    BANDS.forEach((f, i) => {
      const y = H * (i + 0.5) / 5, amp = (H / 10) * 0.92 * now.waves[i]; c.beginPath();
      for (let x = 0; x <= W; x += 2 * d) { const t = x / W * 5 + clock * 0.55, env = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.1) * Math.sin(t * 0.83 + i); const v = Math.sin(t * f * 2.2 + 0.7 * Math.sin(t * 3.1 + i)) * env + 0.18 * Math.sin(t * f * 5.3); c[x ? 'lineTo' : 'moveTo'](x, y - v * amp); }
      const lead = now.waves[i] >= Math.max(...now.waves) - 0.02; c.strokeStyle = lead ? rgb(mark(), 1) : night > 0.5 ? '#8b9aab' : '#5d6b7a'; c.lineWidth = (lead ? 2.6 : 1.4) * d; c.lineJoin = 'round'; c.stroke();
    });
  };

  // ---------- gut: a dish of a hundred bacteria, one for every percent, each kind in its own shape
  // Bacteroides: short rods. Faecalibacterium: longer and slightly bent. Bifidobacterium: branched, like a Y. Akkermansia: ovals in pairs. Lactobacillus: thin rods in chains.
  const KIND = [
    { r: 0.034, lines: [[[-0.028, 0], [0.028, 0]]] }, { r: 0.025, lines: [[[-0.064, 0.012], [0, -0.016], [0.064, 0.012]]], bend: true },
    { r: 0.0205, lines: [[[0, 0.058], [0, 0.002]], [[0, 0.002], [-0.040, -0.042]], [[0, 0.002], [0.036, -0.046]]] },
    { r: 0.030, lines: [[[-0.031, 0], [-0.025, 0]], [[0.025, 0], [0.031, 0]]], gap: true }, { r: 0.0155, lines: [[[-0.112, 0.016], [-0.052, 0.002]], [[-0.026, -0.003], [0.030, -0.004]], [[0.056, -0.001], [0.112, 0.012]]], gap: true }
  ];
  let plate = null; const dish = () => {
    if (plate) return plate; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, all = [];
    [30, 24, 19, 15, 12].forEach((n, g) => { const a = g * 1.257 + 0.5, home = [Math.cos(a) * 0.34, Math.sin(a) * 0.30]; for (let i = 0; i < n; i++) all.push({ g, home, x: home[0] * 1.3 + (rnd() - 0.5) * 0.8, y: home[1] * 1.3 + (rnd() - 0.5) * 0.7, a: rnd() * 6.283, s: 0.9 + rnd() * 0.2, w: rnd() * 6.283 }); });
    for (const b of all) { const k = KIND[b.g]; b.balls = k.lines.flatMap((l) => { const o = []; for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (k.r * 1.3))); for (let m = 0; m <= n; m++) o.push([p[0] + (q[0] - p[0]) * m / n, p[1] + (q[1] - p[1]) * m / n]); } return o; }); b.r = k.r * b.s; b.far = Math.max(...b.balls.map(([x, y]) => Math.hypot(x, y))) * b.s + b.r; }
    for (let k = 0; k < 240; k++) {
      for (const b of all) { const pull = k < 190 ? 0.010 : 0.002; b.x += (b.home[0] - b.x) * pull; b.y += (b.home[1] - b.y) * pull; const c = Math.cos(b.a) * b.s, s = Math.sin(b.a) * b.s; b.at = b.balls.map(([x, y]) => [x * c - y * s, x * s + y * c]); }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (Math.hypot(a.x - b.x, a.y - b.y) > a.far + b.far + 0.012) continue; const need = a.r + b.r + 0.010; let deep = 0, hit = null;
        for (const p of a.at) for (const q of b.at) { const dx = a.x + p[0] - b.x - q[0], dy = a.y + p[1] - b.y - q[1], d = Math.hypot(dx, dy) || 1e-4; if (need - d > deep) { deep = need - d; hit = [dx / d, dy / d, p, q]; } }
        if (hit) { const [nx, ny, p, q] = hit, m = deep * 0.30; a.x += nx * m; a.y += ny * m; b.x -= nx * m; b.y -= ny * m; a.a += (p[0] * ny - p[1] * nx) * deep * 26; b.a -= (q[0] * ny - q[1] * nx) * deep * 26; } }
    }
    const side = (f) => all.map(f), l = Math.min(...side((b) => b.x - b.far)), r = Math.max(...side((b) => b.x + b.far)), t = Math.min(...side((b) => b.y - b.far)), u = Math.max(...side((b) => b.y + b.far));
    for (const b of all) { b.x -= (l + r) / 2; b.y -= (t + u) / 2; } all.wide = r - l; all.tall = u - t; return (plate = all);
  };
  const TINT = ['#1f8a78', '#e8893b', '#3f72d8', '#d9577a', '#8a9a2f'], SPECIES = ['Bacteroides', 'Faecalibacterium', 'Bifidobacterium', 'Akkermansia', 'Lactobacillus'];
  const drawGut = (s) => {
    const c = s.el.getContext('2d'), W = s.el.width, H = s.el.height, all = dish(), k = Math.min(H / (all.tall - 0.02), W / (all.wide - 0.02)); c.clearRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round';
    for (const b of all) {
      const kind = KIND[b.g], slow = [0.5, 0.7, 0.45, 0.35, 0.8][b.g]; c.save(); c.translate(W / 2 + (b.x + 0.004 * Math.sin(clock * slow + b.w)) * k, H / 2 + (b.y + 0.004 * Math.cos(clock * slow * 0.9 + b.w * 2)) * k); c.rotate(b.a + 0.05 * Math.sin(clock * slow * 1.1 + b.w * 3)); c.scale(k * b.s, k * b.s);
      const path = () => { c.beginPath(); for (const l of kind.lines) { c.moveTo(...l[0]); if (kind.bend) c.quadraticCurveTo(l[1][0], l[1][1] * 2, ...l[2]); else c.lineTo(...l[1]); } };
      // Wall, body, and the light along its back
      path(); c.strokeStyle = TINT[b.g]; c.lineWidth = kind.r * 2; c.stroke(); c.strokeStyle = night > 0.5 ? 'rgba(12,16,22,.30)' : 'rgba(255,255,255,.26)'; c.lineWidth = kind.r * 1.42; c.stroke();
      c.save(); c.rotate(-b.a); c.translate(-kind.r * 0.18, -kind.r * 0.30); c.rotate(b.a); path(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = kind.r * 0.42; c.stroke(); c.restore(); c.restore();
    }
  };

  const tick = (ms) => {
    requestAnimationFrame(tick);
    if (document.hidden || !goal || ms - last < 28) return;
    const dt = Math.min(0.1, (ms - last) / 1000), calm = still.matches; last = ms; frame++;
    if (frame % 8 === 1) for (const s of seats.values()) fit(s);
    const k = calm || !now.orb ? 1 : 1 - Math.exp(-dt * 1.5), blend = (a, b) => (a ? a.map((c, i) => c.map((v, j) => ease(v, b[i][j], k))) : b);
    now.orb = blend(now.orb, goal.orb); now.wall = blend(now.wall, goal.wall); now.energy = ease(now.energy, goal.energy, k); now.bpm = ease(now.bpm, goal.bpm, k); now.waves = now.waves.map((v, i) => ease(v, goal.waves[i], k));
    if (!calm) { clock += dt; wallClock += dt * (0.7 + now.energy * 1.5); beat += dt * now.bpm / 60; }
    if (Math.abs(night - dark) > 0.002) night = calm ? dark : ease(night, dark, 1 - Math.exp(-dt * 3)); else night = dark;
    const colours = (p) => Object.fromEntries(NAMES.map((n, i) => [n, p[i]]));
    const walls = seat('wall'), moonlit = window.Moon && lunar && !Moon.broken; if (moonlit && walls.length && (frame % 3 === 0 || walls.some((s) => s.fresh))) { moonSlow = ease(moonSlow, dt, 0.06); if (moonSlow > 0.045 && moonSize > 0.45) { moonSize *= 0.85; moonSlow = 0.02; } const big = walls.reduce((a, s) => (s.el.width > a.width ? s.el : a), walls[0].el), k = Math.min(1, 2000 / big.width) * moonSize, pic = Moon.render(Math.round(big.width * k), Math.round(big.height * k), calm); if (pic) walls.forEach((s) => { const c = s.el.getContext('2d'); c.drawImage(pic, 0, 0, s.el.width, s.el.height); s.fresh = false; }); }
    if (!moonlit && walls.length && (frame % 2 || walls.some((s) => s.fresh))) { const [w, h] = [720, 450]; if (paint('wall', WALL, w, h, { T: 40 + wallClock, ...colours(now.wall) })) walls.forEach((s) => { copy(s, w, h); s.fresh = false; }); }
    // The wallpaper tile in Settings: the same picture as the adaptive wallpaper, in the colours of this moment, whichever wallpaper is on
    const tiles = seat('tint'); if (tiles.length && (frame % 6 === 0 || tiles.some((s) => s.fresh)) && paint('wall', WALL, 360, 225, { T: 40 + wallClock, ...colours(now.wall) })) tiles.forEach((s) => { copy(s, 360, 225); s.fresh = false; });
    const live = seat('mars'); if (live.length && (frame % 2 || live.some((s) => s.fresh))) { const w = Math.round(800 * dreamSize), h = Math.round(w * 9 / 16), t0 = performance.now(); if (paint('dream4', DREAM(4), w, h, { T: clock + 6, K: 1, EDGE: 0, PAPER: [1, 1, 1], MIST: [1, 1, 1] })) live.forEach((s) => { copy(s, w, h); s.fresh = false; }); slow = ease(slow, dt + (performance.now() - t0) / 1000, 0.12); if (slow > 0.075 && dreamSize > 0.45) { dreamSize *= 0.8; slow = 0.03; } }
    const orbs = seat('orb'); if (orbs.length) { const z = Math.min(600, Math.max(...orbs.map((s) => s.el.width))); if (paint('orb', ORB, z, z, { T: clock + 12, E: now.energy, H: calm ? 0 : thump() * 1.25, ...colours(now.orb) })) orbs.forEach((s) => copy(s, z, z)); }
    if (mate.goal) {
      mate.now = mate.now ? mate.now.map((c, i) => c.map((v, j) => ease(v, mate.goal[i][j], k))) : mate.goal; mate.energy = ease(mate.energy, mate.to, k); mate.sync = ease(mate.sync, mate.close, k); mate.bpm = ease(mate.bpm, mate.pace, k); if (!calm) mate.beat += dt * mate.bpm / 60; const pairs = seat('mate');
      if (pairs.length) { const z = Math.min(600, Math.max(...pairs.map((s) => s.el.width))), mine = (p, n) => Object.fromEntries(NAMES.map((x, i) => [x + n, p[i]])); if (paint('duo', DUO, z, z, { T: clock + 12, E1: now.energy, E2: mate.energy, SYNC: mate.sync, H1: calm ? 0 : thump() * 1.2, H2: calm ? 0 : thump(mate.beat) * 1.2, ...mine(now.orb, 1), ...mine(mate.now, 2) })) pairs.forEach((s) => copy(s, z, z)); }
    }
    const chests = seat('breath'); if (chests.length) {
      if (!calm) lungs.turn = (lungs.turn + dt * lungs.rate / 60) % 1; const u = lungs.turn, k2 = u < 0.42 ? u / 0.42 : 1 - (u - 0.42) / 0.58, want = lungs.fn ? lungs.fn() : calm ? 0.5 : 0.06 + 0.88 * k2 * k2 * (3 - 2 * k2); lungs.full = ease(lungs.full, want, 1 - Math.exp(-dt * 14)); lungs.calm = ease(lungs.calm, lungs.to, 1 - Math.exp(-dt * 1.2)); const z = Math.min(720, Math.max(...chests.map((s) => s.el.width))), shade = now.orb.map((c, i) => c.map((v, j) => ease(v, lungs.rest[i][j], lungs.calm)));
      if (paint('lungs', LUNGS, z, z, { T: clock + 12, E: ease(now.energy, 0.2, lungs.calm), LUNG: lungs.full, ...colours(shade) })) chests.forEach((s) => copy(s, z, z));
    }
    if (dream.playing) { dream.t += dt; if (dream.t >= dream.length) { dream.t = dream.length; dream.playing = false; } }
    const stages = seat('dream'); if (stages.length) {
      const big = stages.some((s) => s.el.dataset.wide), w = Math.round((big ? 960 : 720) * dreamSize), h = Math.round(w * 9 / 16), t0 = performance.now(), key = `${dream.scene}|${dream.t}|${dream.clarity}|${w}|${night.toFixed(3)}`;
      if (key !== dream.drawn || stages.some((s) => s.fresh)) { if (paint(`dream${dream.scene}`, DREAM(dream.scene), w, h, { T: dream.t + 3, K: dream.clarity, EDGE: big ? 0 : 1, PAPER: tint3([1, 1, 1], [0.078, 0.094, 0.118]), MIST: tint3([0.94, 0.955, 0.97], [0.125, 0.15, 0.185]) })) { stages.forEach((s) => { copy(s, w, h); s.fresh = false; }); dream.drawn = key; slow = ease(slow, dt + (performance.now() - t0) / 1000, 0.12); if (slow > 0.075 && dreamSize > 0.45) { dreamSize *= 0.8; slow = 0.03; } } }
    }
    { const q = calm ? 1 : 1 - Math.exp(-dt * 7); for (const n of ['muscle', 'fat', 'height']) shape[n] = ease(shape[n], aim[n], q); }
    const deep = window.House3D ? seat('house3d') : [], homes = [...seat('house'), ...deep]; const slowly = homes.every((s) => s.el.dataset.small); homeWait += dt; if (homes.length && window.House && (!slowly || homeWait > 0.09 || homes.some((s) => s.fresh))) { House.step(Math.min(0.2, homeWait), calm); homeWait = 0; for (const s of homes) s.fresh = false; const tint = [0, 1, 2].map((i) => rgb(now.orb[i], 1)); homes.forEach((s) => (window.House3D && House3D.works ? House3D.draw(s.el, tint, calm ? 0 : thump(), calm) : House.draw(s.el, tint))); }
    seat('heart').forEach(drawHeart); seat('body').forEach(drawBody); seat('waves').forEach(drawWaves); seat('gut').forEach(drawGut);
  };
  requestAnimationFrame(tick);

  // ---------- a soft chord under each dream, only after the person presses play
  let sound = null;
  const CHORDS = [[110, 164.81, 246.94, 329.63], [98, 146.83, 220, 277.18], [130.81, 196, 293.66, 392], [87.31, 130.81, 220, 261.63]];
  const hum = (on, level) => {
    try {
      if (on && !sound) {
        const a = new (window.AudioContext || window.webkitAudioContext)(), out = a.createGain(), soft = a.createBiquadFilter(); out.gain.value = 0; soft.type = 'lowpass'; soft.frequency.value = 620; soft.connect(out); out.connect(a.destination);
        const voices = CHORDS[dream.scene].flatMap((f, i) => [-1, 1].map((s) => { const o = a.createOscillator(), g = a.createGain(), l = a.createOscillator(), m = a.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = s * 5; g.gain.value = 0.05; l.frequency.value = 0.05 + i * 0.023; m.gain.value = 0.035; l.connect(m); m.connect(g.gain); o.connect(g); g.connect(soft); o.start(); l.start(); return o; }));
        sound = { a, out, voices };
      }
      if (sound) { const t = sound.a.currentTime; sound.out.gain.cancelScheduledValues(t); sound.out.gain.setTargetAtTime(on ? level : 0, t, on ? 0.9 : 0.25); if (!on) { const s = sound; sound = null; setTimeout(() => s.a.close(), 1500); } }
    } catch (e) { /* no sound here */ }
  };
  return {
    // What the sensors read at this instant
    get live() { return { clock, beat, hers: mate.beat, bpm: now.bpm, waves: now.waves }; },
    works: !!gl, dream, body(next, spot) { Object.assign(aim, next); shape.spot = spot || null; }, hum, TINT, SPECIES,
    attach(kind, key, el) { if (el) { const s = { kind, el, on: false }; seats.set(key, s); fit(s); s.fresh = true; } else seats.delete(key); },
    // The breathing sphere: how full it should be now, and how far the person has calmed down
    resting(rate) { lungs.rate = rate; },
    breathe(fn) { lungs.fn = fn; },
    calm(p) { lungs.to = p; },
    // The other person's orb
    mate(orb, energy, close, bpm) { mate.goal = orb.map(lin); mate.to = energy; mate.close = close; mate.pace = bpm; },
    // Whether the pages these pictures sit on are dark
    night(yes) { dark = yes ? 1 : 0; },
    moon(yes) { if (yes !== lunar) { lunar = yes; if (window.Moon) Moon.show(yes); seats.forEach((s) => { if (s.kind === 'wall') s.fresh = true; }); } },
    pace(bpm) { if (goal) goal.bpm = bpm; },
    set(mood) { goal = { orb: mood.orb.map(lin), wall: mood.wall.map(lin), energy: mood.energy, bpm: mood.bpm, waves: mood.waves }; for (const s of seats.values()) s.fresh = true; }
  };
})();
