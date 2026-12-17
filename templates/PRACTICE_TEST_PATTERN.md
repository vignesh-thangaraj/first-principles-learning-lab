# Dual-Mode `PRACTICE=1` Test Harness Pattern

Use this exact zero-dependency pattern in every challenge's `tests/*.test.js` so that:
- `npm test` verifies `openbot`'s reference implementation in `src/` (keeps CI & `publish-challenge.mjs` 100% green).
- `npm run test:practice` runs the **exact same unit, boundary, and Chaos tests** against your unspoiled `practice/starter/` stubs (starting RED until you build the solution yourself).

## 1. `package.json` Scripts
```json
{
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.js",
    "test:practice": "PRACTICE=1 node --test tests/*.test.js",
    "demo": "node demo/demo.js",
    "start": "node src/index.js"
  }
}
```

## 2. Dynamic Target Resolver Inside `tests/*.test.js`
```js
import test from "node:test";
import assert from "node:assert/strict";

const TARGET = process.env.PRACTICE === "1" ? "../practice/starter" : "../src";
const { MyPrimitive } = await import(`${TARGET}/primitive.js`);

test("enforces core first-principles invariant under chaos", () => {
  assert.ok(MyPrimitive);
});
```

## 3. Clean Stub Contract Inside `practice/starter/primitive.js`
```js
/**
 * Build this primitive from first principles without peeking at src/.
 * Run `npm run test:practice` until every Chaos Test turns green.
 */
export class MyPrimitive {
  constructor() {
    throw new Error("TODO: implement MyPrimitive constructor");
  }
}
```
