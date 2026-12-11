/* KAIEF intro: circuit chip -> neural net -> command-key emblem. Esc / Skip closes it. */
(function () {
  var always = window.KAIEF_INTRO_ALWAYS;
  if (!always) {
    if (location.pathname.indexOf('/admin') === 0) { document.documentElement.classList.add('kaief-seen'); return; }
    try {
      if (sessionStorage.getItem('kaiefIntro')) { document.documentElement.classList.add('kaief-seen'); return; } if(false) return;
      sessionStorage.setItem('kaiefIntro', '1');
    } catch (e) {}
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var el = document.createElement('div');
  el.id = 'kaief-intro';
  el.innerHTML =
    '<style>#kaief-intro{position:fixed;inset:0;z-index:99999;background:radial-gradient(ellipse at 50% 42%,#2f3427,#1e251b 70%);transition:opacity .7s ease;overflow:hidden}' +
    '#kaief-intro canvas{position:absolute;inset:0;width:100%;height:100%;transition:transform .8s cubic-bezier(.6,0,.8,.4)}' +
    '#kaief-intro.out{opacity:0;pointer-events:none}#kaief-intro.out canvas{transform:scale(1.7)}' +
    '#kaief-intro .t{position:absolute;left:0;right:0;padding:0 16px;text-align:center;color:#ecece0;font:clamp(27px,5vw,44px) "Palatino Linotype",Palatino,"Book Antiqua",serif;opacity:0;transform:translateY(10px);transition:.7s}' +
    '#kaief-intro .t small{display:block;font-size:max(15px,.42em);color:#a9ad9c;margin-top:6px}#kaief-intro .t.on{opacity:1;transform:none}' +
    '#kaief-intro p,#kaief-intro button{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom,0px));margin:0;font:13px ui-monospace,Consolas,monospace}' +
    '#kaief-intro p{left:24px;color:#b5e08a}#kaief-intro button{right:20px;bottom:calc(14px + env(safe-area-inset-bottom,0px));padding:8px 18px;border-radius:99px;border:1px solid #4a5340;background:none;color:#ecece0;cursor:pointer}</style>' +
    '<canvas></canvas><div class="t">Welcome to my lab<small>Where code learns to move.</small></div><p></p><button>Skip</button>';
  var root = document.documentElement;
  root.appendChild(el); root.classList.add("kaief-ready");
  var oldOverflow = root.style.overflow;
  root.style.overflow = 'hidden';

  var title = el.querySelector('.t');
  var cv = el.querySelector('canvas'), c = cv.getContext('2d'),
      status = el.querySelector('p'),
      W, H, S, dead = false, start = null;
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = el.clientWidth; H = el.clientHeight;
    cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    S = Math.min(W / 640, H / 640, 1.4);
    title.style.top = (H / 2 + 90 * S) + 'px';
  }
  size(); addEventListener('resize', size);

  function done() {
    if (dead) return;
    dead = true;
    el.classList.add('out');
    root.style.overflow = oldOverflow;
    removeEventListener('keydown', key);
    removeEventListener('resize', size);
    setTimeout(function () { el.remove(); }, 850);
  }
  function key(e) { if (e.key === 'Escape') done(); }
  addEventListener('keydown', key);
  el.querySelector('button').onclick = done;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function line(a, b, alpha, w) {
    c.strokeStyle = 'rgba(181,224,138,' + alpha + ')'; c.lineWidth = w || 1;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  function dot(p, r, color) { c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }

  /* 12 commits = 12 neurons = 12 icosahedron vertices */
  var git = [], net = [], logo = [],
      netE = [], i, j;
  var traces = [], left = [[-53,-105],[-31,-52],[-9,12],[13,65]];
  function side(m) {
    left.forEach(function (q) {
      var d = Math.abs(q[1] - q[0]);
      traces.push([[55 * m, q[0]], [90 * m, q[0]], [(90 + d) * m, q[1]], [240 * m, q[1]]]);
    });
  }
  side(-1);
  [[-75,-92,-122],[35,52,82]].forEach(function (y) {
    [-1, 1].forEach(function (m) { traces.push([[22 * m, y[0]], [22 * m, y[1]], [52 * m, y[2]], [125 * m, y[2]]]); });
  });
  side(1);
  traces.forEach(function (p) { git.push(p[3]); });
  [4, 5, 3].forEach(function (n, l) {
    for (var k = 0; k < n; k++) net.push([(l - 1) * 135, -20 + (k - (n - 1) / 2) * 68]);
  });
  for (i = 0; i < 4; i++) for (j = 4; j < 9; j++) netE.push([i, j]);
  for (i = 4; i < 9; i++) for (j = 9; j < 12; j++) netE.push([i, j]);
  /* the 12 nodes land on the four loops of the command key, 3 per loop */
  var CY = -40, a = 13, cmd = new Path2D(), LEN = 34.85 * a, R = Math.PI / 180;
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function (q) {
    var x = q[0] * 2 * a, y = q[1] * 2 * a;
    [[x + q[0] * a, y], [x + q[0] * a * .707, y + q[1] * a * .707], [x, y + q[1] * a]].forEach(function (p) { logo.push([p[0] * .55, CY + p[1] * .55]); });
  });
  cmd.moveTo(-a, a); cmd.lineTo(-a, -2 * a);
  cmd.arc(-2 * a, -2 * a, a, 0, 90 * R, true); cmd.lineTo(2 * a, -a);
  cmd.arc(2 * a, -2 * a, a, 90 * R, 180 * R, true); cmd.lineTo(a, 2 * a);
  cmd.arc(2 * a, 2 * a, a, 180 * R, 270 * R, true); cmd.lineTo(-2 * a, a);
  cmd.arc(-2 * a, 2 * a, a, 270 * R, 0, true); cmd.closePath();

  function stroke(alpha, w, dash, off) {
    c.strokeStyle = 'rgba(181,224,138,' + alpha + ')'; c.lineWidth = w * 1.3;
    c.setLineDash(dash || []); c.lineDashOffset = off || 0;
  }
  /* a ring that tumbles in like a gyroscope, then settles flat */
  function ring(r, t, at, dir, dash, alpha) {
    var p = ease((t - at) / 1.1);
    if (!p) return;
    c.save(); c.rotate((1 - p) * dir * 2.4);
    c.scale(1, Math.max(.04, Math.abs(Math.cos((1 - p) * 7))));
    stroke(alpha * p, 1.4, dash, -t * dir * 18);
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
    c.restore();
  }
  function emblem(t) {
    c.save(); c.translate(0, CY); c.scale(.55, .55); c.lineCap = 'round';
    var glow = ease((t - 4.7) / .8), g = c.createRadialGradient(0, 0, 0, 0, 0, 120);
    g.addColorStop(0, 'rgba(181,224,138,' + .3 * glow + ')'); g.addColorStop(1, 'rgba(181,224,138,0)');
    c.fillStyle = g; c.fillRect(-120, -120, 240, 240);

    ring(180, t, 4.7, 1, [46, 14, 5, 14], .4);
    ring(130, t, 4.55, -1, [18, 13], .55);

    var tri = ease((t - 4.65) / .8);
    if (tri) {
      c.save(); c.rotate((1 - tri) * -2.1); stroke(.55, 1.4, [613 * tri, 613]);
      c.beginPath(); c.moveTo(0, -118); c.lineTo(102, 59); c.lineTo(-102, 59); c.closePath(); c.stroke();
      c.restore();
      stroke(.6 * tri, 1.4);
      c.beginPath(); c.arc(0, 0, 59, -1.57, -1.57 + 6.284 * tri); c.stroke();
    }
    var sweep = ease((t - 5) / .6);
    if (sweep) {
      var h = t * 2.6 - 12;
      stroke(.18 * sweep, 9); c.beginPath(); c.arc(0, 0, 155, h, h + 1.7); c.stroke();
      stroke(sweep, 2.6); c.beginPath(); c.arc(0, 0, 155, h, h + 1.7); c.stroke();
      dot([155 * Math.cos(h + 1.7), 155 * Math.sin(h + 1.7)], 4, '#efffdc');
    }
    var wave = (t - 5.45) / .8;
    if (wave > 0 && wave < 1) { stroke(.7 * (1 - wave), 3 * (1 - wave)); c.beginPath(); c.arc(0, 0, 50 + wave * 220, 0, 7); c.stroke(); }

    /* the symbol draws itself through the nodes, then does one coin flip */
    var draw = ease((t - 4.35) / .9), spin = ease((t - 5.35) / .9) * 6.2832;
    if (draw) {
      c.save(); c.rotate(spin);
      stroke(.22, 10, [LEN * draw, LEN]); c.stroke(cmd);
      stroke(1, 3.5, [LEN * draw, LEN]); c.stroke(cmd);
      if (t > 5.3) { c.setLineDash([34, LEN - 34]); c.lineDashOffset = -t * 260; c.strokeStyle = '#fbfff4'; c.stroke(cmd); }
      c.restore();
    }
    c.restore();
  }

  /* slim laser-pen arm riding a rail: it draws the commit graph live */
  var born = [], strokes = traces.map(function (path, k) {
    var t0 = .45 + k * .15;
    born[k] = t0 + .15;
    return { path: path, go: t0 + .04, end: t0 + .15, t0: t0 };
  });
  /* point a fraction h of the way along a trace, and the trace drawn up to it */
  function along(path, h, draw) {
    var len = path.slice(1).map(function (p, k) { return Math.hypot(p[0] - path[k][0], p[1] - path[k][1]); }),
        left = h * len.reduce(function (x, y) { return x + y; }), at = path[0];
    if (draw) { c.beginPath(); c.moveTo(at[0], at[1]); }
    for (var k = 0; k < len.length && left > 0; k++) {
      at = mix(path[k], path[k + 1], Math.min(1, left / len[k])); left -= len[k];
      if (draw) c.lineTo(at[0], at[1]);
    }
    if (draw) c.stroke();
    return at;
  }
  function board(t, fade) {
    var on = ease((t - 2.25) / .35), k;
    c.lineJoin = c.lineCap = 'round';
    strokes.forEach(function (st) {
      var h = clamp((t - st.go) / (st.end - st.go)), hot = clamp(1 - (t - st.end) * 2.2);
      if (!h) return;
      c.strokeStyle = 'rgba(181,224,138,' + .14 * fade + ')'; c.lineWidth = 8; along(st.path, h, true);
      c.strokeStyle = 'rgba(181,224,138,' + .8 * fade + ')'; c.lineWidth = 2; along(st.path, h, true);
      if (hot) { c.strokeStyle = 'rgba(244,255,230,' + hot * fade + ')'; c.lineWidth = 3.5; along(st.path, h, true); }
      if (on) dot(along(st.path, ((t - 2.25) * 2.4) % 1), 3.5, 'rgba(255,255,245,' + fade + ')');
    });
    c.globalAlpha = fade * clamp(t / .4);
    var g = c.createRadialGradient(0, -20, 0, 0, -20, 150);
    g.addColorStop(0, 'rgba(181,224,138,' + .4 * on + ')'); g.addColorStop(1, 'rgba(181,224,138,0)');
    c.fillStyle = g; c.fillRect(-150, -170, 300, 300);
    c.fillStyle = '#242c1f'; c.fillRect(-55, -75, 110, 110);
    c.strokeStyle = '#b5e08a'; c.lineWidth = 1.5; c.strokeRect(-55, -75, 110, 110);
    c.strokeStyle = 'rgba(181,224,138,' + (.25 + .6 * on) + ')'; c.strokeRect(-45, -65, 90, 90);
    for (k = 0; k < 4; k++) { dot([-55, left[k][0]], 3, '#d9f5b8'); dot([55, left[k][0]], 3, '#d9f5b8'); }
    dot([-36, -56], 2.5, '#b5e08a');
    c.textAlign = 'center';
    c.fillStyle = 'rgba(236,236,224,' + (.3 + .7 * on) + ')'; c.font = '26px "Palatino Linotype",Palatino,serif'; c.fillText('KAIEF', 0, -15);
    c.fillStyle = '#b5e08a'; c.font = '10px ui-monospace,Consolas,monospace'; c.fillText('kaiefrana/main', 0, 7);
    c.textAlign = 'start'; c.globalAlpha = 1;
  }
  function joint(p, r, turn) {
    dot(p, r, '#b5e08a'); dot(p, r - 2.5, '#222a1e');
    line(p, [p[0] + Math.cos(turn) * (r - 2.5), p[1] + Math.sin(turn) * (r - 2.5)], .9, 1.5);
  }
  function arm(tip, alpha, firing, t) {
    var x = tip[0] * .8, base = [x, 118], w = [tip[0], tip[1] + 36], L = 108,
        dx = w[0] - x, dy = w[1] - 118, d = Math.min(Math.hypot(dx, dy), L * 2 - 1),
        a = Math.atan2(dy, dx), b = Math.acos(d / (2 * L)),
        el2 = [x + L * Math.cos(a - b), 118 + L * Math.sin(a - b)],
        wr = [x + d * Math.cos(a), 118 + d * Math.sin(a)], k;
    c.globalAlpha = alpha; c.lineCap = 'round';
    line([-290, 140], [290, 140], .3, 2);
    for (k = -280; k <= 280; k += 20) line([k, 144], [k, 148], .25);
    c.fillStyle = '#333d29'; c.strokeStyle = '#8fb36a'; c.lineWidth = 1.2;
    c.beginPath(); c.rect(x - 22, 126, 44, 12); c.fill(); c.stroke();
    line([x, 126], base, .8, 5);
    [[base, el2, 6], [el2, wr, 4]].forEach(function (q) {
      line(q[0], q[1], .85, q[2]); c.strokeStyle = '#2c3524'; c.lineWidth = q[2] - 2; c.stroke();
    });
    joint(base, 8, a * 4); joint(el2, 7, b * 6); joint(wr, 5.5, t * 8);
    var nib = [wr[0], wr[1] - 17];
    line(wr, nib, .95, 2.5); line([wr[0] - 6, wr[1] - 8], [wr[0] + 6, wr[1] - 8], .8, 2); dot(nib, 2.5, '#efffdc');
    if (firing) {
      line(nib, tip, .35, 7); line(nib, tip, 1, 1.5); dot(tip, 5 + Math.random() * 3, 'rgba(239,255,220,.8)');
      for (k = 0; k < 7; k++) {
        var an = Math.random() * 6.28, r = 5 + Math.random() * 16;
        line(mix(tip, [tip[0] + Math.cos(an) * r, tip[1] + Math.sin(an) * r], .5), [tip[0] + Math.cos(an) * r, tip[1] + Math.sin(an) * r], .9);
      }
    }
    c.globalAlpha = 1;
  }

  /* AI: a noisy picture goes in on the left, the network cleans it up and answers on the right */
  var art = ['.##...##.', '#..#.#..#', '#..#.#..#', '.#######.', '...#.#...', '.#######.', '#..#.#..#', '#..#.#..#', '.##...##.'], px = [];
  art.forEach(function (row, r) { for (var q = 0; q < 9; q++) if (row[q] === '#') px.push([(q - 4) * 8, (r - 4) * 8]); });
  function box(x, y, alpha) {
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function (q) {
      var p = [x + q[0] * 44, y + q[1] * 44];
      line(p, [p[0] - q[0] * 12, p[1]], alpha, 1.5); line(p, [p[0], p[1] - q[1] * 12], alpha, 1.5);
    });
  }
  function square(x, y, alpha) { c.fillStyle = 'rgba(217,245,184,' + alpha + ')'; c.fillRect(x - 3.5, y - 3.5, 7, 7); }
  function label(txt, x, y) { c.fillStyle = '#a9ad9c'; c.font = '12px ui-monospace,Consolas,monospace'; c.textAlign = 'center'; c.fillText(txt, x, y); c.textAlign = 'start'; }

  function brain(t, P, fade) {
    var u = t - 3.2, n, q;
    c.globalAlpha = fade;
    box(-270, -20, .7); label('input', -270, 45);
    for (var r = 0; r < 9; r++) for (q = 0; q < 9; q++) if (u > q * .035) {
      var noisy = (r * 7 + q * 3) % 11 === 0 && Math.sin(t * 14 + r * q) > 0;
      square(-270 + (q - 4) * 8, -20 + (r - 4) * 8, noisy ? .5 : art[r][q] === '#' ? .75 : .06);
    }
    var scan = -62 + (u * 130) % 84;
    if (u < 1.2) line([-312, scan], [-228, scan], .9, 1.5);
    netE.forEach(function (e, k) {
      var layer = e[0] > 3 ? 1 : 0;
      line(P[e[0]], P[e[1]], .13);
      var h = (u - (layer ? 1.55 : .8) - (k % 5) * .035) / .36;
      if (h > 0 && h < 1) {
        var head = mix(P[e[0]], P[e[1]], h);
        line(mix(P[e[0]], P[e[1]], clamp(h - .3)), head, .9, 2); dot(head, 2.2, '#f4ffe6');
      }
    });
    var att = Math.sin(clamp((u - 1.1) / .55) * 3.14);
    if (att > .01) {
      c.strokeStyle = 'rgba(240,205,135,' + att + ')'; c.setLineDash([8, 6]); c.lineDashOffset = -t * 70;
      for (n = 4; n < 9; n++) for (q = n + 1; q < 9; q++) {
        c.lineWidth = (n + q) % 3 ? .8 : 2;
        c.beginPath(); c.moveTo(P[n][0], P[n][1]);
        c.quadraticCurveTo((q - n) * 22 * ((n % 2) ? 1 : -1), (P[n][1] + P[q][1]) / 2, P[q][0], P[q][1]); c.stroke();
      }
      c.setLineDash([]); label('attention', 0, -182);
    }
    for (n = 0; n < px.length; n++) {
      var f = (u - .35 - (n % 12) * .045) / .42;
      if (f > 0 && f < 1) { var at = mix([-270 + px[n][0], -20 + px[n][1]], P[n % 4], ease(f)); square(at[0], at[1], 1 - f * .4); }
    }
    for (var m = 0; m < 12; m++) {
      var ch = clamp(1 - Math.abs(u - (m < 4 ? .85 : m < 9 ? 1.4 : 1.95)) * 2.8);
      if (ch) {
        dot(P[m], 10 + ch * 12, 'rgba(181,224,138,' + ch * .28 + ')');
        c.strokeStyle = '#d9f5b8'; c.lineWidth = 1.5; c.beginPath(); c.arc(P[m][0], P[m][1], 10 + ch * 5, t * 5, t * 5 + ch * 5); c.stroke();
      }
    }
    var score = ease((u - 2.1) / .5);
    ['command', 'hash', 'star'].forEach(function (name, k) {
      var y = 62 + k * 20, v = [98, 1, 1][k] * score;
      c.fillStyle = 'rgba(181,224,138,.18)'; c.fillRect(232, y, 76, 3);
      c.fillStyle = '#b5e08a'; c.fillRect(232, y, .76 * v, 3);
      label(name + ' ' + Math.round(v) + '%', 270, y - 4);
    });
    c.globalAlpha = 1;
  }

  /* the answer: pixels assemble, then travel to the centre and become the logo */
  function output(t, P) {
    var u = t - 3.2, go = ease((t - 5.95) / .65), gone = ease((t - 6.5) / .45);
    if (u < 1.2 || gone >= 1) return;
    var x = 270 * (1 - go), y = -20 - 20 * go;
    c.globalAlpha = (1 - gone) * clamp((u - 1.2) / .3);
    box(x, y, .8 * (1 - go)); if (go < .1) label('output', x, -74);
    px.forEach(function (p, n) {
      var f = (u - 1.95 - (n % 12) * .022) / .36;
      if (f <= 0) return;
      var at = mix(P[9 + n % 3], [x + p[0], y + p[1]], ease(f));
      var k = 1 - .45 * go; square(x + (at[0] - x) * k, y + (at[1] - y) * k, 1);
    });
    c.globalAlpha = 1;
  }

  function frame(now) {
    if (dead) return;
    if (start === null) start = now;
    var t = (now - start) / 1000, m1 = ease((t - 2.7) / .65), m2 = ease((t - 5.9) / .75);
    c.clearRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.scale(S, S);

    var P = git.map(function (g, k) { return mix(mix(g, net[k], m1), logo[k], m2); });
    var placed = born.filter(function (b) { return t >= b; }).length;

    if (m1 < .5) board(t, 1 - m1 * 2);
    if (m1 > 0 && m2 < 1) brain(t, P, clamp(m1 * 2 - 1) * (1 - m2));
    output(t, P);
    emblem(t - 2.05);

    for (var k = 0; k < 12; k++) if (t >= born[k]) {
      var age = t - born[k], pop = age < .25 ? Math.sin(age / .25 * 3.14) * 5 : 0;
      dot(P[k], (11 + pop) * (1 - m2), 'rgba(181,224,138,.14)');
      dot(P[k], (5.5 - 2.5 * m2 + pop * .5) * (1 - ease((t - 7.05) / .4)), '#d9f5b8');
    }
    if (t < 3) {
      var tip = traces[0][0], firing = false, prev = tip;
      for (var i = 0; i < strokes.length; i++) {
        var st = strokes[i];
        if (t < st.t0) break;
        firing = t >= st.go && t < st.end;
        tip = t < st.go ? mix(prev, st.path[0], ease((t - st.t0) / (st.go - st.t0))) : along(st.path, clamp((t - st.go) / (st.end - st.go)));
        prev = st.path[3];
      }
      var out = ease((t - 2.55) / .4);
      arm(mix(tip, [tip[0], 80], out), clamp(t / .3) * (1 - out), firing, t);
    }
    c.restore();

    status.textContent = t < 2.25 ? 'Etching the chip, ' + placed + ' of 12' : t < 2.9 ? 'Powering on' : t < 5.1 ? 'Reading the input' : t < 5.9 ? 'Writing the output' : 'Systems online';
    if (t > 7.3) title.classList.add('on');
    if (t > 9.2 && (document.readyState === 'complete' || t > 12)) done();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

(function(){if(location.pathname.indexOf('/admin')===0)return;var lastAct=Date.now();function bump(){lastAct=Date.now();try{localStorage.setItem('kaiefIntroAt',String(lastAct))}catch(e){}}['mousemove','keydown','click','scroll','touchstart'].forEach(function(ev){window.addEventListener(ev,bump,{passive:true})});setInterval(function(){if(Date.now()-lastAct>300000){try{sessionStorage.removeItem('kaiefIntro');localStorage.removeItem('kaiefIntroAt')}catch(e){}location.reload()}},15000);document.addEventListener('visibilitychange',function(){if(!document.hidden&&Date.now()-lastAct>300000){try{sessionStorage.removeItem('kaiefIntro');localStorage.removeItem('kaiefIntroAt')}catch(e){}location.reload()}})})();