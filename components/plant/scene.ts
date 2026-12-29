/** `words` says where the text ends: its right side and its lower side, both from 0 to 1. Each picture keeps its equipment clear of it.
    Full-screen water, drawn live by the graphics card. Each picture is one function: position on the screen in, colour out. */
export const COMMON = `#version 300 es
precision highp float; uniform vec2 size; uniform float time; uniform vec2 words; uniform sampler2D grain; out vec4 result;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }
/** Smooth noise. Each dot of the picture grain holds a random number and its three neighbours, so one look-up is enough. */
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); vec4 v = texelFetch(grain, ivec2(i) & 255, 0); return mix(mix(v.x, v.y, f.x), mix(v.z, v.w, f.x), f.y); }
const mat2 TURN = mat2(.8, .6, -.6, .8);
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = TURN * p * 2.03 + 11.3; a *= .5; } return s / .9375; }
/** Height of the water: long and short waves running different ways. */
float waves(vec2 p, float t) { float h = 0., a = 1.; vec2 d = vec2(.8, .6); for (int i = 0; i < 5; i++) { h += a * noise(p + d * t); p = TURN * p * 1.87 + 3.1; d = TURN * TURN * d * 1.15; a *= .48; } return h / 1.9; }
vec2 slope(vec2 p, float t, float e) { float h = waves(p, t); return vec2(waves(p + vec2(e, 0), t) - h, waves(p + vec2(0, e), t) - h) / e; }
/** The net of light that waves throw on what lies below them. */
float net(vec2 p, float t) { p += .55 * vec2(noise(p * .9 + t * .3), noise(p * .9 - t * .27 + 9.)); float a = 1. - abs(noise(p * 1.3 + t * .22) * 2. - 1.), b = 1. - abs(noise(TURN * p * 1.7 - t * .19 + 5.) * 2. - 1.); return pow(a * b, 5.); }
float box(vec2 p, vec2 c, vec2 h) { p = abs(p - c) - h; return length(max(p, 0.)) + min(max(p.x, p.y), 0.); }
vec3 show(vec3 c) { c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.); return pow(c, vec3(1. / 2.2)) + (hash(gl_FragCoord.xy) - .5) / 200.; }
`

