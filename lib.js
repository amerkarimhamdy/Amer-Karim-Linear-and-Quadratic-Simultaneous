/*
 * One linear and one quadratic equation solved together, by substitution.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Simultaneous = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) {
    throw new Error(message);
  }

  function number(value, message) {
    var v = Number(value);
    if (!isFinite(v)) fail(message);
    return v;
  }

  // y = m x + c together with y = a x^2 + b x + k.
  // Substituting gives a x^2 + (b - m) x + (k - c) = 0.
  function solve(options) {
    var m = number(options.m, 'ميل الخط لازم يكون رقم');
    var c = number(options.c, 'الحد الثابت في الخط لازم يكون رقم');
    var a = number(options.a, 'معامل x² لازم يكون رقم');
    var b = number(options.b, 'معامل x في المنحنى لازم يكون رقم');
    var k = number(options.k, 'الحد الثابت في المنحنى لازم يكون رقم');

    var A = a;
    var B = b - m;
    var C = k - c;

    if (Math.abs(A) < 1e-12) {
      // The quadratic is really a line: one solution, or none, or endless.
      if (Math.abs(B) < 1e-12) {
        if (Math.abs(C) < 1e-12) fail('المعادلتان نفس الخط، فيه عدد لا نهائي من الحلول');
        fail('المعادلتان خطان متوازيان، مفيش حل');
      }
      var only = -C / B;
      return { kind: 'line', quadratic: { A: A, B: B, C: C }, discriminant: null, points: [point(m, c, only)] };
    }

    var disc = B * B - 4 * A * C;
    if (disc < -1e-12) {
      return { kind: 'none', quadratic: { A: A, B: B, C: C }, discriminant: disc, points: [] };
    }
    if (Math.abs(disc) <= 1e-12) {
      var x1 = -B / (2 * A);
      return { kind: 'tangent', quadratic: { A: A, B: B, C: C }, discriminant: 0, points: [point(m, c, x1)] };
    }
    var root = Math.sqrt(disc);
    var xa = (-B + root) / (2 * A);
    var xb = (-B - root) / (2 * A);
    var pts = [point(m, c, xa), point(m, c, xb)].sort(function (p, q) { return p.x - q.x; });
    return { kind: 'two', quadratic: { A: A, B: B, C: C }, discriminant: disc, points: pts };
  }

  function point(m, c, x) {
    return { x: x, y: m * x + c };
  }

  // How far each point is from satisfying both equations, as a check on the working.
  function check(options, points) {
    var m = Number(options.m), c = Number(options.c);
    var a = Number(options.a), b = Number(options.b), k = Number(options.k);
    return points.map(function (p) {
      var lineGap = Math.abs(m * p.x + c - p.y);
      var curveGap = Math.abs(a * p.x * p.x + b * p.x + k - p.y);
      return { x: p.x, y: p.y, lineGap: lineGap, curveGap: curveGap, ok: lineGap < 1e-9 && curveGap < 1e-9 };
    });
  }

  // The quadratic the substitution produced, written out for the page.
  function describe(quad) {
    function term(value, letter, first) {
      if (Math.abs(value) < 1e-12) return '';
      var sign = value < 0 ? '−' : (first ? '' : '+');
      var size = Math.abs(value);
      var body = letter ? (Math.abs(size - 1) < 1e-12 ? letter : size + letter) : String(size);
      return (first ? sign : ' ' + sign + ' ') + body;
    }
    var parts = [term(quad.A, 'x²', true), term(quad.B, 'x', false), term(quad.C, '', false)].filter(function (s) {
      return s !== '';
    });
    return (parts.join('') || '0') + ' = 0';
  }

  return {
    solve: solve,
    check: check,
    describe: describe
  };
});
