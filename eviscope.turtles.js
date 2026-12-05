/* eviscope.turtles.js -- Boxy [^] and Ovey (^), the eviscope's two turtles, and the small Logo they share. eniamb, for User1,
   2 xii 2026. User1: "I'm going to call our turtle Boxy until someone tells me to quit. [^]  Perhaps his turtle-mate is Ovey (^)."
   And of the pair: "they then show the method, as a team. Straight man and comedienne."

   BOXY walks the square paper, 256 by 256, one bit a pixel, and every move he makes is lay, bend and count:
     his heading is a spoke on a polar cel of 360 angles (one a degree) and 128 radii; RT and LT lay the spoke turned
     FD n: the spoke crossed with a band of n + 1 rings, bent at 2, is a ray; through a fixed lens (polar to the square paper)
       it is a stroke from the centre; laid at Boxy's dot (a stamp laid wherever a cel is lit: a convolution), with the pen's
       weight (+1 down, 0 up), and bent at 1, it is on the paper
     his next place: the ray of n + 1 rings laid +1 over the ray of n laid -1, bent at 1, is the tip; through the lens and
       laid at the dot, it is the new dot
     the paper wraps at its edges, a torus, so Boxy never falls off
   OVEY walks the Penrose ribbons of a de Bruijn pentagrid (five families of lines; every crossing a tile, every line a ribbon).
     Her compass has ten points, a tenth of a circle each: she walks at the nearest. FD n: n tiles along her ribbon. To turn, she
     needs a ribbon of the new heading to cross the tile she stands on; where none does, she walks on to the next that does,
     and says how far (her slack). She walks the tiling's own map (five whole numbers to a tile), not the cels: the indirection.
   THE LOGO: FD n, BK n, RT a, LT a, PU, PD, REPEAT n [ ... ], LABEL "WORD or LABEL [ SOME WORDS ], HOME, CS. Labels are
   plotted in a 5 by 7 font, upright, as the character screens of the CDC 6600 drew them.
   Written with var, never let or const. */
