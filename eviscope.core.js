/* eviscope.core.js -- the eviscope bench: the computational basics, in the manner of eyes. eniamb, for User1, 2 xii 2026.

   User1: "The animal eye does not 'calculate' ... it is pre-optimized, spherically optimized, to carry out certain operations by
   pure topology." "1-bit compare ops are cheap. Counts are cheap." And, of the build: "YES please. Let's build a good one."

   THE GRAMMAR. Every value is a cel: 256 by 256 pixels, one bit a pixel, lit or dark. Three moves, and no others:
     lay    cels are laid one over another, each with a weight of -1, 0 or +1: light is added, never blocked
     bend   each pixel is lit where the light laid on it reaches k: the one bend, the threshold
     count  the lit pixels of a cel, or of a region of it, are counted
   A writer puts each operand onto a cel as light (a bar, a band, a comb, a spoke): that is the input, as a slide rule is set by
   hand. A turn of a polar cel (its columns shifted round) is the one other motion, and it is a laying too: the cel is laid turned.
   No pixel is asked "if": the bend is the only decision, the same for every pixel at once, as in a shader.

   THE MEDIUM IS SIMULATED; THE METHOD IS THE EYE'S. The light is reckoned here with ordinary machine words (32 pixels to a word),
   as ClariScript reckons with JavaScript; the stacks themselves use only lay, bend and count. The suite checks the simulated
   medium against a slow pixel-by-pixel reckoning of the same light, so the shortcut is honest too.

   THE BASICS, each a planned stack of cels:
     add       bar a and bar b, each in its own row, laid together and bent at 1; the count is a + b
     compare   bar a laid +1 and bar b laid -1 in one row, bent at 1, and the other way round; which cel has light says which
               is larger, and its count by how much
     multiply  a band a columns wide and a band b rows tall, laid together and bent at 2; the lit rectangle counts a x b
     divide    bar a and a comb of period b, laid together and bent at 2; the lit ticks count the whole periods, a / b; the bar
               read in windows of b gives the same count and the remainder (User1: "Rect your polar!")
     clock     a spoke at angle a, laid turned by b, over an encoder of eight rings; bent at 2, each ring with light gives a bit
               of (a + b) mod 256, as a rotary encoder disk is read by light
     slide     the slide rule, the measured kind: bars as long as 4096 x log2 of a and of b, laid together and counted; 2 to the
               count over 4096 is near a x b, right to about four digits, where the crossed bands are exact
     adder     an eight-bit adder in bit-plane cels: every pixel (x, y) adds x and y, all 65,536 sums in one exposure; each stage
               is lays and bends only (the carry is the majority, one bend; the sum bit three bends laid +1 -1 +1)
     gates     OR, AND, NAND, NOR, XOR, XNOR, NOT and the majority, each a lay and a bend; four quadrants, four cases
   Written with var, never let or const. */