/** The whole plant from straight above. Its tanks fill the screen: raw water, air, settling, filters, clean water. Lengths are metres. */
export const PLAN = `${COMMON}
float W, T; vec2 SUN, inlet = vec2(-90.); vec3 col;
float fill(float d, float w) { return clamp(.5 - d / w, 0., 1.); }
vec3 stone(vec2 p) { return vec3(.27, .28, .285) * (.66 + .5 * fbm(p * 1.7) + .16 * noise(p * 13.)); }
float glint(vec2 n) { vec3 a = normalize(vec3(-n, 1.)); return pow(max(0., dot(a, normalize(vec3(SUN * .16, 1.)))), 900.); }
// Each kind of water has its own function: the graphics card then works out only the one a dot needs
vec3 rawWater(vec2 p) {
  p.x -= T * .42;
  vec2 n = slope(p * .55, T * .32, .06) * .16 + slope(p * 2.3, T * .55, .04) * .035;
  vec3 c = vec3(.007, .034, .052) * (.8 + .4 * fbm(p * .14 + n)); float line = fbm(vec2(p.x * .16, p.y * .95) + n * 3. + fbm(p * .2) * 2.); c += vec3(.01, .026, .033) * smoothstep(.42, .85, line); c += vec3(.02, .042, .056) * (.2 + .9 * clamp(dot(n, -SUN) * 3. + .3, 0., 1.)) * .5; return c + vec3(1., .95, .85) * glint(n) * .05;
}
vec3 airWater(vec2 p) {
  vec2 n = slope(p * .55, T * .32, .06) * .16 + slope(p * 2.3, T * .55, .04) * .035;
  // Air comes up in rows; the water rises there and spreads to the sides, thinning out before the next one
  vec2 g = vec2(2.7, 2.2), k = floor(p / g), c = (k + .5) * g, d = p - c; float l = length(d), near = smoothstep(1.1, .1, l), turn = noise(p * .22) * 3.;
  float a = fract(T * .5 + turn), b = fract(a + .5); vec2 pa = (p - d * near * a * 1.3 + n * 1.5) , pb = (p - d * near * b * 1.3 + n * 1.5) + 13.7; float na = fbm(pa * 1.9) * .6 + noise(pa * 7.) * .4, nb = fbm(pb * 1.9) * .6 + noise(pb * 7.) * .4, f = mix(na, nb, abs(a * 2. - 1.));
  float rise = near * near, foam = smoothstep(.5, .74, f + rise * .1 + (fbm(p * .45 + T * .07) - .5) * .4);
  vec3 c2 = mix(vec3(.008, .062, .092), vec3(.022, .15, .19), rise * .5 + f * .6); return mix(c2, vec3(.26, .4, .43), foam * .6) + vec3(.6) * glint(n * 1.6) * .05;
}
vec3 cleanWater(vec2 p) {
  vec2 still = p; p.x -= T * .3;
  vec2 n = slope(p * .55, T * .32, .06) * .16 + slope(p * 2.3, T * .55, .04) * .035;
  // Filtered water pours in at the inlet and sends rings across the tank
  vec2 io = still - inlet; float far = length(io * vec2(.8, 1.)), ring = sin(far * 3.6 - T * 4.2) * exp(-far * .3) * smoothstep(.2, 1., far); n += io / max(far, .1) * ring * .05;
  float pour = 0.; if (far < 5.) { vec2 f = vec2(io.x * .8 - T * 2.6, io.y * 1.5) + n * 2.; float froth = fbm(TURN * f * 1.5) * .6 + fbm(TURN * TURN * f * 3.4 + 7.) * .4, near = exp(-dot(io * vec2(.42, .95) - vec2(.35, 0), io * vec2(.42, .95) - vec2(.35, 0)) * 1.5); pour = smoothstep(.62, 1.15, froth + near * .75) * smoothstep(.02, .3, near); }
  vec2 low = p + n * 5., tile = still + n * 5.; vec3 c = mix(vec3(.006, .1, .175), vec3(.009, .15, .235), fbm(low * .3)); vec2 j = abs(fract(tile / 1.5) - .5) * 1.5; c *= 1. - .16 * smoothstep(.05, 0., .75 - max(j.x, j.y)); c += vec3(.03, .17, .22) * net(low * .75, T) * .8; return c + vec3(.03, .07, .09) * clamp(dot(n, -SUN) * 3. + .3, 0., 1.) + vec3(1., .95, .85) * glint(n) * .14 + vec3(.42, .56, .6) * pour;
}
void rail(vec2 p, float d, float along) { float post = length(vec2(abs(fract(along / 1.5) - .5) * 1.5, d)) - .075; col = mix(col, vec3(.8, .83, .84), max(fill(abs(d) - .03, W), fill(post, W))); }
void shadowBox(vec2 p, vec2 c, vec2 h, float len) { col *= 1. - .55 * smoothstep(.22, -.22, box(p + SUN * len, c, h)); }
/** A concrete tank set in the ground, its wall top, rail and the shadow the wall throws on the water. */
void tank(vec2 p, vec2 c, vec2 h, int kind) {
  float d = box(p, c, h); float out1 = smoothstep(.3, -.3, box(p + SUN * 1.1, c, h + .5)) * step(.5, d); col *= 1. - .5 * out1;
  if (d < .3) { vec3 w; if (kind == 1) w = airWater(p); else if (kind == 0) w = rawWater(p); else w = cleanWater(p); float in1 = box(p + SUN * .95, c, h); w *= 1. - .5 * smoothstep(-.18, .25, in1); w *= 1. - .3 * smoothstep(.35, 0., -d); col = mix(col, w, fill(d, W)); }
  if (d > -.1 && d < .7) { vec3 s = stone(p) * 1.35; vec2 q = p - c; float al = abs(q.x) - h.x > abs(q.y) - h.y ? p.y : p.x; float j = abs(fract(al / 3.) - .5) * 3.; s *= 1. - .3 * smoothstep(.03, 0., 1.5 - j); s *= .82 + .3 * smoothstep(.1, 0., d); col = mix(col, s, fill(-d, W) * fill(d - .5, W)); rail(p, d - .27, al); }
}
void pipe(vec2 p, vec2 a, vec2 b, float r, vec3 paint) {
  vec2 v = b - a, e = normalize(v); float len = length(v), s = clamp(dot(p - a, e), 0., len), side = dot(p - a, vec2(-e.y, e.x)); vec2 ps = p + SUN * (r + .5); float sh = clamp(dot(ps - a, e), 0., len); col *= 1. - .45 * smoothstep(.12, -.12, length(ps - a - e * sh) - r);
  float fl = abs(fract(s / 2.6) - .5) * 2.6, big = r * (1.28 - 0.), d = length(p - a - e * s), dd = min(d - r, max(d - big, .055 - (1.3 - fl))); dd = min(d - r, max(d - big, fl < 1.22 ? 1. : 0.));
  float k = clamp(side / r, -1., 1.); float lit = dot(vec2(-e.y, e.x), SUN) * k; vec3 c = paint * (.5 + .55 * sqrt(max(0., 1. - k * k)) + .5 * lit) + vec3(.35) * exp(-pow((k - .35 * sign(dot(vec2(-e.y, e.x), SUN))) / .16, 2.)) * .35; col = mix(col, c, fill(dd, W));
}
void vessel(vec2 p, vec2 c, float r) {
  vec2 q = p - c; col *= 1. - .5 * smoothstep(.2, -.2, length(q + SUN * 1.1) - r); float l = length(q); if (l > r + .2) return; vec3 n = normalize(vec3(q / r, sqrt(max(.04, 1. - l * l / (r * r))) * 1.3));
  float li = dot(n, normalize(vec3(SUN, 1.1))); vec3 c1 = vec3(.4, .46, .49) * (.25 + .95 * max(li, 0.)) + vec3(.8) * pow(max(li, 0.), 22.) * .45; c1 *= 1. - .35 * smoothstep(.05, 0., abs(l - r * .84)); c1 = mix(c1, vec3(.16, .2, .22), fill(l - .3, W)); c1 = mix(c1, vec3(.6, .65, .67), fill(abs(l - .3) - .04, W)); col = mix(col, c1, fill(l - r, W));
}
/** Round settling tank, drawn as if 15 m in radius. p is measured from its middle. */
void clarifier(vec2 p, float R) {
  float k = 15. / R; float w0 = W; vec2 g = p; col *= 1. - .5 * smoothstep(.3, -.3, length(p + SUN * 1.1) - R * 1.017); p *= k; W *= k; float w = W, r = length(p), an = atan(p.y, p.x), t = T; vec2 sun = SUN; float A = (t - 40.) * .14, ca = cos(A), sa = sin(A); mat2 back = mat2(ca, -sa, sa, ca); vec2 b = back * p; // b: seen from the turning bridge, one round in 45 s
  if (r < 15.6) {
    vec2 n = slope(p * .55, t * .32, .06) * .16 + slope(p * 2.3, t * .55, .04) * .035; vec2 low = p + n * 5.; float lr = length(low), la = atan(low.y, low.x) - A;
    vec3 c = mix(vec3(.003, .03, .065), vec3(.006, .088, .145), smoothstep(1., 14., lr)); c *= .82 + .3 * fbm(low * .16 + 4.); c += vec3(.006, .04, .055) * net(low * .5, t) * smoothstep(3., 14., lr);
    vec2 q = lr * vec2(cos(la), sin(la)); float arm = box(q, vec2(0), vec2(12.6, .25)), blades = 1e9; for (int i = 1; i < 6; i++) { float kk = float(i) * 2.2; vec2 bl = mat2(.87, .5, -.5, .87) * vec2(abs(q.x) - kk - .9, q.y * sign(q.x)); blades = min(blades, box(bl, vec2(0), vec2(.95, .09))); } c *= 1. - .45 * smoothstep(.45, -.15, min(arm, blades));
    vec2 s = p + sun * 1.3 + n * 2.; float shade = smoothstep(.22, -.22, box(back * s, vec2(7.2, 0), vec2(7.6, .8))); shade = max(shade, smoothstep(.2, -.2, length(s) - 1.9)); shade = max(shade, .7 * smoothstep(-.5, .5, length(p + sun * 1.1) - 13.45) * smoothstep(-.2, .6, dot(normalize(p), sun))); c *= 1. - .55 * shade;
    c += vec3(.02, .045, .065) * (.25 + .9 * clamp(dot(n, -sun) * 3. + .3, 0., 1.)) * .55 + vec3(1., .95, .85) * glint(n) * .1 * (1. - shade);
    // The water closes behind the bridge as it passes
    float lag = -b.y - .6, wake = step(0., lag) * step(0., b.x) * smoothstep(2., 5., r) * exp(-lag * .55); c += vec3(.1, .17, .19) * wake * smoothstep(.45, .8, noise(vec2(b.x * 1.1, b.y * 3.2 + t * .5)) * .6 + noise(vec2(b.x * 3.3, b.y * 5. - t * .8)) * .4);
    float notch = abs(fract(an * 13.62 / .42) - .5) * .42, rush = noise(vec2(an * 14. - t * .7, r * 2.2) * vec2(1.1, 1.6)) * .55 + noise(vec2(an * 14. - t * .7, r * 2.2) * vec2(3.1, 3.4) - t * .9) * .45; vec3 run = mix(vec3(.01, .13, .19), vec3(.06, .3, .38), rush); run = mix(run, vec3(.7, .84, .87), smoothstep(.17, .02, notch) * exp(-max(0., r - 13.55) * 4.2) * (.4 + .4 * rush) + smoothstep(.75, .95, rush) * .3);
    c = mix(c, run, smoothstep(13.5, 13.62, r) * (1. - smoothstep(14.35, 14.45, r))); c = mix(c, vec3(.55, .6, .62), fill(abs(r - 13.5) - .07, w)); c = mix(c, stone(g) * 1.35 * (.85 + .3 * smoothstep(.2, 0., r - 14.4)), fill(14.4 - r, w)); col = mix(col, c, fill(r - 15.25, w)); rail(p, r - 15.12, an * 15.12);
  }
  vec3 steel = vec3(.5, .55, .57); col = mix(col, steel * 1.25, fill(abs(r - 1.7) - .09, w)); float deck = box(b, vec2(6.85, 0), vec2(7.65, .7)), cart = box(b, vec2(14.72, 0), vec2(.34, 1.5)); float cross = smoothstep(.05, 0., abs(fract(b.x / 1.2) - .5) * 1.2);
  vec2 bs = back * (p + sun * .55); col *= 1. - .5 * smoothstep(.15, -.15, min(box(bs, vec2(14.72, 0), vec2(.34, 1.5)), box(bs, vec2(6.85, 0), vec2(7.65, .7)))) * smoothstep(14.3, 14.4, r);
  // The carriage at the outer end rides round on the tank wall
  float wheels = box(vec2(b.x, abs(b.y)), vec2(14.72, 1.45), vec2(.2, .42)); col = mix(col, vec3(.02, .025, .03), fill(wheels, w)); col = mix(col, vec3(.012, .15, .36) * (.85 + .4 * smoothstep(.1, -.3, cart)), fill(box(b, vec2(14.72, 0), vec2(.34, 1.12)), w));
  vec3 gr = steel * mix(.62, 1., cross) * (.85 + .3 * noise(b * vec2(.8, 3.))); col = mix(col, gr, fill(deck, w)); if (box(b, vec2(6.85, 0), vec2(7.65, .9)) < 0.) rail(b, abs(b.y) - .74, b.x);
  col *= 1. - .5 * smoothstep(.12, -.12, length(p + sun * .35) - .85) * fill(deck - .1, w); col = mix(col, vec3(.005, .075, .2) * (1.05 + .8 * dot(p, sun)), fill(length(p) - .8, w)); col = mix(col, vec3(.02, .14, .32), fill(length(p) - .48, w)); W = w0;
}
void main() {
  bool tall = size.y > size.x; float span = tall ? 27. : 62., m = span / size.x, H = size.y * m; vec2 p = gl_FragCoord.xy * m; T = time; W = m * 1.05; SUN = normalize(vec2(-.7, .72));
  // Paving, with a kerb and a drain between the tanks
  vec2 slab = p / 2.4; slab.x += .5 * step(.5, fract(slab.y * .5)); vec2 j = abs(fract(slab) - .5) * 2.4; col = stone(p) * vec3(.62, .65, .68) * (.88 + .2 * hash(floor(slab))) * (1. - .45 * smoothstep(.04, 0., 1.2 - max(j.x, j.y)));
  vec3 blue = vec3(.012, .13, .3), grey = vec3(.38, .43, .45);
  // Where everything stands. Plain numbers, no lists: simple graphics chips are several times slower with lists.
  vec4 t0, t1, t2, clar, ves; float my, ax, dk, cut, bt, cx = 0.;
  if (!tall) {
    cut = min(H * .455, words.y * H - 1.4); float R = min(min(9.6, H * .272), (58.6 - words.x * span - 1.6) * .5); cx = 61.2 - R; float cy = H * .985 - R - .9, lx = cx - R - 2.2, fy = cy - R - 2.6; bt = cut - 3.4; ax = 32.; inlet = vec2(46.2, max(bt - 9.6, 2.2)); my = bt * .5; dk = .8; clar = vec4(cx, cy, R, 0); ves = vec4(38., bt - 1.4, 3.3, 1.32);
    t0 = vec4((lx - 3.) * .5, (H + 3. + cut) * .5, (lx + 3.) * .5, (H + 3. - cut) * .5); t1 = vec4((ax - 3.) * .5, (bt - 3.) * .5, (ax + 3.) * .5, (bt + 3.) * .5); t2 = vec4(55.2, (fy - 3.) * .5 - .2, 10.8, (fy + 3.) * .5 - .4);
  } else {
    cut = min(H * .5, words.y * H - .9); float up = cut - 2.3, ab = up - min(H * .125, up * .32), R = min(6.6, (ab - 1.4) * .48); bt = up; my = (up + ab) * .5; ax = 40.; dk = .55; clar = vec4(R + .8, ab - R - 1., R, 0); ves = vec4(-20, 0, 0, 1);
    t0 = vec4(13.5, (H + 3. + cut) * .5, 16.5, (H + 3. - cut) * .5); t1 = vec4(13.5, my, 16.5, (up - ab) * .5); t2 = vec4(23., (ab - 5.) * .5, 23. - 2. * R - 3., (ab + 3.) * .5); inlet = vec2(t2.x - t2.z + 1.7, ab * .55);
  }
  // The nearest tank, counting its shadow
  vec4 tk = t0; int kind = 0; float close = 1e9;
  for (int i = 0; i < 3; i++) { vec4 k = i == 0 ? t0 : i == 1 ? t1 : t2; float d = box(p, k.xy, k.zw), e = min(d, box(p + SUN * 1.1, k.xy, k.zw)); if (d < .6) e -= 9.; if (e < close) { close = e; kind = i; tk = k; } }
  tank(p, tk.xy, tk.zw, kind);
  shadowBox(p, vec2((ax - 3.) * .5, my), vec2((ax + 3.) * .5, dk), .9); if (p.x < ax + .4) { col = mix(col, vec3(.33, .37, .39) * (.8 + .25 * step(.12, abs(fract(p.x / 1.2) - .5))), fill(abs(p.y - my) - dk, W)); rail(p, abs(p.y - my) - dk + .04, p.x); }
  // Pipes, from the lowest to the highest. In a row of equal pipes only the nearest one is drawn.
  float row = 2.4 + clamp(floor((p.x - 2.4) / 3.5 + .5), 0., 8.) * 3.5, stub = bt - 1.4 - clamp(floor((bt - 1.4 - p.y) / 3.2 + .5), 0., 2.) * 3.2;
  for (int i = 0; i < 8; i++) {
    vec4 a; float r; vec3 paint = grey;
    if (tall) {
      if (i > 2) break;
      if (i == 0) { a = vec4(-1., cut - 1.3, 28., cut - 1.3); r = .32; paint = blue; } else if (i == 1) { a = vec4(-1., my, 28., my); r = .2; paint = blue; } else { a = vec4(inlet.x - 2.2, inlet.y, inlet.x - .5, inlet.y); r = .2; }
    } else if (i == 0) { a = vec4(-1., cut - 1.7, 33.9, cut - 1.7); r = .42; paint = blue; } else if (i == 1) { a = vec4(33.9, cut - 1.7, 33.9, my); r = .36; paint = blue; } else if (i == 2) { a = vec4(row, my - 2., row, my + 2.); r = .1; }
    else if (i == 3) { a = vec4(-1., my, 33.9, my); r = .27; paint = blue; } else if (i == 4) { a = vec4(38., stub, 41.3, stub); r = .15; } else if (i == 5) { a = vec4(39.65, bt + 3., 39.65, -1.); r = .24; } else if (i == 6) { a = vec4(39.65, bt + 3., cx, bt + 3.); r = .24; } else { a = vec4(39.65, inlet.y, 45.6, inlet.y); r = .3; }
    if (all(greaterThan(p, min(a.xy, a.zw) - 2.)) && all(lessThan(p, max(a.xy, a.zw) + 2.))) pipe(p, a.xy, a.zw, r, paint);
  }
  { vec2 q = p - ves.xy, c = clamp(floor(vec2(q.x, -q.y) / vec2(3.3, 3.2) + .5), vec2(0), vec2(1, 2)); vessel(p, ves.xy + vec2(c.x, -c.y) * vec2(3.3, 3.2), ves.w); }
  if (length(p - clar.xy) < clar.z * 1.25) clarifier(p - clar.xy, clar.z);
  vec2 uv = gl_FragCoord.xy / size; col *= 1. - .22 * (tall ? smoothstep(.4, .6, uv.y) : smoothstep(.75, .4, uv.x) * smoothstep(.4, .6, uv.y));
  // Thin clouds pass over the whole works
  float cloud = smoothstep(.42, .72, fbm(p * .035 - vec2(T * .05, T * .018))); col *= mix(vec3(1.06, 1.05, 1.02), vec3(.62, .68, .75), cloud);
  result = vec4(show(col * 1.3), 1.);
}`