(function (root) {
  'use strict';
  var EV = root.Eviscope || (typeof require === 'function' ? require('./eviscope.core.js') : null);
  var TAU = 2 * Math.PI, W = 256;

  // ================= THE FONT: 5 by 7, each row five bits, the leftmost the highest =================
  var F = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
    E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
    '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31], '3': [31, 2, 4, 2, 1, 17, 14],
    '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14], '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8],
    '8': [14, 17, 17, 14, 17, 17, 14], '9': [14, 17, 17, 15, 1, 2, 12],
    ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0],
    '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4], '-': [0, 0, 0, 31, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0],
    '=': [0, 0, 31, 0, 31, 0, 0], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '/': [0, 1, 2, 4, 8, 16, 0],
    "'": [4, 4, 8, 0, 0, 0, 0], '*': [0, 4, 21, 14, 21, 4, 0], '[': [14, 8, 8, 8, 8, 8, 14], ']': [14, 2, 2, 2, 2, 2, 14], '^': [4, 10, 17, 0, 0, 0, 0]
  };
  function glyphPixels(text) {                        // the lit pixels of a line of text, from its upper left, six to a character
    var out = [], i, r, c, g, s = String(text).toUpperCase();
    for (i = 0; i < s.length; i++) { g = F[s[i]] || F['?']; for (r = 0; r < 7; r++) for (c = 0; c < 5; c++) if ((g[r] >>> (4 - c)) & 1) out.push([i * 6 + c, r]); }
    return out;
  }

  // ================= THE LOGO =================
  var WORDS = { FD: 'FD', FORWARD: 'FD', BK: 'BK', BACK: 'BK', RT: 'RT', RIGHT: 'RT', LT: 'LT', LEFT: 'LT', PU: 'PU', PENUP: 'PU', PD: 'PD', PENDOWN: 'PD', REPEAT: 'REPEAT', LABEL: 'LABEL', HOME: 'HOME', CS: 'CS', CLEARSCREEN: 'CS' };
  function parse(src) {
    var toks = String(src).replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').replace(/~/g, ' ').trim().split(/\s+/).filter(Boolean), p = 0;   // ~ (the swim) may stand between ops, and is passed over (User1, 2 xii)
    function num(w) { var t = toks[p++]; if (t === undefined || !/^-?\d+(\.\d+)?$/.test(t)) throw new Error(w + ' wants a number' + (t ? ', not ' + t : '')); return +t; }
    function list(top) {
      var out = [], t, w;
      while (p < toks.length) {
        t = toks[p++];
        if (t === ']') { if (top) throw new Error('a ] with no [ before it'); return out; }
        w = WORDS[t.toUpperCase()];
        if (!w) throw new Error('Boxy and Ovey do not know the word ' + t);
        if (w === 'FD' || w === 'BK' || w === 'RT' || w === 'LT') out.push({ op: w, n: num(w) });
        else if (w === 'REPEAT') { var n = num('REPEAT'); if (toks[p++] !== '[') throw new Error('REPEAT ' + n + ' wants a [ list ]'); out.push({ op: 'REPEAT', n: n, body: list(false) }); }
        else if (w === 'LABEL') {
          if (toks[p] === '[') { p++; var words = []; while (p < toks.length && toks[p] !== ']') words.push(toks[p++]); if (toks[p++] !== ']') throw new Error('LABEL [ wants its ]'); out.push({ op: 'LABEL', s: words.join(' ') }); }
          else { var q = toks[p++]; if (q === undefined) throw new Error('LABEL wants a "WORD or a [ list ]'); out.push({ op: 'LABEL', s: q.replace(/^"/, '') }); }
        } else out.push({ op: w });
      }
      if (!top) throw new Error('a [ with no ] after it');
      return out;
    }
    return list(true);
  }
  function flatten(ops, cap) {                        // the cue sheet, called in order
    var out = [];
    (function go(list) { list.forEach(function (o) { if (out.length > (cap || 4000)) return; if (o.op === 'REPEAT') { for (var i = 0; i < o.n; i++) go(o.body); } else out.push(o); }); })(ops);
    if (out.length > (cap || 4000)) throw new Error('more than ' + (cap || 4000) + ' steps: the cue sheet is too long');
    return out;
  }

  // ================= BOXY, on the square paper =================
  var C = 360, R = 128, LX = new Int16Array(C * R), LY = new Int16Array(C * R);
  (function () { var a, r, th; for (a = 0; a < C; a++) { th = TAU * a / C; for (r = 0; r < R; r++) { LX[a * R + r] = Math.round(r * Math.sin(th)); LY[a * R + r] = Math.round(-r * Math.cos(th)); } } })();   // the lens: a heading's ring r lands r pixels out, north up, turning clockwise on the glass
  function polar() { return new Uint8Array(C * R); }
  function polarSpoke(h) { var c = polar(), r; h = ((h % C) + C) % C; for (r = 0; r < R; r++) c[h * R + r] = 1; return c; }
  function polarBand(n) { var c = polar(), a, r; for (a = 0; a < C; a++) for (r = 0; r < Math.min(n, R); r++) c[a * R + r] = 1; return c; }
  function polarExpose(cels, ws, k) { var out = polar(), i, j, s; for (i = 0; i < out.length; i++) { s = 0; for (j = 0; j < cels.length; j++) s += ws[j] * cels[j][i]; out[i] = s >= k ? 1 : 0; } return out; }
  function polarTurn(c, b) { var out = polar(), a, r; b = ((b % C) + C) % C; for (a = 0; a < C; a++) for (r = 0; r < R; r++) out[((a + b) % C) * R + r] = c[a * R + r]; return out; }
  function lens(pc) { var out = [], i; for (i = 0; i < pc.length; i++) if (pc[i]) out.push([LX[i], LY[i]]); return out; }
  function wrap(v) { return ((v % W) + W) % W; }
  function Boxy() { this.cs(); }
  Boxy.prototype.cs = function () { this.paper = EV.cel(); this.when = new Uint16Array(W * W); this.tick = 0; this.labels = []; this.pen = 1; this.home(); };
  Boxy.prototype.home = function () { this.dot = EV.cel(); EV.light(this.dot, 128, 128); this.h = 0; this.spoke = polarSpoke(0); };
  Boxy.prototype.where = function () { for (var y = 0; y < W; y++) for (var x = 0; x < W; x++) if (EV.lit(this.dot, x, y)) return [x, y]; return null; };   // read: where the dot is lit
  Boxy.prototype.layAtDot = function (offsets) {      // a stamp laid wherever the dot is lit (the dot is one pixel, so once), wrapping round the paper
    var c = EV.cel(), p = this.where(), i;
    for (i = 0; i < offsets.length; i++) EV.light(c, wrap(p[0] + offsets[i][0]), wrap(p[1] + offsets[i][1]));
    return c;
  };
  Boxy.prototype.fd = function (n) {
    var sign = n < 0 ? -1 : 1, left = Math.abs(Math.round(n)), step, ray, prev, tip, stroke, before, x, y;
    var spoke = sign < 0 ? polarTurn(this.spoke, C / 2) : this.spoke;
    while (left > 0) {
      step = Math.min(left, R - 1); left -= step;
      ray = polarExpose([spoke, polarBand(step + 1)], [1, 1], 2);          // the spoke crossed with the band, bent at 2: a ray
      prev = polarExpose([spoke, polarBand(step)], [1, 1], 2);
      tip = polarExpose([ray, prev], [1, -1], 1);                          // the ray over the ray one ring shorter, laid -1, bent at 1: the tip
      stroke = this.layAtDot(lens(ray));
      before = this.paper;
      this.paper = EV.expose([this.paper, stroke], [1, this.pen], 1);      // laid with the pen's weight, bent at 1
      this.tick++;
      for (y = 0; y < W; y++) for (x = 0; x < W; x++) if (!this.when[y * W + x] && EV.lit(this.paper, x, y) && !EV.lit(before, x, y)) this.when[y * W + x] = this.tick;
      this.dot = this.layAtDot(lens(tip));                                  // the tip laid at the dot: the new dot
    }
  };
  Boxy.prototype.rt = function (a) { a = Math.round(a); this.spoke = polarTurn(this.spoke, a); this.h = ((this.h + a) % C + C) % C; };
  Boxy.prototype.label = function (s) {
    var p = this.where(), px = glyphPixels(s), c = EV.cel(), i, before = this.paper, x, y;
    for (i = 0; i < px.length; i++) EV.light(c, wrap(p[0] + 4 + px[i][0]), wrap(p[1] - 10 + px[i][1]));
    this.paper = EV.expose([this.paper, c], [1, 1], 1); this.tick++;
    for (y = 0; y < W; y++) for (x = 0; x < W; x++) if (!this.when[y * W + x] && EV.lit(this.paper, x, y) && !EV.lit(before, x, y)) this.when[y * W + x] = this.tick;
    this.labels.push({ at: p, s: s });
  };
  Boxy.prototype.step = function (o) {
    switch (o.op) {
      case 'FD': this.fd(o.n); return; case 'BK': this.fd(-o.n); return;
      case 'RT': this.rt(o.n); return; case 'LT': this.rt(-o.n); return;
      case 'PU': this.pen = 0; return; case 'PD': this.pen = 1; return;
      case 'HOME': this.home(); return; case 'CS': this.cs(); return;
      case 'LABEL': this.label(o.s); return;
    }
  };
  Boxy.prototype.reading = function () {
    var p = this.where(), dx = Math.min(Math.abs(p[0] - 128), W - Math.abs(p[0] - 128)), dy = Math.min(Math.abs(p[1] - 128), W - Math.abs(p[1] - 128)), miss = Math.hypot(dx, dy);
    return { x: p[0], y: p[1], heading: this.h, home: miss === 0 && this.h === 0, homeHere: miss === 0, miss: miss, lit: EV.count(this.paper) };
  };

  // ================= OVEY, on the Penrose ribbons =================
  var E = [], D = [], j0;
  for (j0 = 0; j0 < 5; j0++) { var th0 = TAU * j0 / 5; E.push([Math.cos(th0), Math.sin(th0)]); D.push([-Math.sin(th0), Math.cos(th0)]); }
  var G = [0.13, -0.29, 0.41, -0.07, -0.18];          // offsets summing to 0: a Penrose tiling, and no three ribbons through one tile
  function dot2(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function crossing(f1, k1, f2, k2) { var a = E[f1], b = E[f2], r1 = k1 - G[f1], r2 = k2 - G[f2], det = a[0] * b[1] - a[1] * b[0]; return [(r1 * b[1] - a[1] * r2) / det, (a[0] * r2 - r1 * b[0]) / det]; }
  function tileAt(z, r, kr, s, ks) {
    if (r > s) { var t = r; r = s; s = t; t = kr; kr = ks; ks = t; }
    var K = [], m, v = [0, 0];
    for (m = 0; m < 5; m++) K.push(m === r ? kr : m === s ? ks : Math.ceil(dot2(z, E[m]) + G[m]));
    for (m = 0; m < 5; m++) { v[0] += K[m] * E[m][0]; v[1] += K[m] * E[m][1]; }
    return { key: r + ',' + s + ',' + kr + ',' + ks, v: v, r: r, s: s, c: [v[0] + (E[r][0] + E[s][0]) / 2, v[1] + (E[r][1] + E[s][1]) / 2], thick: (s - r) === 1 || (s - r) === 4 };
  }
  function patch(Rg) {                                // the tiles whose crossings lie within Rg of the grid's centre
    var tiles = [], r, s, kr, ks, z, lim = Math.ceil(Rg) + 2;
    for (r = 0; r < 5; r++) for (s = r + 1; s < 5; s++) for (kr = -lim; kr <= lim; kr++) for (ks = -lim; ks <= lim; ks++) { z = crossing(r, kr, s, ks); if (Math.hypot(z[0], z[1]) <= Rg) tiles.push(tileAt(z, r, kr, s, ks)); }
    return tiles;
  }
  function Ovey(per) { this.per = per || 1; this.cs(); }   // per: tiles to a unit of FD (the page gives about one tile to six pixels, so both papers draw the same size)
  Ovey.prototype.cs = function () { this.visited = {}; this.order = 0; this.labels = []; this.pen = 1; this.slack = 0; this.path = []; this.home(); this.mark(); };
  Ovey.prototype.home = function () { this.f = 0; this.k = 0; this.m = 1; this.mk = 0; this.z = crossing(0, 0, 1, 0); this.sgn = 1; this.H = 0; this.start = tileAt(this.z, 0, 0, 1, 0); if (this.path && this.path.length && this.path[this.path.length - 1] !== null) this.path.push(null); };
  Ovey.prototype.tile = function () { return tileAt(this.z, this.f, this.k, this.m, this.mk); };
  Ovey.prototype.mark = function () {                // the tile she stands on, kept; and her line, the tiles she chose in the order she chose them (a pen lifted breaks it)
    var t = this.tile(), last;
    if (!this.pen) { if (this.path.length && this.path[this.path.length - 1] !== null) this.path.push(null); return; }
    if (!this.visited[t.key]) this.visited[t.key] = { t: t, order: ++this.order };
    last = this.path[this.path.length - 1]; if (!last || last.key !== t.key) this.path.push({ key: t.key, c: t.c });
  };
  Ovey.prototype.next = function (dir) {              // along her ribbon to the next tile: the next crossing ahead, of whatever family
    var d = [dir * D[this.f][0], dir * D[this.f][1]], best = Infinity, bm = -1, bq = 0, m, v, rate, q, t;
    for (m = 0; m < 5; m++) { if (m === this.f) continue; v = dot2(this.z, E[m]) + G[m]; rate = dot2(d, E[m]); q = rate > 0 ? Math.floor(v + 1e-9) + 1 : Math.ceil(v - 1e-9) - 1; t = (q - v) / rate; if (t < best) { best = t; bm = m; bq = q; } }
    this.z = [this.z[0] + best * d[0], this.z[1] + best * d[1]]; this.m = bm; this.mk = bq; this.mark();
  };
  function lineFor(H) {                               // a heading (degrees, north 0, clockwise) to the ribbon family and its way along
    var Hn = ((Math.round(H / 36) * 36) % 360 + 360) % 360, ang = ((90 - Hn) % 360 + 360) % 360, f;
    for (f = 0; f < 5; f++) { var a = (72 * f + 90) % 360; if (Math.abs(a - ang) < 1e-6) return { f: f, sgn: 1, Hn: Hn }; if (Math.abs((a + 180) % 360 - ang) < 1e-6) return { f: f, sgn: -1, Hn: Hn }; }
    return null;
  }
  Ovey.prototype.turn = function (a) {
    this.H = ((this.H + a) % 360 + 360) % 360;
    var L = lineFor(this.H), walked = 0, oldF;
    if (L.f === this.f) { this.sgn = L.sgn; return 0; }
    while (L.f !== this.m) { this.next(this.sgn); walked++; if (walked > 64) break; }   // no ribbon of the new heading here: on to the next tile that has one
    oldF = this.f; this.f = L.f; this.k = this.mk; this.m = oldF; this.mk = Math.round(dot2(this.z, E[oldF]) + G[oldF]); this.sgn = L.sgn;
    this.slack += walked; return walked;
  };
  Ovey.prototype.label = function (s) { var t = this.tile(); this.labels.push({ at: t.c, s: s }); };
  Ovey.prototype.step = function (o) {
    var i;
    switch (o.op) {
      case 'FD': for (i = 0; i < Math.round(o.n * this.per); i++) this.next(this.sgn); return;
      case 'BK': for (i = 0; i < Math.round(o.n * this.per); i++) this.next(-this.sgn); return;
      case 'RT': this.turn(o.n); return; case 'LT': this.turn(-o.n); return;
      case 'PU': this.pen = 0; return; case 'PD': this.pen = 1; this.mark(); return;
      case 'HOME': this.home(); return; case 'CS': this.cs(); return;
      case 'LABEL': this.label(o.s); return;
    }
  };
  Ovey.prototype.reading = function () {
    var t = this.tile(), miss = Math.hypot(t.c[0] - this.start.c[0], t.c[1] - this.start.c[1]), n = 0, k;
    for (k in this.visited) n++;
    return { heading: this.H, walksAt: lineFor(this.H).Hn, home: t.key === this.start.key, miss: miss, slack: this.slack, tiles: n };
  };

  var TT = { parse: parse, flatten: flatten, Boxy: Boxy, Ovey: Ovey, patch: patch, glyphPixels: glyphPixels, C: C, version: '0.1, 2 xii 2026' };
  if (EV) EV.turtles = TT;
  root.EviscopeTurtles = TT;
  if (typeof module === 'object' && module.exports) module.exports = TT;
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
