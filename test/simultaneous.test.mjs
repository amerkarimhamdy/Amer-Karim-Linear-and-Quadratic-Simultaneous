import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import S from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('the line and the curve meet at two points', () => {
  const r = S.solve({ m: 1, c: 1, a: 1, b: 0, k: -1 });
  assert.equal(r.kind, 'two');
  assert.equal(r.discriminant, 9);
  assert.deepEqual(r.points, [{ x: -1, y: 0 }, { x: 2, y: 3 }]);
});

test('the quadratic the substitution produces is written out correctly', () => {
  const r = S.solve({ m: 1, c: 1, a: 1, b: 0, k: -1 });
  assert.equal(S.describe(r.quadratic), 'x² − x − 2 = 0');
});

test('both points satisfy both equations', () => {
  const options = { m: 1, c: 1, a: 1, b: 0, k: -1 };
  const r = S.solve(options);
  const checks = S.check(options, r.points);
  assert.equal(checks.length, 2);
  checks.forEach((c) => assert.ok(c.ok, String(c.x)));
});

test('a line that just touches the curve gives one point', () => {
  const r = S.solve({ m: 2, c: 0, a: 1, b: 0, k: 1 });
  assert.equal(r.kind, 'tangent');
  assert.equal(r.discriminant, 0);
  assert.deepEqual(r.points, [{ x: 1, y: 2 }]);
});

test('a line that misses the curve gives no points', () => {
  const r = S.solve({ m: 0, c: 0, a: 1, b: 0, k: 1 });
  assert.equal(r.kind, 'none');
  assert.ok(r.discriminant < 0);
  assert.equal(r.points.length, 0);
});

test('two lines still solve, with one point', () => {
  const r = S.solve({ m: 2, c: 1, a: 0, b: 1, k: 3 });
  assert.equal(r.kind, 'line');
  assert.deepEqual(r.points, [{ x: 2, y: 5 }]);
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => S.solve({ m: 2, c: 1, a: 0, b: 2, k: 3 }), /خطان متوازيان، مفيش حل/);
  assert.throws(() => S.solve({ m: 2, c: 1, a: 0, b: 2, k: 1 }), /عدد لا نهائي من الحلول/);
  assert.throws(() => S.solve({ m: 'x', c: 1, a: 1, b: 0, k: 0 }), /ميل الخط لازم يكون رقم/);
  assert.throws(() => S.solve({ m: 1, c: 1, a: 'y', b: 0, k: 0 }), /معامل x² لازم يكون رقم/);
});

test('a downward curve still gives both points', () => {
  // y = 4 against y = -x^2 + 8, so x^2 = 4 and the points are (-2, 4) and (2, 4).
  const r = S.solve({ m: 0, c: 4, a: -1, b: 0, k: 8 });
  assert.equal(r.kind, 'two');
  assert.deepEqual(r.points, [{ x: -2, y: 4 }, { x: 2, y: 4 }]);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Simultaneous);
  const r = sandbox.Simultaneous.solve({ m: 0, c: 4, a: 1, b: 0, k: 0 });
  assert.equal(r.points.length, 2);
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Simultaneous.solve'));
  assert.ok(pageSource.includes('Simultaneous.check'));
  assert.ok(pageSource.includes('Simultaneous.describe'));
  assert.ok(!/Math\.sqrt\(B \* B/.test(pageSource), 'the page must not carry its own quadratic formula');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