(function (root) {
  'use strict';
  var W = 256, H = 256, N = W * H, ROWW = W >>> 5, WORDS = N >>> 5, ALL = 0xFFFFFFFF;
  var POP = new Uint8Array(65536), i0;
  for (i0 = 1; i0 < 65536; i0++) POP[i0] = POP[i0 >> 1] + (i0 & 1);
  function pop(w) { return POP[w & 0xFFFF] + POP[w >>> 16]; }

  // ================= THE CEL, AND ITS WRITERS (the input, laid as light) =================
  function cel(into) { if (into) { into.fill(0); return into; } return new Uint32Array(WORDS); }
  function lit(c, x, y) { return (c[y * ROWW + (x >>> 5)] >>> (x & 31)) & 1; }
  function light(c, x, y) { c[y * ROWW + (x >>> 5)] |= (1 << (x & 31)); }
  function rowRun(c, y, x0, len) {                    // light len pixels of row y from x0
    var x1 = Math.min(W, x0 + len), x, w, a, b, m;
    for (x = x0; x < x1;) {
      w = x >>> 5; a = x & 31; b = Math.min(32, a + (x1 - x));
      m = b === 32 ? (ALL << a) : ((1 << b) - 1) & (ALL << a);
      c[y * ROWW + w] |= m; x += b - a;
    }
  }
  function bar(c, y, len) { rowRun(c, y, 0, len); return c; }                                   // a bar of len pixels at the left of row y
  function rasterBar(c, start, len) {                 // a bar laid in reading order, row after row (a long line, rectangled)
    var p = start, end = Math.min(N, start + len), y, x, l;
    while (p < end) { y = (p / W) | 0; x = p % W; l = Math.min(W - x, end - p); rowRun(c, y, x, l); p += l; }
    return c;
  }
  function colBand(c, a) { var y; for (y = 0; y < H; y++) rowRun(c, y, 0, a); return c; }        // the a leftmost columns, every row
  function rowBand(c, b) { var y, w; for (y = 0; y < Math.min(b, H); y++) for (w = 0; w < ROWW; w++) c[y * ROWW + w] = ALL; return c; }   // the b top rows
  function comb(c, y, b) { var x; for (x = b - 1; x < W; x += b) light(c, x, y); return c; }   // a tick at the end of every period of b
  function spoke(c, a) { var y; for (y = 0; y < H; y++) light(c, a & 255, y); return c; }        // a radial line at angle a (columns are angles)
  function encoder(c) {                               // eight rings of 32 rows; ring k is lit at the angles whose bit k is 1
    var k, y, x;
    for (k = 0; k < 8; k++) for (y = 32 * k; y < 32 * k + 32; y++) for (x = 0; x < W; x++) if ((x >>> k) & 1) light(c, x, y);
    return c;
  }
  function plane(c, k, axis) {                        // pixel (x, y) lit where bit k of x (or of y) is 1
    var x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if ((((axis === 'x' ? x : y) >>> k) & 1)) light(c, x, y);
    return c;
  }
  function quadrant(c, which) {                       // P: the right half lit; Q: the lower half lit. Together, four quadrants, four cases
    var y; for (y = 0; y < H; y++) { if (which === 'P') rowRun(c, y, 128, 128); else if (y >= 128) rowRun(c, y, 0, 256); }
    return c;
  }

  // ================= THE THREE MOVES =================
  // lay and bend: the cels laid with their weights (-1, 0, +1), each pixel lit where the light on it reaches k. The simulation
  // writes the bend's truth table once (which mixtures of lit inputs reach k), then lights each word's 32 pixels together.
  var tables = {};
  function minterms(weights, k) {
    var key = weights.join(',') + '|' + k, n = weights.length, m, i, s, out;
    if (tables[key]) return tables[key];
    out = [];
    for (m = 0; m < (1 << n); m++) { s = 0; for (i = 0; i < n; i++) if (m & (1 << i)) s += weights[i]; if (s >= k) out.push(m); }
    return (tables[key] = out);
  }
  function expose(cels, weights, k, into) {
    var n = cels.length, ms = minterms(weights, k), out = into || new Uint32Array(WORDS), w, t, m, i, acc, term;
    if (!into) out.lay = { cels: cels, weights: weights, k: k };   // what was laid, kept on the exposure, so the light before the bend can be shown
    if (ms.length === (1 << n)) { out.fill(ALL); return out; }
    if (!ms.length) { out.fill(0); return out; }
    for (w = 0; w < WORDS; w++) {
      acc = 0;
      for (t = 0; t < ms.length; t++) {
        m = ms[t]; term = ALL;
        for (i = 0; i < n; i++) term &= (m >>> i) & 1 ? cels[i][w] : ~cels[i][w];
        acc |= term;
      }
      out[w] = acc >>> 0;
    }
    return out;
  }
  function exposeSlow(cels, weights, k) {             // the same light, reckoned pixel by pixel: the check on the shortcut
    var out = new Uint32Array(WORDS), x, y, i, s;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { s = 0; for (i = 0; i < cels.length; i++) s += weights[i] * lit(cels[i], x, y); if (s >= k) light(out, x, y); }
    return out;
  }
  function turn(c, b, into) {                         // the cel laid turned by b: every row's 256 angles shifted round by b
    var out = into || new Uint32Array(WORDS), q, s, y, j, base, lo, hi;
    b = ((b % W) + W) % W; q = b >>> 5; s = b & 31;
    for (y = 0; y < H; y++) {
      base = y * ROWW;
      for (j = 0; j < ROWW; j++) {
        hi = c[base + ((j - q + ROWW) % ROWW)]; lo = c[base + ((j - q - 1 + ROWW) % ROWW)];
        out[base + j] = s ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : hi;
      }
    }
    return out;
  }
  function count(c) { var n = 0, w; for (w = 0; w < WORDS; w++) n += pop(c[w]); return n; }
  function countRows(c, y0, y1) { var n = 0, w; for (w = y0 * ROWW; w < (y1 + 1) * ROWW; w++) n += pop(c[w]); return n; }
  function countWindow(c, y, x0, x1) { var n = 0, x; for (x = x0; x < x1 && x < W; x++) n += lit(c, x, y); return n; }

  // ================= THE BASICS =================
  function step(name, c, note) { return { name: name, cel: c, note: note }; }
  function add(a, b) {
    var A = bar(cel(), 127, a), B = bar(cel(), 128, b), X = expose([A, B], [1, 1], 1), n = count(X);
    return { value: n, says: a + ' + ' + b + ' = ' + n, stack: [step('bar a', A, 'a = ' + a + ', laid in row 127'), step('bar b', B, 'b = ' + b + ', laid in row 128'), step('exposure', X, 'laid +1 +1, bent at 1; counted: ' + n)] };
  }
  function compare(a, b) {
    var A = bar(cel(), 128, a), B = bar(cel(), 128, b), P = expose([A, B], [1, -1], 1), Q = expose([A, B], [-1, 1], 1), p = count(P), q = count(Q);
    var says = p ? a + ' > ' + b + ', by ' + p : q ? a + ' < ' + b + ', by ' + q : a + ' = ' + b;
    return { value: p ? 1 : q ? -1 : 0, diff: p || q, says: says, stack: [step('bar a', A, 'a = ' + a), step('bar b', B, 'b = ' + b + ', in the same row'), step('a over b', P, 'laid +1 -1, bent at 1; counted: ' + p), step('b over a', Q, 'laid -1 +1, bent at 1; counted: ' + q)] };
  }
  function multiply(a, b) {
    var A = colBand(cel(), a), B = rowBand(cel(), b), X = expose([A, B], [1, 1], 2), n = count(X);
    return { value: n, says: a + ' x ' + b + ' = ' + n, stack: [step('band a', A, a + ' columns wide'), step('band b', B, b + ' rows tall'), step('exposure', X, 'laid +1 +1, bent at 2: where both are lit; counted: ' + n)] };
  }
  function divide(a, b) {
    if (!(b >= 1)) return { refused: true, says: 'no comb has a period of 0: ' + a + ' / 0 is refused', stack: [] };
    var A = bar(cel(), 128, a), C = comb(cel(), 128, b), X = expose([A, C], [1, 1], 2), q = count(X), q2 = 0, r = 0, k, cnt;
    for (k = 0; k * b < W; k++) { cnt = countWindow(A, 128, k * b, (k + 1) * b); if (cnt === b) q2++; else { r = cnt; break; } }   // the bar read in windows of b
    return { value: q, rem: r, agree: q === q2, says: a + ' / ' + b + ' = ' + q + ', remainder ' + r, stack: [step('bar a', A, 'a = ' + a), step('comb b', C, 'a tick at the end of every ' + b), step('exposure', X, 'laid +1 +1, bent at 2: the ticks within the bar; counted: ' + q), step('bar a, read in windows of ' + b, A, q2 + ' whole windows, ' + r + ' left over')] };
  }
  var ENC = null;
  function clock(a, b) {
    ENC = ENC || encoder(cel());
    var S = spoke(cel(), a), T = turn(S, b), X = expose([T, ENC], [1, 1], 2), v = 0, k, bits = '';
    for (k = 0; k < 8; k++) if (countRows(X, 32 * k, 32 * k + 31) > 0) v |= 1 << k;
    for (k = 7; k >= 0; k--) bits += (v >>> k) & 1;
    return { value: v, says: '(' + a + ' + ' + b + ') mod 256 = ' + v + '   (the rings, bit 7 to bit 0: ' + bits + ')', stack: [step('spoke a', S, 'angle ' + a + ': the columns are angles'), step('spoke, laid turned by b', T, 'turned by ' + b), step('encoder', ENC, 'eight rings; ring k lit where bit k of the angle is 1'), step('exposure', X, 'laid +1 +1, bent at 2: each ring the spoke lights is a 1')] };
  }
  var PER = 4096;                                     // pixels to an octave: sixteen octaves fill the 65,536 pixels
  function slide(a, b) {
    if (!(a >= 1 && b >= 1)) return { refused: true, says: 'the log of 0 has no length: the slide rule needs 1 or more', stack: [] };
    var La = Math.round(PER * Math.log2(a)), Lb = Math.round(PER * Math.log2(b));
    var A = rasterBar(cel(), 0, La), B = rasterBar(cel(), N / 2, Lb), X = expose([A, B], [1, 1], 1), n = count(X), est = Math.pow(2, n / PER);
    return { value: Math.round(est), est: est, says: a + ' x ' + b + ' is near ' + est.toFixed(3) + ', so ' + Math.round(est) + (Math.round(est) === a * b ? ' (right)' : ' (the true product is ' + a * b + ')'), stack: [step('log bar a', A, Math.round(PER * Math.log2(a)) + ' pixels: 4096 to an octave, read row after row'), step('log bar b', B, Lb + ' pixels, in the lower half'), step('exposure', X, 'laid +1 +1, bent at 1; counted: ' + n + '; 2 to the ' + n + '/4096')] };
  }
  function adder() {                                  // every pixel (x, y) adds x and y: bit-plane cels, lays and bends only
    var A = [], B = [], S = [], c = cel(), k, m1, m2, m3, firsts = null;
    for (k = 0; k < 8; k++) { A.push(plane(cel(), k, 'x')); B.push(plane(cel(), k, 'y')); }
    for (k = 0; k < 8; k++) {
      m1 = expose([A[k], B[k], c], [1, 1, 1], 1); m2 = expose([A[k], B[k], c], [1, 1, 1], 2); m3 = expose([A[k], B[k], c], [1, 1, 1], 3);
      S.push(expose([m1, m2, m3], [1, -1, 1], 1));    // the sum bit: one, not two, three: laid +1 -1 +1, bent at 1
      if (!k) firsts = [m1, m2, m3];
      c = m2;                                         // the carry: the majority, one bend
    }
    S.push(c);
    var right = 0, x, y, v;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { v = 0; for (k = 0; k < 9; k++) v |= lit(S[k], x, y) << k; if (v === x + y) right++; }
    return { value: right, planes: S, says: '65,536 sums in one exposure: ' + commas(right) + ' right', stack: [step('plane x, bit 0', A[0], 'lit where bit 0 of x is 1'), step('plane y, bit 0', B[0], 'lit where bit 0 of y is 1'), step('bent at 1', firsts[0], 'at least one'), step('bent at 2', firsts[1], 'at least two: the carry'), step('sum bit 0', S[0], 'laid +1 -1 +1, bent at 1'), step('sum bit 8', S[8], 'the last carry: lit where x + y > 255')] };
  }
  var GATES = [
    ['OR', [1, 1], 1], ['AND', [1, 1], 2], ['NAND', [-1, -1], -1], ['NOR', [-1, -1], 0], ['NOT P', [-1, 0], 0]
  ];
  function gates() {
    var P = quadrant(cel(), 'P'), Q = quadrant(cel(), 'Q'), out = [], i, g, X, OR, AND, XOR, XNOR, MAJ;
    for (i = 0; i < GATES.length; i++) { g = GATES[i]; X = expose([P, Q], g[1], g[2]); out.push(step(g[0], X, 'laid ' + sign(g[1]) + ', bent at ' + g[2])); }
    OR = expose([P, Q], [1, 1], 1); AND = expose([P, Q], [1, 1], 2);
    XOR = expose([OR, AND], [1, -1], 1); out.push(step('XOR', XOR, 'OR laid +1, AND laid -1, bent at 1'));
    XNOR = expose([OR, AND], [-1, 1], 0); out.push(step('XNOR', XNOR, 'OR laid -1, AND laid +1, bent at 0'));
    MAJ = expose([P, Q, quadrantDiag()], [1, 1, 1], 2); out.push(step('MAJORITY', MAJ, 'three laid +1, bent at 2 (the third input, R: the lower half of each quadrant; eight regions, eight cases)'));
    return { stack: [step('P', P, 'input P: the right half lit'), step('Q', Q, 'input Q: the lower half lit')].concat(out), says: 'each quadrant is a case: upper left P=0 Q=0, upper right P=1 Q=0, lower left P=0 Q=1, lower right P=1 Q=1' };
  }
  function quadrantDiag() { var c = cel(), y; for (y = 0; y < H; y++) if ((y & 127) >= 64) rowRun(c, y, 0, 256); return c; }   // R: the lower half of each quadrant, so the three inputs make eight regions, eight cases
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sign(ws) { return ws.map(function (w) { return w > 0 ? '+' + w : String(w); }).join(' '); }

  // ================= THE SUITE: every case, against ordinary arithmetic =================
  function suite(say) {
    var t0 = Date.now(), lines = [], ok, tot, a, b, y, k, A, B, C, P, Q, X, T, S, p, q, n, r, cnt, q2, worst, exact;
    function tell(s) { lines.push(s); if (say) say(s); }
    // 0 the shortcut against the slow light: random cels, weights of -1 0 +1, bends from -4 to 4
    var seed = 20261202; function rnd() { seed = (seed * 1103515245 + 12345) >>> 0; return seed; }
    ok = 0; tot = 60;
    for (var t = 0; t < tot; t++) {
      var nIn = 1 + rnd() % 4, cels = [], ws = [], j, w, kk = (rnd() % 9) - 4, f, s1, s2;
      for (j = 0; j < nIn; j++) { f = new Uint32Array(WORDS); for (w = 0; w < WORDS; w++) f[w] = rnd(); cels.push(f); ws.push((rnd() % 3) - 1); }
      s1 = expose(cels, ws, kk); s2 = exposeSlow(cels, ws, kk);
      var same = true; for (w = 0; w < WORDS; w++) if (s1[w] !== s2[w]) { same = false; break; }
      if (same) ok++;
    }
    tell('the medium: the quick reckoning of the light against the slow one, pixel by pixel: ' + ok + ' of ' + tot + ' stacks the same');
    // 1 add: bar a in row 2i, bar b in row 2i+1; 128 sums to an exposure
    ok = 0; tot = 0; A = cel(); B = cel(); X = cel();
    for (b = 0; b < 256; b++) for (var half = 0; half < 2; half++) {
      cel(A); cel(B);
      for (y = 0; y < 128; y++) { bar(A, 2 * y, half * 128 + y); bar(B, 2 * y + 1, b); }
      expose([A, B], [1, 1], 1, X);
      for (y = 0; y < 128; y++) { tot++; if (countRows(X, 2 * y, 2 * y + 1) === half * 128 + y + b) ok++; }
    }
    tell('add: ' + commas(ok) + ' of ' + commas(tot) + ' pairs right (a + b, counted)');
    // 2 compare: row a holds bar a; bar b in every row
    ok = 0; tot = 0; P = cel(); Q = cel();
    for (b = 0; b < 256; b++) {
      cel(A); cel(B);
      for (y = 0; y < 256; y++) { bar(A, y, y); bar(B, y, b); }
      expose([A, B], [1, -1], 1, P); expose([A, B], [-1, 1], 1, Q);
      for (y = 0; y < 256; y++) { tot++; p = countRows(P, y, y); q = countRows(Q, y, y); if (p === Math.max(0, y - b) && q === Math.max(0, b - y)) ok++; }
    }
    tell('compare: ' + commas(ok) + ' of ' + commas(tot) + ' pairs right (which is larger, and by how much)');
    // 3 multiply: one exposure each
    ok = 0; tot = 0;
    for (a = 0; a < 256; a++) for (b = 0; b < 256; b++) { cel(A); cel(B); colBand(A, a); rowBand(B, b); expose([A, B], [1, 1], 2, X); tot++; if (count(X) === a * b) ok++; }
    tell('multiply: ' + commas(ok) + ' of ' + commas(tot) + ' pairs right (a x b, the crossing counted)');
    // 4 divide: row a holds bar a; the comb of b in every row
    ok = 0; tot = 0; C = cel();
    for (b = 1; b < 256; b++) {
      cel(A); cel(C);
      for (y = 0; y < 256; y++) { bar(A, y, y); comb(C, y, b); }
      expose([A, C], [1, 1], 2, X);
      for (y = 0; y < 256; y++) {
        tot++; q = countRows(X, y, y); q2 = 0; r = 0;
        for (k = 0; k * b < W; k++) { cnt = countWindow(A, y, k * b, (k + 1) * b); if (cnt === b) q2++; else { r = cnt; break; } }
        if (q === Math.floor(y / b) && q2 === q && r === y % b) ok++;
      }
    }
    tell('divide: ' + commas(ok) + ' of ' + commas(tot) + ' pairs right (the quotient by the comb, the same by windows, and the remainder)');
    // 5 clock: a spoke, laid turned, over the encoder
    ok = 0; tot = 0; ENC = ENC || encoder(cel()); S = cel(); T = cel();
    for (a = 0; a < 256; a++) {
      cel(S); spoke(S, a);
      for (b = 0; b < 256; b++) {
        turn(S, b, T); expose([T, ENC], [1, 1], 2, X); n = 0;
        for (k = 0; k < 8; k++) if (countRows(X, 32 * k, 32 * k + 31) > 0) n |= 1 << k;
        tot++; if (n === (a + b) % 256) ok++;
      }
    }
    tell('clock: ' + commas(ok) + ' of ' + commas(tot) + ' pairs right ((a + b) mod 256, read off the rings)');
    // 6 the adder: one exposure
    tell('adder: ' + commas(adder().value) + ' of 65,536 sums right, all in one exposure of bit-plane cels');
    // 7 gates: each quadrant
    var G = gates().stack, want = { OR: [0, 1, 1, 1], AND: [0, 0, 0, 1], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0], 'NOT P': [1, 0, 1, 0], XOR: [0, 1, 1, 0], XNOR: [1, 0, 0, 1] };
    ok = 0; tot = 0;
    G.forEach(function (g) {
      if (!want[g.name]) return; tot++;
      var got = [lit(g.cel, 64, 64), lit(g.cel, 192, 64), lit(g.cel, 64, 192), lit(g.cel, 192, 192)], full = true, x2, y2, cx, cy, wv;
      for (y2 = 0; y2 < H && full; y2++) for (x2 = 0; x2 < W; x2++) { cx = x2 >= 128 ? 1 : 0; cy = y2 >= 128 ? 1 : 0; wv = want[g.name][cx + 2 * cy]; if (lit(g.cel, x2, y2) !== wv) { full = false; break; } }
      if (full && got.join('') === want[g.name].join('')) ok++;
    });
    var D = quadrantDiag(), Pq = quadrant(cel(), 'P'), Qq = quadrant(cel(), 'Q'), M = G.filter(function (g) { return g.name === 'MAJORITY'; })[0].cel, mok = true, x3, y3;
    for (y3 = 0; y3 < H && mok; y3++) for (x3 = 0; x3 < W; x3++) if (lit(M, x3, y3) !== (lit(Pq, x3, y3) + lit(Qq, x3, y3) + lit(D, x3, y3) >= 2 ? 1 : 0)) { mok = false; break; }
    tot++; if (mok) ok++;
    tell('gates: ' + ok + ' of ' + tot + ' right in every pixel (OR, AND, NAND, NOR, NOT, XOR, XNOR, and the majority of three)');
    // 8 the slide rule: the measured kind, its error told plainly
    exact = 0; tot = 0; worst = 0; var worstAt = '';
    for (a = 1; a < 256; a++) {
      var La = Math.round(PER * Math.log2(a));
      for (b = 1; b < 256; b++) {
        var Lb = Math.round(PER * Math.log2(b));
        cel(A); cel(B); rasterBar(A, 0, La); rasterBar(B, N / 2, Lb); expose([A, B], [1, 1], 1, X);   // through the cels, as the page lays it
        var est = Math.pow(2, count(X) / PER), rel = Math.abs(est - a * b) / (a * b);
        tot++; if (Math.round(est) === a * b) exact++; if (rel > worst) { worst = rel; worstAt = a + ' x ' + b; }
      }
    }
    tell('slide rule (the measured kind): ' + commas(exact) + ' of ' + commas(tot) + ' products right after rounding; the worst off by ' + (worst * 100).toFixed(4) + '% (' + worstAt + '), about ' + Math.floor(-Math.log10(worst)) + ' digits; where the crossed bands were exact in every case');
    tell('the suite took ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    return lines;
  }

  var EV = { W: W, H: H, cel: cel, lit: lit, light: light, rowRun: rowRun, expose: expose, turn: turn, count: count, add: add, compare: compare, multiply: multiply, divide: divide, clock: clock, slide: slide, adder: adder, gates: gates, suite: suite, version: '0.1, 2 xii 2026' };
  root.Eviscope = EV;
  if (typeof module === 'object' && module.exports) module.exports = EV;
  if (typeof importScripts === 'function' && typeof document === 'undefined') {   // as a worker: the workers reckon, the page draws
    root.onmessage = function (e) { if (e.data === 'suite') { suite(function (s) { root.postMessage({ line: s }); }); root.postMessage({ done: true }); } };
  }
})(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : globalThis);
