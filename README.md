# Amer Karim · A Line and a Curve

One linear and one quadratic equation solved together by substitution, with the quadratic it produces, its discriminant, the points where they meet, and a check that each point satisfies both equations. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Linear-and-Quadratic-Simultaneous/

## What it does

1. **The substitution.** From `y = mx + c` and `y = ax² + bx + k`, substituting gives `ax² + (b − m)x + (k − c) = 0`. The page writes that quadratic out and gives its discriminant.
2. **The points.** A positive discriminant gives two points, zero gives one (the line touches the curve), a negative one gives none, and a line against a line still solves with a single point. Two parallel lines and two identical lines are refused, because those are the cases where "the answer" is nothing or everything.
3. **The check.** Each point is put back into both equations and the gap in each is shown, so a wrong point cannot pass unnoticed.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Simultaneous.solve({ m: 1, c: 1, a: 1, b: 0, k: -1 })
// two points: (-1, 0) and (2, 3), discriminant 9
Simultaneous.describe({ A: 1, B: -1, C: -2 })   // "x² − x − 2 = 0"
Simultaneous.check(options, points)             // the gap in each equation, and whether it passes
```

Every refusal throws with an Arabic message the page shows as it is: parallel lines, identical lines, and a non-numeric coefficient.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the line and curve meeting at two points, the quadratic written out correctly, both points satisfying both equations, a tangent giving one point, a miss giving none, two lines still solving, four refusals with their Arabic messages, a downward curve, the library in a bare `vm` context, and the page loading that same library without its own quadratic formula.

One of my own test expectations was wrong here: I wrote `y = 4` against `y = -x²` and expected two points, but `x² = -4` has none. The library was right and the test was corrected.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
