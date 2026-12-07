// Mini me. A small drawing of Klemen on the home page. On wide screens a rope
// drops from under the name, he climbs down it, walks over to "Book a call"
// and holds up a sign. On phones he walks in from the right instead.
// He plays once per visit. With reduced motion, on later visits in the same
// tab, or when arriving by page flip, he is already standing by the link.
// Everything is drawn in SVG with currentColor, so dark mode just works.
(function () {
  'use strict';
  var SIGN_TEXT = 'say hi!';
  var KEY = 'ka-mini';
  var NS = 'http://www.w3.org/2000/svg';

  var sheet = document.querySelector('.sheet');
  var head = document.querySelector('.head');
  var about = document.querySelector('section[aria-labelledby="h-about"]');
  if (!sheet || !head || !about || !window.requestAnimationFrame || !window.Promise) return;
  var link = about.querySelector('a[data-booking]');
  var text = about.querySelector('.text');
  var how = about.querySelector('a[href="/consulting/"]');
  if (!link || !text || !how) return;
  var arrow = link.querySelector('.arrow') || link;
  var linkRow = link.parentNode;
  var howRow = how.parentNode;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- Body plan, in px. (0, 0) is the ground between his feet. ----------
  var HIP_Y = -15.5;            // hips when standing
  var THIGH = 6, SHIN = 6;
  var UPPER = 5.4, FORE = 5.2;
  var RX = 12.5;                // the rope hangs this far in front of him
  var STRIDE = 9, STEP_MS = 340;
  var SIGN_HAND = { x: -11.8, y: -31 };

  // ---------- Drawing ----------
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  var wrap = document.createElement('div');
  wrap.className = 'mini';
  wrap.setAttribute('aria-hidden', 'true');

  var ropeSvg = el('svg', { width: 1, height: 1 }, wrap);
  var ropeLine = el('path', { class: 'l', 'stroke-width': 1.5 }, ropeSvg);
  var ropeKnot = el('circle', { class: 'f', r: 1.5 }, ropeSvg);

  var fig = el('svg', { class: 'mini-fig', viewBox: '-60 -95 120 110', width: 120, height: 110 }, wrap);

  // The sign, held up on a wooden stick. Drawn first so he is in front of it.
  var gSign = el('g', {}, fig);
  el('rect', { class: 'o', x: -1.2, y: -42, width: 2.4, height: 49, rx: .7, 'stroke-width': .9 }, gSign);
  el('path', { class: 'l', 'stroke-width': .45, d: 'M-.3,-26 L-.3,-17 M.4,-12 L.4,-5 M-.2,0 L-.2,4' }, gSign);
  var gBoard = el('g', { transform: 'translate(0,-38) rotate(-3)' }, gSign);
  var board = el('rect', { class: 'o mini-hit', x: -21, y: -8.5, width: 42, height: 17, rx: 1.2, 'stroke-width': 1.1 }, gBoard);
  el('circle', { class: 'f', cx: 0, cy: -6.4, r: .55 }, gBoard);
  el('circle', { class: 'f', cx: 0, cy: 6.4, r: .55 }, gBoard);
  var label = el('text', { x: 0, y: 3.5, 'text-anchor': 'middle' }, gBoard);
  label.textContent = SIGN_TEXT;

  var layerBack = el('g', {}, fig);   // the far arm, when he is side on
  var layerLegs = el('g', {}, fig);
  var gTorso = el('g', {}, fig);
  var gHead = el('g', {}, fig);
  var layerFront = el('g', {}, fig);

  var SHOE = 'M-2.4,-1 C-2.6,-3.4 -1,-4.2 .6,-4 C2.2,-3.8 4.2,-3 4.9,-1.6 C5.3,-.7 4.8,0 3.8,0 L-1.6,0 C-2.2,0 -2.4,-.4 -2.4,-1 Z';
  var legs = [0, 1].map(function () {
    var g = el('g', {}, layerLegs);
    var leg = {
      g: g,
      out: el('path', { class: 't-out', 'stroke-width': 5.6, style: 'stroke-linecap:butt' }, g),
      inn: el('path', { class: 't-in', 'stroke-width': 3.6, style: 'stroke-linecap:butt' }, g),
      shoe: el('g', {}, g)
    };
    el('path', { class: 'k', d: SHOE, 'stroke-width': .7 }, leg.shoe);
    el('path', { class: 'lace', 'stroke-width': .5, d: 'M.4,-2.9 L1.8,-2.2' }, leg.shoe);
    return leg;
  });

  // Trousers top, shirt, belt, collar and buttons. Origin at the hips.
  el('path', { class: 'o', 'stroke-width': 1, d: 'M-5.9,-1.5 L5.9,-1.5 L6,2.5 Q0,3.7 -6,2.5 Z' }, gTorso);
  el('path', { class: 'l', 'stroke-width': .55, d: 'M-4.7,-.4 Q-3.6,.6 -3.5,2.2 M4.7,-.4 Q3.6,.6 3.5,2.2' }, gTorso);
  el('path', { class: 'o', 'stroke-width': 1.1, d: 'M-6,-1.8 C-6.4,-5 -6.6,-8 -5.6,-9.6 Q-4.6,-10.8 -3,-10.9 L3,-10.9 Q4.6,-10.8 5.6,-9.6 C6.6,-8 6.4,-5 6,-1.8 Z' }, gTorso);
  el('rect', { class: 'k', x: -6.2, y: -2.6, width: 12.4, height: 2, rx: .4, 'stroke-width': .6 }, gTorso);
  var gShirtFront = el('g', {}, gTorso);
  el('rect', { class: 'o', x: -1.25, y: -2.9, width: 2.5, height: 2.6, rx: .4, 'stroke-width': .7 }, gShirtFront);
  el('path', { class: 'l', 'stroke-width': .5, d: 'M0,-8.2 L0,-3' }, gShirtFront);
  el('circle', { class: 'f', cx: .9, cy: -6.4, r: .45 }, gShirtFront);
  el('circle', { class: 'f', cx: .9, cy: -4.3, r: .45 }, gShirtFront);
  el('path', { class: 'o', 'stroke-width': .8, d: 'M-3.8,-10.9 L-.2,-10.6 L-1.5,-7.5 Z M3.8,-10.9 L.2,-10.6 L1.5,-7.5 Z' }, gShirtFront);

  // Head. Origin at its centre.
  var gEars = el('g', {}, gHead);
  el('circle', { class: 'o', 'stroke-width': 1, cx: -8.9, cy: .9, r: 2.3 }, gEars);
  el('circle', { class: 'o', 'stroke-width': 1, cx: 8.9, cy: .9, r: 2.3 }, gEars);
  el('circle', { class: 'o', 'stroke-width': 1.1, cx: 0, cy: 0, r: 9.2 }, gHead);
  var gFace = el('g', {}, gHead);
  var stubble = '';
  [[-5.9, 4.6], [-6.1, 6], [-5.3, 7.2], [-4.1, 8.1], [-2.6, 8.7], [-1, 9], [1, 9], [2.6, 8.7], [4.1, 8.1],
   [5.3, 7.2], [6.1, 6], [5.9, 4.6], [-4.6, 5.8], [4.6, 5.8], [-3.6, 6.9], [3.6, 6.9]].forEach(function (p) {
    stubble += 'M' + p[0] + ',' + p[1] + 'm-.32,0a.32,.32 0 1,0 .64,0a.32,.32 0 1,0 -.64,0';
  });
  el('path', { class: 'stub', d: stubble }, gFace);
  var eyesOpen = el('g', {}, gFace);
  el('circle', { class: 'w', 'stroke-width': .8, cx: -4.1, cy: .7, r: 2.4 }, eyesOpen);
  el('circle', { class: 'w', 'stroke-width': .8, cx: 4.1, cy: .7, r: 2.4 }, eyesOpen);
  var pupils = el('g', {}, eyesOpen);
  el('circle', { class: 'p', cx: -4.1, cy: .9, r: 1.3 }, pupils);
  el('circle', { class: 'p', cx: 4.1, cy: .9, r: 1.3 }, pupils);
  el('circle', { class: 'hl', cx: -4.55, cy: .45, r: .42 }, pupils);
  el('circle', { class: 'hl', cx: 3.65, cy: .45, r: .42 }, pupils);
  var eyesShut = el('path', { class: 'l', 'stroke-width': .9, d: 'M-6.3,1 Q-4.1,2.2 -1.9,1 M1.9,1 Q4.1,2.2 6.3,1' }, gFace);
  var eyesHappy = el('path', { class: 'l', 'stroke-width': 1, d: 'M-6.2,1.8 Q-4.1,-.9 -2,1.8 M2,1.8 Q4.1,-.9 6.2,1.8' }, gFace);
  el('path', { class: 'l', 'stroke-width': 1.45, d: 'M-6.7,-2.5 Q-4.6,-4.1 -2.3,-3.1 M2.3,-3.1 Q4.6,-4.1 6.7,-2.5' }, gFace);
  el('path', { class: 'l', 'stroke-width': .7, d: 'M-.8,3.4 Q0,4.1 .8,3.4' }, gFace);
  el('path', { class: 'k', 'stroke-width': .7, d: 'M-3.3,4.9 Q0,5.7 3.3,4.9 Q2.7,8.1 0,8.1 Q-2.7,8.1 -3.3,4.9 Z' }, gFace);
  var hair = el('path', {
    class: 'k', 'stroke-width': .7,
    d: 'M-9.2,-.8 L-10.4,-5.6 L-9,-6.6 L-10.2,-10.2 L-7,-9.8 L-7.2,-13.4 L-3.8,-11.2 L-2,-14.6 L.8,-11.6 ' +
       'L3.6,-14.2 L5,-10.8 L8.4,-12.2 L8.1,-8.6 L10.6,-8 L9.3,-5.4 L10.2,-3 L9.2,-.8 L8,-3.9 L6,-3 L4.6,-5.2 ' +
       'L2.4,-3.9 L.6,-5.6 L-1.6,-4.1 L-3.2,-5.6 L-5.4,-3.8 L-6.8,-5.3 L-8.2,-2.8 Z'
  }, gHead);

  var arms = [0, 1].map(function () {
    var g = el('g', {}, layerFront);
    return {
      g: g,
      out: el('path', { class: 't-out', 'stroke-width': 4.2 }, g),
      inn: el('path', { class: 't-in', 'stroke-width': 2.3 }, g),
      hand: el('circle', { class: 'o', 'stroke-width': .9, r: 1.9 }, g)
    };
  });

  sheet.appendChild(wrap);

  // ---------- State ----------
  var S = {
    x: 0, y: 0, jump: 0, breath: 0,
    hip: { x: 0, y: HIP_Y }, lean: 0, turn: 0, look: 0, tilt: 0,
    feet: [{ x: -3.1, y: 0, a: 0, s: -1 }, { x: 3.1, y: 0, a: 0, s: 1 }],
    hands: [{ x: -8.6, y: -16.6 }, { x: 8.6, y: -16.6 }],
    knee: [-1, 1], elbow: [[-1, .7], [1, .7]],
    sign: 0, signOp: 0, signY: 0, signRot: 0,
    eyes: 'open', clip: null, armsFront: false
  };
  var rope = { on: false, x: 0, top: 0, bottom: 0, sway: 0 };

  function n(v) { return Math.round(v * 100) / 100; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeIn(t) { return t * t; }
  function easeOut(t) { return 1 - (1 - t) * (1 - t); }
  function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function easeOutBack(t) { var u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; }

  function rot(x, y, deg) {
    var r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [x * c - y * s, x * s + y * c];
  }
  function squeeze() { return 1 - .3 * Math.abs(S.turn); }   // narrower when side on
  function torsoPt(lx, ly) {
    var p = rot(lx * squeeze(), ly, S.lean);
    return [S.hip.x + p[0], S.hip.y + S.breath + p[1]];
  }
  function shoulder(i) {
    var sd = i ? 1 : -1, t = S.turn;
    return torsoPt(sd * 5.8 * (1 - .8 * Math.abs(t)) + t * 1.2, -9.8);
  }
  function hipJoint(i) {
    var sd = i ? 1 : -1, t = S.turn;
    return torsoPt(sd * 3 * (1 - .75 * Math.abs(t)) + t * .5, .8);
  }
  function restHand(i) {
    var sh = shoulder(i), sd = i ? 1 : -1;
    return { x: sh[0] + sd * 1.3 * (1 - .7 * Math.abs(S.turn)), y: sh[1] + 10 };
  }

  // Two bone IK. Of the two possible joints, picks the one that points
  // along (px, py), so knees bend forward and elbows stick out.
  function ik(ax, ay, bx, by, l1, l2, px, py) {
    var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || .001, L = l1 + l2;
    if (d > L * .999) { var k = d / (L * .999); l1 *= k; l2 *= k; }
    var c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    var al = Math.acos(c), th = Math.atan2(dy, dx);
    var j1 = [ax + l1 * Math.cos(th + al), ay + l1 * Math.sin(th + al)];
    var j2 = [ax + l1 * Math.cos(th - al), ay + l1 * Math.sin(th - al)];
    var mx = (ax + bx) / 2, my = (ay + by) / 2;
    return (j1[0] - mx) * px + (j1[1] - my) * py >= (j2[0] - mx) * px + (j2[1] - my) * py ? j1 : j2;
  }

  function pt(p) { return n(p[0]) + ',' + n(p[1]); }
  function show(e, on) { if (on) e.removeAttribute('display'); else e.setAttribute('display', 'none'); }

  var legOrder = '', armOrder = '', lastEyes = '';
  function layer() {
    var t = S.turn;
    var lo = t > .3 ? 'r' : t < -.3 ? 'l' : 'f';
    if (lo !== legOrder) {
      legOrder = lo;
      var nearLeg = lo === 'l' ? 1 : 0;   // side on, the leg nearer to us goes on top
      layerLegs.appendChild(legs[1 - nearLeg].g);
      layerLegs.appendChild(legs[nearLeg].g);
    }
    var ao = S.armsFront || Math.abs(t) <= .5 ? 'f' : t > 0 ? 'r' : 'l';
    if (ao !== armOrder) {
      armOrder = ao;
      if (ao === 'f') { layerFront.appendChild(arms[0].g); layerFront.appendChild(arms[1].g); }
      else { var far = ao === 'r' ? 1 : 0; layerBack.appendChild(arms[far].g); layerFront.appendChild(arms[1 - far].g); }
    }
  }

  function render() {
    var top = S.y - 95 + S.jump;
    fig.style.transform = 'translate(' + n(S.x - 60) + 'px,' + n(top) + 'px)';
    if (S.clip != null && top + 40 > S.clip) S.clip = null;   // fully out from under the line
    fig.style.clipPath = S.clip != null ? 'inset(' + n(Math.max(0, S.clip - top)) + 'px 0 0 0)' : '';
    layer();
    var t = S.turn, i;

    for (i = 0; i < 2; i++) {
      var f = S.feet[i], lg = legs[i], hj = hipJoint(i);
      var a = f.a * Math.PI / 180;
      var ank = [f.x + f.s * (.6 * Math.cos(a) + 3 * Math.sin(a)), f.y + (.6 * Math.sin(a) - 3 * Math.cos(a))];
      var kn = ik(hj[0], hj[1], ank[0], ank[1], THIGH, SHIN, S.knee[i], 0);
      var d = 'M' + n(hj[0]) + ',' + n(hj[1] - 2.2) + 'L' + pt(hj) + 'L' + pt(kn) + 'L' + pt(ank);
      lg.out.setAttribute('d', d);
      lg.inn.setAttribute('d', d);
      lg.shoe.setAttribute('transform', 'translate(' + n(f.x) + ',' + n(f.y) + ') scale(' + n(f.s) + ',1) rotate(' + n(f.a) + ')');
    }

    gTorso.setAttribute('transform', 'translate(' + n(S.hip.x) + ',' + n(S.hip.y + S.breath) + ') rotate(' + n(S.lean) + ') scale(' + n(squeeze()) + ',1)');
    gShirtFront.setAttribute('transform', 'translate(' + n(t * 1.8) + ',0)');

    var hc = torsoPt(t * .6, -20.4);
    gHead.setAttribute('transform', 'translate(' + pt(hc) + ') rotate(' + n(S.lean * .5 + S.tilt) + ')');
    gFace.setAttribute('transform', 'translate(' + n(t * 2.1) + ',0)');
    pupils.setAttribute('transform', 'translate(' + n(S.look * .85) + ',0)');
    hair.setAttribute('transform', 'translate(' + n(t * .5) + ',0)');
    gEars.setAttribute('transform', 'translate(' + n(-t * 1.3) + ',0)');
    if (S.eyes !== lastEyes) {
      lastEyes = S.eyes;
      show(eyesOpen, S.eyes === 'open');
      show(eyesShut, S.eyes === 'shut');
      show(eyesHappy, S.eyes === 'happy');
    }

    for (i = 0; i < 2; i++) {
      var sh = shoulder(i), h = S.hands[i], am = arms[i];
      var el2 = ik(sh[0], sh[1], h.x, h.y, UPPER, FORE, S.elbow[i][0], S.elbow[i][1]);
      var da = 'M' + pt(sh) + 'L' + pt(el2) + 'L' + n(h.x) + ',' + n(h.y);
      am.out.setAttribute('d', da);
      am.inn.setAttribute('d', da);
      am.hand.setAttribute('cx', n(h.x));
      am.hand.setAttribute('cy', n(h.y));
    }

    if (S.signOp > 0) {
      var sh0 = S.hands[0], sc = .3 + .7 * clamp(S.sign, 0, 1.2);
      gSign.setAttribute('transform', 'translate(' + n(sh0.x) + ',' + n(sh0.y + S.signY + (1 - S.sign) * 14) + ') rotate(' + n(S.signRot) + ') scale(' + n(sc) + ')');
      gSign.style.opacity = S.signOp >= 1 ? '' : n(S.signOp);
      show(gSign, true);
    } else show(gSign, false);

    if (rope.on) {
      var dr = 'M' + n(rope.x) + ',' + n(rope.top) + 'Q' + n(rope.x) + ',' + n((rope.top + rope.bottom) / 2) + ' ' + n(rope.x + rope.sway) + ',' + n(rope.bottom);
      ropeLine.setAttribute('d', dr);
      ropeKnot.setAttribute('cx', n(rope.x + rope.sway));
      ropeKnot.setAttribute('cy', n(rope.bottom));
      show(ropeSvg, true);
    } else show(ropeSvg, false);
  }

  // ---------- Timing: one animation loop runs every active tween ----------
  var tasks = [], looping = false, gen = 0, done = false, busy = false, excited = false, visible = true;
  var nextBlink = 0, blinkEnd = 0, nextWave = 0;

  function idleOn() { return done && !reduced && visible; }
  function frame(now) {
    looping = false;
    var list = tasks;
    tasks = [];
    for (var i = 0; i < list.length; i++) if (list[i](now) !== false) tasks.push(list[i]);
    idle(now);
    render();
    if (tasks.length || idleOn()) schedule();
  }
  function schedule() { if (!looping) { looping = true; requestAnimationFrame(frame); } }
  function run(ms, fn) {
    var g = gen;
    return new Promise(function (resolve) {
      var t0 = performance.now();
      tasks.push(function (now) {
        if (g !== gen) { resolve(); return false; }
        var p = ms > 0 ? clamp((now - t0) / ms, 0, 1) : 1;
        fn(p, now);
        if (p >= 1) { resolve(); return false; }
      });
      schedule();
    });
  }
  function wait(ms) { return run(ms, function () {}); }

  function idle(now) {
    if (reduced) return;
    if (!nextBlink) nextBlink = now + 1800 + Math.random() * 2000;
    if (now > nextBlink) { blinkEnd = now + 130; nextBlink = now + 2600 + Math.random() * 3000; }
    S.eyes = excited && done ? 'happy' : now < blinkEnd ? 'shut' : 'open';
    if (!done) return;
    S.breath = -.3 * Math.sin(now / 640);
    S.signRot = 1.8 * Math.sin(now / 900);
    S.signY = excited ? -2.6 * Math.abs(Math.sin(now / 105)) : S.signY * .8;
    if (!busy && !excited && now > nextWave) { nextWave = now + 8000 + Math.random() * 5000; wave(2); }
  }

  // ---------- Poses ----------
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function mix(a, b, p) {
    if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * p : b;
    if (Array.isArray(b)) return b.map(function (v, i) { return mix(a && a[i], v, p); });
    var o = {};
    for (var k in b) o[k] = mix(a && a[k], b[k], p);
    return o;
  }
  function apply(o) { for (var k in o) S[k] = copy(o[k]); }
  function blendTo(pose, ms, ease) {
    var from = {};
    for (var k in pose) from[k] = copy(S[k]);
    return run(ms, function (p) { var m = mix(from, pose, ease(p)); for (var k in m) S[k] = m[k]; });
  }

  function stand() {
    return {
      hip: { x: 0, y: HIP_Y }, lean: 0, turn: 0, tilt: 0,
      feet: [{ x: -3.1, y: 0, a: 0, s: -1 }, { x: 3.1, y: 0, a: 0, s: 1 }],
      hands: [{ x: -7.5, y: -15 }, { x: 7.5, y: -15 }],
      knee: [-1, 1], elbow: [[-1, .7], [1, .7]]
    };
  }
  function holdingSign() {
    var p = stand();
    p.hands[0] = { x: SIGN_HAND.x, y: SIGN_HAND.y };
    p.elbow[0] = [-1, .4];
    p.look = .45;
    return p;
  }
  function walkReady(dir) {
    return {
      hip: { x: 0, y: HIP_Y }, lean: 0, turn: dir, look: dir, tilt: 0,
      feet: [{ x: -.9, y: 0, a: 0, s: dir }, { x: .9, y: 0, a: 0, s: dir }],
      knee: [dir, dir], elbow: [[-dir, .4], [-dir, .4]]
    };
  }
  function onRope() {
    return {
      hip: { x: 3.5, y: HIP_Y + .6 }, lean: -4, turn: 1, look: .7, tilt: 8,
      feet: [{ x: RX - 4, y: -7.5, a: 40, s: 1 }, { x: RX - 1.2, y: -4.4, a: 12, s: 1 }],
      knee: [1, 1], elbow: [[-.2, 1], [-.2, 1]]
    };
  }

  // ---------- Moves ----------

  // A walk with planted feet: the standing foot stays put on the ground while
  // the other one swings through, the hips dip at each footfall and rise as
  // the legs pass, and the arms swing against the legs.
  function walk(x1) {
    var x0 = S.x, dir = x1 >= x0 ? 1 : -1, D = Math.abs(x1 - x0);
    var steps = Math.max(2, Math.round(D / STRIDE) + 1), s = D / (steps - 1);
    var first = dir > 0 ? 0 : 1, lat = [-.9, .9];
    var plan = [], at = [x0 + S.feet[0].x, x0 + S.feet[1].x];
    for (var k = 0; k < steps; k++) {
      var j = (first + k) % 2, to = x0 + dir * Math.min(k + 1, steps - 1) * s + lat[j];
      plan.push({ j: j, from: at[j], to: to, other: at[1 - j] });
      at[j] = to;
    }
    S.knee = [dir, dir];
    S.elbow = [[-dir, .35], [-dir, .35]];
    S.turn = dir;
    S.look = dir;
    return run(steps * STEP_MS, function (p) {
      var tt = p * steps * STEP_MS, i = Math.min(steps - 1, Math.floor(tt / STEP_MS));
      var u = clamp(tt / STEP_MS - i, 0, 1), st = plan[i];
      var edge = i === 0 || i === steps - 1;
      var env = i === 0 ? smooth(u) : i === steps - 1 ? 1 - smooth(u) : 1;
      var bx;
      if (i === 0) bx = x0 + dir * s / 2 * u * u;
      else if (i === steps - 1) bx = x0 + dir * (s / 2 + (steps - 2) * s + s / 2 * (1 - (1 - u) * (1 - u)));
      else bx = x0 + dir * (s / 2 + (i - 1) * s + s * u);
      S.x = bx;

      var lift = (edge ? 2.2 : 3.2) * Math.sin(Math.PI * u);
      var ang = (edge ? .6 : 1) * (22 * (1 - u) - 12 * u) * Math.sin(Math.PI * u);
      S.feet[st.j] = { x: lerp(st.from, st.to, smooth(u)) - bx, y: -lift, a: ang, s: dir };
      S.feet[1 - st.j] = { x: st.other - bx, y: 0, a: 0, s: dir };

      var bob = Math.sin(Math.PI * u);
      S.hip = { x: dir * .5 * env, y: HIP_Y + (1.4 - 1.9 * bob) * env };
      S.lean = dir * 5 * env;
      S.tilt = dir * 1.2 * Math.sin(2 * Math.PI * u) * env;

      // Arms swing from the shoulder, against the legs.
      var sw = Math.cos(Math.PI * (i + u)) * .62 * env;
      for (var a = 0; a < 2; a++) {
        var th = (a === first ? 1 : -1) * sw, sh = shoulder(a);
        S.hands[a] = { x: sh[0] + dir * 9.6 * Math.sin(th), y: sh[1] + 9.6 * Math.cos(th) - (th > 0 ? 1.2 * th : 0) };
      }
    });
  }

  // From walking side on to facing us, with a little step on the spot.
  function turnFront() {
    var to = stand();
    to.look = .45;
    var from = {};
    for (var k in to) from[k] = copy(S[k]);
    return run(340, function (p) {
      var m = mix(from, to, easeInOut(p));
      for (var k in m) S[k] = m[k];
      S.feet[0].y = -1.6 * Math.sin(Math.PI * clamp(p * 2, 0, 1));
      S.feet[1].y = -1.6 * Math.sin(Math.PI * clamp(p * 2 - 1, 0, 1));
    });
  }

  function raiseSign() {
    var h0 = copy(S.hands[0]);
    S.elbow[0] = [-1, .4];
    return run(560, function (p) {
      var e = easeOutBack(p);
      S.hands[0] = { x: lerp(h0.x, SIGN_HAND.x, clamp(e, 0, 1)), y: lerp(h0.y, SIGN_HAND.y, e) };
      S.sign = e;
      S.signOp = clamp(p * 4, 0, 1);
    });
  }

  function wave(times) {
    busy = true;
    var g = gen, r = copy(S.hands[1]), up = 240, per = 300, ms = up * 2 + per * times;
    S.elbow[1] = [1, .6];
    return run(ms, function (p) {
      var t = p * ms, h = t < up ? easeOut(t / up) : t > ms - up ? 1 - easeInOut((t - ms + up) / up) : 1;
      var w = t > up && t < ms - up ? Math.sin((t - up) / per * Math.PI * 2) : 0;
      S.hands[1] = { x: lerp(r.x, 12 + w * 1.8, h), y: lerp(r.y, -32.4 + Math.abs(w) * .6, h) };
      S.tilt = 4 * h;
    }).then(function () { if (g === gen) busy = false; });
  }

  function hop() {
    if (!done || busy || reduced) return;
    busy = true;
    var g = gen, r = copy(S.hands[1]);
    run(540, function (p) {
      var t = p * 540;
      S.jump = 0;
      if (t < 100) S.hip.y = HIP_Y + 2 * easeOut(t / 100);
      else if (t < 440) {
        var u = (t - 100) / 340;
        S.jump = -11 * 4 * u * (1 - u);
        S.hip.y = HIP_Y + 2 * Math.max(0, 1 - u * 5);
        S.feet[0].y = S.feet[1].y = -1.4 * Math.sin(Math.PI * u);
        var h = Math.sin(Math.PI * u);
        S.hands[1] = { x: lerp(r.x, 11, h), y: lerp(r.y, -31, h) };
      } else {
        S.hip.y = HIP_Y + 1.6 * Math.sin(Math.PI * (t - 440) / 100);
        S.feet[0].y = S.feet[1].y = 0;
        S.hands[1] = r;
      }
    }).then(function () { if (g === gen) { busy = false; S.hip.y = HIP_Y; } });
  }

  // One hand under hand step down the rope. The lower hand holds on while he
  // lowers himself, the other hand moves down past it.
  var GRIP = -25.5;
  function climbStep(len, ms, hold) {
    var y0 = S.y, mv = 1 - hold, f0 = copy(S.feet);
    return run(ms, function (p) {
      var e = easeInOut(p), b = Math.sin(Math.PI * p);
      S.y = y0 + len * e;
      S.hands[hold] = { x: RX - .7, y: GRIP - len * e };
      S.hands[mv] = { x: RX - .7 - 3.2 * b, y: GRIP - len + len * smooth(p) };
      S.feet[0].y = f0[0].y - 1.4 * b;
      S.feet[1].y = f0[1].y - .8 * b;
      S.lean = -4 - 2 * b;
    });
  }
  function slide(dist, ms) {
    var y0 = S.y;
    return run(ms, function (p) {
      S.y = y0 + dist * easeInOut(p);
      S.lean = -4 + 2.5 * Math.sin(Math.PI * p);
      S.tilt = 8 + 4 * Math.sin(Math.PI * p);
    });
  }
  function retractRope() {
    var b0 = rope.bottom;
    return run(420, function (p) {
      rope.sway = 3 * (1 - p) * Math.sin(p * 14);
      rope.bottom = lerp(b0, rope.top, easeIn(p));
      if (p >= 1) rope.on = false;
    });
  }

  // ---------- Scripts ----------
  function live(g) { return g === gen; }

  function finish() {
    done = true;
    busy = false;
    markSeen();
    nextWave = performance.now() + 7000;
    schedule();
  }

  function present(g) {
    return turnFront().then(function () {
      if (!live(g)) return;
      return wait(140);
    }).then(function () {
      if (!live(g)) return;
      return raiseSign();
    }).then(function () {
      if (!live(g)) return;
      finish();
      return wave(2);
    });
  }

  function climbDown(m) {
    var g = gen, top = m.line, ground = m.ground;
    apply(onRope());
    S.x = m.ropeX - RX;
    S.y = top - 1;
    S.clip = top;
    S.armsFront = true;
    S.hands = [{ x: RX - .7, y: GRIP - 6 }, { x: RX - .7, y: GRIP }];
    S.sign = 0; S.signOp = 0;
    rope.on = true; rope.x = m.ropeX; rope.top = top; rope.bottom = top; rope.sway = 0;
    wrap.classList.add('on');

    var hold = 1, chain = run(520, function (p) { rope.bottom = lerp(top, ground - 2, easeOutBack(p)); })
      .then(function () { return wait(160); });
    function steps(k) {
      for (var i = 0; i < k; i++) {
        chain = chain.then(function () { if (!live(g)) return; var h = hold; hold = 1 - hold; return climbStep(6, 260, h); });
      }
    }
    steps(3);
    chain = chain.then(function () {
      if (!live(g)) return;
      var to = ground - 6 - 2 * 6, dist = to - S.y;
      return dist > 4 ? slide(dist, clamp(dist * 5.5, 450, 1300)) : null;
    });
    steps(2);
    return chain.then(function () {
      if (!live(g)) return;
      return wait(150);
    }).then(function () {
      if (!live(g)) return;
      // Let go and drop to the ground.
      var y0 = S.y;
      retractRope();
      S.armsFront = false;
      var fall = walkReady(1);
      fall.hip.y = HIP_Y - .4;
      fall.tilt = -4;
      fall.hands = [{ x: -9.5, y: -27.5 }, { x: 10.5, y: -28.5 }];
      fall.elbow = [[-.3, 1], [.3, 1]];
      return Promise.all([
        run(170, function (p) { S.y = lerp(y0, ground, p * p); }),
        blendTo(fall, 170, easeOut)
      ]);
    }).then(function () {
      if (!live(g)) return;
      // Land with bent knees, arms come down.
      var h0 = copy(S.hands);
      return run(320, function (p) {
        var d = p < .3 ? easeOut(p / .3) : 1 - easeInOut((p - .3) / .7);
        S.hip = { x: 0, y: HIP_Y + 2.6 * d };
        S.tilt = -4 * (1 - p);
        S.elbow = [[-1, .4], [-1, .4]];
        for (var a = 0; a < 2; a++) {
          var r = restHand(a), e = easeInOut(p);
          S.hands[a] = { x: lerp(h0[a].x, r.x, e), y: lerp(h0[a].y, r.y, e) };
        }
      });
    }).then(function () {
      if (!live(g)) return;
      return walk(m.finalX);
    }).then(function () {
      if (!live(g)) return;
      return present(g);
    });
  }

  function walkIn(m) {
    var g = gen, x0 = Math.min(m.finalX + 84, m.width - 14);
    if (x0 - m.finalX < 30) return settle(m);
    apply(walkReady(-1));
    S.hands = [restHand(0), restHand(1)];
    S.x = x0; S.y = m.ground;
    S.sign = 0; S.signOp = 0;
    wrap.classList.add('on');
    return walk(m.finalX).then(function () {
      if (!live(g)) return;
      return present(g);
    });
  }

  function settle(m) {
    gen++;
    tasks = [];
    apply(holdingSign());
    S.x = m.finalX; S.y = m.ground; S.jump = 0; S.breath = 0;
    S.sign = 1; S.signOp = 1; S.signY = 0; S.signRot = 0;
    S.clip = null; S.armsFront = false; S.eyes = 'open';
    rope.on = false;
    wrap.classList.add('on');
    finish();
    render();
  }

  // ---------- Layout ----------
  function box(e) {
    var x = 0, y = 0, o = e;
    while (o) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; }
    return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight };
  }
  // Positions in the sheet's coordinates. Offsets ignore the entrance
  // animation's transforms, so this is right even mid fade in.
  function measure() {
    var sb = box(sheet), hb = box(head), tb = box(text), ab = box(about);
    var m = { line: hb.y + hb.h - .5 - sb.y, width: sheet.clientWidth, gutter: tb.x - ab.x >= 90 };
    if (m.gutter) {
      var hw = box(howRow);
      m.finalX = tb.x - sb.x - 19;
      m.ground = hw.y + hw.h - 3 - sb.y;
      m.ropeX = m.finalX - 46 + RX;
    } else {
      var aw = box(arrow), lr = box(linkRow);
      m.finalX = aw.x + aw.w - sb.x + 40;
      m.ground = lr.y + lr.h / 2 - sb.y - (SIGN_HAND.y - 38);   // the sign lines up with the link
    }
    return m;
  }

  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function markSeen() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  function start() {
    var vt = document.documentElement.classList.contains('vt');
    if (reduced || vt || seen()) return settle(measure());
    wait(700).then(function () {
      var m = measure();
      return m.gutter ? climbDown(m) : walkIn(m);
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    requestAnimationFrame(start);
  });

  // If the layout changes width, skip to the end and stand in the new spot.
  var lastW = window.innerWidth, rt;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rt);
    rt = setTimeout(function () { settle(measure()); }, 120);
  });

  // Rest while he is off screen.
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible) schedule();
    }).observe(fig);
  }

  // He reacts to the link, and the sign works as a shortcut to it.
  function excite() {
    if (!done) return;
    excited = true;
    if (reduced) { S.eyes = 'happy'; render(); }
  }
  function calm() {
    excited = false;
    if (reduced) { S.eyes = 'open'; render(); }
  }
  [link, board].forEach(function (t) {
    t.addEventListener('mouseenter', excite);
    t.addEventListener('mouseleave', calm);
  });
  link.addEventListener('focus', excite);
  link.addEventListener('blur', calm);
  board.addEventListener('click', function () { link.click(); });
  link.addEventListener('click', hop);
})();
