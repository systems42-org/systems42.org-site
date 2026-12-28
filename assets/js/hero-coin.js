// Hero figure of the home page (_includes/hero-loops.svg) in 3D.
// Opening, once: close up on two cells of the spec, req42 and arc42, then the view zooms out.
// First act: the three loops draw themselves around the spec, one after the other.
// Second act: the loops fade, the spec grows, turns over and shows the code on its back. Two arrows
// run from one face around the edge to the other, without touching the coin: Implement (spec to
// code), Recover (code to spec). Later rounds start with the spec alone and large.
// The shapes come from the SVG; this script only projects them. Without it the figure stays with the
// three loops, flat, with the dots running (CSS). With reduced motion nothing moves at all.
(function () {
  'use strict';
  var svg = document.querySelector('.hero-loops');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!svg || reduced.matches || !window.IntersectionObserver) return;
  var plain = svg.cloneNode(true);   // to go back to when reduced motion is switched on later

  var NS = 'http://www.w3.org/2000/svg';
  var CX = 244, CY = 200;     // centre of the coin in the viewBox
  var DEPTH = 4;              // half the thickness of the coin
  var FOCAL = 560;            // distance of the eye: smaller means stronger perspective
  var GROWN = 1.5;            // size of the coin while it stands without the loops
  var DEG = Math.PI / 180;
  var SWAY = 13 * DEG;        // the slow swing to the left and right, half as wide while the coin is large
  var TILT_LOOPS = 7 * DEG, NOD = 4 * DEG, TILT_CODE = 25 * DEG;   // how far we look from above
  var STEPS = 44;             // segments per arrow

  // Opening, before the timeline starts at 0: hold, then zoom out until the first loop begins.
  var OPENING = -2.4, ZOOM_OUT = [-.7, 2.7], NAMES_OUT = [-.5, .7];
  var CLOSE = 14;             // how much larger everything is at the start
  var FOCUS = [0, 7.6, DEPTH];   // the point between the two cells

  // Timeline in seconds, then again from the start.
  var LENGTH = 28;
  var STEP_BACK = [1.6, 3], LOOPS_IN = [[2.7, 4.3], [4.4, 6], [6.1, 7.7]], LOOPS_OUT = [13, 13.7];   // Capture, Inspect, Resolve
  var STEP_UP = [13.1, 14.6];
  var TURN_TO_CODE = [15, 17.4], TURN_TO_SPEC = [20.8, 23.2];
  var ARROWS_OUT = [26.6, 27.4];

  function el(name, cls, parent) {
    var e = document.createElementNS(NS, name);
    if (cls) e.setAttribute('class', cls);
    if (parent) parent.appendChild(e);
    return e;
  }
  function ramp(t, span) { return Math.min(1, Math.max(0, (t - span[0]) / (span[1] - span[0]))); }
  function ease(u) { return u * u * (3 - 2 * u); }

  // Point of the coin's own space (x right, y down, z towards the viewer) to the viewBox.
  var turn = {}, tilt = {}, size = 1;
  var zoom = 1, shift = [0, 0];
  function project(point) {
    var p = [point[0] * size, point[1] * size, point[2] * size];
    var x = p[0] * turn.c - p[2] * turn.s, z = p[0] * turn.s + p[2] * turn.c;
    var y = p[1] * tilt.c + z * tilt.s;
    z = z * tilt.c - p[1] * tilt.s;
    var k = FOCAL / (FOCAL - z);
    return [CX + x * k * zoom + shift[0], CY + y * k * zoom + shift[1], k];
  }
  function polygon(points) {
    return 'M' + points.map(function (p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join('L') + 'Z';
  }
  function area(points) {
    return points.reduce(function (sum, p, i) {
      var q = points[(i + 1) % points.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0);
  }

  // A face: every rect becomes a path that is projected point by point, the label an affine transform.
  function Face(group, side) {
    this.group = group;
    function at(x, y) { return [side * (x - CX), y - CY, side * DEPTH]; }
    this.shapes = Array.prototype.map.call(group.querySelectorAll('rect'), function (rect) {
      var n = function (a) { return +rect.getAttribute(a); };
      var x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = n('rx'), points = [];
      [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(function (c) {
        for (var i = 0; i <= 6; i++) {
          var a = (c[2] + i * 15) * Math.PI / 180;
          points.push(at(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)));
        }
      });
      var path = el('path', rect.getAttribute('class'));
      rect.replaceWith(path);
      return { path: path, points: points };
    });
    this.labels = Array.prototype.map.call(group.querySelectorAll('text'), function (text) {
      var x = +text.getAttribute('x'), y = +text.getAttribute('y');
      return { text: text, x: x, y: y, scale: +(text.getAttribute('data-scale') || 1), at: [at(x, y), at(x + 1, y), at(x, y + 1)] };
    });
  }
  Face.prototype.draw = function () {
    this.shapes.forEach(function (s) { s.path.setAttribute('d', polygon(s.points.map(project))); });
    this.labels.forEach(function (l) {
      var o = project(l.at[0]), i = project(l.at[1]), j = project(l.at[2]);
      var m = [i[0] - o[0], i[1] - o[1], j[0] - o[0], j[1] - o[1]].map(function (v) { return v * l.scale; });
      l.text.setAttribute('transform', 'matrix(' + m.concat(
        o[0] - m[0] * l.x - m[2] * l.y, o[1] - m[1] * l.x - m[3] * l.y).join(' ') + ')');
    });
  };

  // A loop of the first act: its ring is drawn from the start to the arrow head. The dots set out
  // with it from the same point, the green one first, the blue one slower behind it. The ring is the
  // arc of the SVG, 292 degrees around (244 80).
  function Ring(group, drawn) {
    this.group = group; this.drawn = drawn;
    this.path = group.querySelector('.ring');
    this.full = this.path.getAttribute('d');
    this.words = group.querySelector('.words');
    this.dots = group.querySelectorAll('.orbit');
  }
  Ring.prototype.draw = function (t) {
    var u = ease(ramp(t, this.drawn)), start = 124, span = Math.max(4, 292 * u);
    var a = start * DEG, b = (start + span) * DEG;
    this.group.style.display = u > 0 ? '' : 'none';
    this.path.setAttribute('d', u === 1 ? this.full :
      'M' + (CX + 120 * Math.cos(a)) + ' ' + (80 + 120 * Math.sin(a)) +
      ' A120 120 0 ' + (span > 180 ? 1 : 0) + ' 1 ' + (CX + 120 * Math.cos(b)) + ' ' + (80 + 120 * Math.sin(b)));
    this.words.style.opacity = ease(ramp(t, [this.drawn[0] + .4, this.drawn[0] + 1.2]));
    var since = t - this.drawn[0];
    this.dots.forEach(function (d, i) {
      var run = Math.max(0, since - i * .5);
      var way = Math.min(run * (i ? 20 : 30), u < 1 ? span : Infinity);   // degrees, never ahead of the line
      d.style.opacity = Math.min(1, run * 5);
      d.style.transform = 'rotate(' + (start - 270 + way) + 'deg)';       // the SVG has the dots at the top
    });
  };

  var loops = svg.querySelector('.act-loops');
  var rings = Array.prototype.map.call(loops.querySelectorAll('.act-loop'), function (g, i) { return new Ring(g, LOOPS_IN[i]); });
  var coin = svg.querySelector('.coin');
  var behind = el('g', 'arrows'), before = el('g', 'arrows');
  svg.insertBefore(behind, coin);
  svg.insertBefore(before, coin.nextSibling);
  var edge = el('path', 'edge'), halo = el('path', 'halo');
  coin.insertBefore(edge, coin.firstChild);
  coin.insertBefore(halo, edge);   // keeps the arrows behind the coin clear of its outline
  var spec = new Face(svg.querySelector('.face-spec'), 1);
  var code = new Face(svg.querySelector('.face-code'), -1);

  // An arrow lies in the plane y = 0, at right angles to the coin. side 1 leaves the spec and runs
  // around the right edge to the code; side -1 is the same turned by 180 degrees.
  function show(e, on) { e.style.display = on ? '' : 'none'; }
  function Arrow(words, side, drawn, dotClass) {
    this.words = words; this.side = side; this.drawn = drawn; this.waiting = false;
    this.lines = [];
    for (var i = 0; i < STEPS; i++) this.lines.push(el('line', null, behind));
    this.head = el('path', 'head', behind);
    this.dot = el('circle', dotClass, behind);
  }
  Arrow.prototype.at = function (u) {
    // Both ends float before the faces of the coin (54 wide to each side), and aim at them.
    var q = u < .5 ? [[38, 26], [56, 82], [128, 92], [128, 0]] : [[128, 0], [128, -92], [56, -82], [38, -26]];
    var v = u < .5 ? u * 2 : u * 2 - 1, w = 1 - v;
    var b = [w * w * w, 3 * w * w * v, 3 * w * v * v, v * v * v];
    var x = 0, z = 0;
    for (var i = 0; i < 4; i++) { x += b[i] * q[i][0]; z += b[i] * q[i][1]; }
    return [this.side * x, 0, this.side * z];
  };
  Arrow.prototype.draw = function (t, specInFront) {
    var self = this, u = ease(ramp(t, this.drawn));
    // Before its time an arrow is hidden once and then left alone.
    if (t <= this.drawn[0]) {
      if (!this.waiting) this.lines.concat(this.head, this.dot, this.words).forEach(function (e) { show(e, false); });
      this.waiting = true;
      return;
    }
    if (this.waiting) { show(this.words, true); show(this.dot, true); this.waiting = false; }
    // The half on the side of the visible face is before the coin, the other half behind it.
    function place(e, z) {
      var layer = (z > 0) === specInFront ? before : behind;
      if (e.parentNode !== layer) layer.appendChild(e);
    }
    var last = self.at(0), a = project(last);
    self.lines.forEach(function (line, i) {
      var p = self.at(u * (i + 1) / STEPS), b = project(p);
      show(line, u > .01);
      line.setAttribute('x1', a[0]); line.setAttribute('y1', a[1]);
      line.setAttribute('x2', b[0]); line.setAttribute('y2', b[1]);
      line.setAttribute('stroke-width', (2.5 * Math.pow((a[2] + b[2]) / 2, 2)).toFixed(2));
      place(line, (p[2] + last[2]) / 2);
      a = b; last = p;
    });
    var back = project(self.at(Math.max(0, u - .02)));
    var angle = Math.atan2(a[1] - back[1], a[0] - back[0]) * 180 / Math.PI;
    show(self.head, u > .06);
    self.head.setAttribute('d', 'M-9 -6 L0 0 L-9 6');
    self.head.setAttribute('transform', 'translate(' + a[0] + ' ' + a[1] + ') rotate(' + angle + ') scale(' + a[2] + ')');
    place(self.head, last[2]);

    // The dot sets out with the arrow, a little slower than its head, and then runs again and again.
    var since = t - self.drawn[0], v = since / ((self.drawn[1] - self.drawn[0]) * 1.25) % 1;
    var d = self.at(ease(v)), s = project(d);
    self.dot.setAttribute('cx', s[0]); self.dot.setAttribute('cy', s[1]); self.dot.setAttribute('r', 5 * s[2]);
    self.dot.style.opacity = Math.min(1, v * 20, (1 - v) * 10);
    place(self.dot, d[2]);

    // The words stand above the far end of the arrow and turn with the coin: narrow, then wide again.
    // Edge-on, where they have no width, they change to their other side, so they never read mirrored.
    // On the way they rise a little, clear of the corner of the coin.
    var tip = project(self.at(.5)), facing = turn.c < 0 ? -1 : 1;
    self.words.setAttribute('transform', 'matrix(' + [facing * turn.c, facing * turn.s * tilt.s * .5, 0, 1,
      CX + (tip[0] - CX) * .82, 92 - 26 * turn.s * turn.s].join(' ') + ')');
    self.words.style.opacity = ease(ramp(t, [self.drawn[0] + .2, self.drawn[0] + .9]));
  };
  // Each arrow sets out just before its turn, so that they read one after the other.
  var arrows = [
    new Arrow(svg.querySelector('.implement'), 1, [14.1, 17.2], 'dot'),
    new Arrow(svg.querySelector('.recover'), -1, [19.9, 23], 'dot blue')
  ];
  var words = svg.querySelector('.act-code');

  var names = svg.querySelector('.box-names');
  // The camera of the opening: near the two cells, then back to the plain view.
  function camera(t, opening) {
    var near = opening ? 1 - ease(ramp(t, ZOOM_OUT)) : 0;
    zoom = 1; shift = [0, 0];
    if (near) {
      var f = project(FOCUS);
      zoom = Math.pow(CLOSE, near);
      shift = [(CX - f[0]) * zoom * near, (CY - f[1]) * zoom * near + 30 * near];
    }
    svg.classList.toggle('is-close', zoom > 3);   // fades the edges while the spec is larger than the figure
    names.style.display = opening && t < NAMES_OUT[1] ? '' : 'none';
    names.style.opacity = 1 - ease(ramp(t, NAMES_OUT));
  }

  function draw(t, opening) {
    var up = opening && t < STEP_BACK[1] ? 0 : 1 - ease(ramp(t, STEP_BACK)) + ease(ramp(t, STEP_UP));
    // Both swings fit a whole number of times into the timeline, so it repeats without a jump.
    var beat = 2 * Math.PI * t / LENGTH, sway = SWAY * (1 - .5 * up) * Math.sin(4 * beat);
    var angle = sway + Math.PI * (ease(ramp(t, TURN_TO_CODE)) + ease(ramp(t, TURN_TO_SPEC)));
    var above = (TILT_LOOPS + NOD * Math.sin(3 * beat)) * (1 - up) + TILT_CODE * up;
    turn = { c: Math.cos(angle), s: Math.sin(angle) };
    tilt = { c: Math.cos(above), s: Math.sin(above) };
    size = 1 + (GROWN - 1) * up;
    camera(t, opening);

    // The loops lean half as far as the coin, so their names stay easy to read.
    loops.style.opacity = 1 - ease(ramp(t, LOOPS_OUT));
    loops.style.display = t > LOOPS_IN[0][0] && t < LOOPS_OUT[1] ? '' : 'none';
    rings.forEach(function (ring) { ring.draw(t); });
    var m = [Math.cos(sway / 2), Math.sin(sway / 2) * Math.sin(above / 2), 0, Math.cos(above / 2)];
    loops.setAttribute('transform', 'matrix(' + m.concat(CX - m[0] * CX, CY - m[1] * CX - m[3] * CY).join(' ') + ')');
    var front = spec.shapes[0].points.map(project), rear = code.shapes[0].points.map(project);
    var specInFront = area(front) > 0;
    spec.group.style.display = specInFront ? '' : 'none';
    code.group.style.display = specInFront ? 'none' : '';
    (specInFront ? spec : code).draw();

    // The rim: the strips between both outlines that look towards the viewer. The outline of the
    // code runs the other way around in x, so its partner is found by mirroring.
    var n = front.length, rim = '';
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n, strip = [front[j], front[i], rear[mirror[i]], rear[mirror[j]]];
      if (area(strip) > 0) rim += polygon(strip);
    }
    edge.setAttribute('d', rim);
    halo.setAttribute('d', rim + polygon(front) + polygon(rear));
    halo.style.strokeWidth = 7 * up;

    var on = t > STEP_UP[0] && t < ARROWS_OUT[1];
    behind.style.display = before.style.display = words.style.display = on ? '' : 'none';
    if (on) {
      behind.style.opacity = before.style.opacity = words.style.opacity = 1 - ease(ramp(t, ARROWS_OUT));
      arrows.forEach(function (a) { a.draw(t, specInFront); });
    }
  }
  var mirror = spec.shapes[0].points.map(function (p) {
    var best = 0, min = Infinity;
    code.shapes[0].points.forEach(function (q, i) {
      var d = Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
      if (d < min) { min = d; best = i; }
    });
    return best;
  });

  svg.classList.add('is-3d');
  draw(OPENING, true);

  // The clock runs only while the figure is on screen and not paused.
  var clock = OPENING, opening = true, previous = 0, frame = 0;
  var visible = false, paused = false;
  function tick(now) {
    clock += Math.min(100, now - (previous || now)) / 1000;
    if (clock >= LENGTH) { clock -= LENGTH; opening = false; }
    previous = now;
    draw(clock, opening);
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame); previous = 0;
    if (visible && !paused) frame = requestAnimationFrame(tick);
  }
  var observer = new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    run();
  });
  observer.observe(svg);

  // Two quiet buttons: pause or play, and restart with the opening.
  var controls = document.createElement('div');
  controls.className = 'hero-controls';
  function button(onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', onClick);
    return controls.appendChild(b);
  }
  function face(b, label, icon) {
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + icon + '"/></svg>';
  }
  function setPaused(on) {
    paused = on;
    face(toggle, on ? 'Play animation' : 'Pause animation', on ? 'M5 3 L13 8 L5 13 Z' : 'M5.5 3.5 V12.5 M10.5 3.5 V12.5');
    run();
  }
  var toggle = button(function () { setPaused(!paused); });
  var restart = button(function () {
    clock = OPENING; opening = true;
    draw(clock, opening);
    setPaused(false);
  });
  face(restart, 'Restart animation', 'M3.2 6 A5.2 5.2 0 1 1 2.8 9 M3 2.6 V6.2 H6.6');
  setPaused(false);
  svg.parentNode.insertBefore(controls, svg.nextSibling);

  // Reduced motion switched on while the page is open: stop, and put the plain figure back.
  reduced.addEventListener('change', function stop() {
    if (!reduced.matches) return;
    reduced.removeEventListener('change', stop);
    observer.disconnect();
    controls.remove();
    cancelAnimationFrame(frame);
    plain.style.visibility = 'visible';   // the style sheet hides a figure that waits for this script
    svg.replaceWith(plain);
  });
})();
