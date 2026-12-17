/**
 * Real-World Twist (Capital Markets / Sorted Order Book):
 * Given ascending sorted order prices and a target combined fill value,
 * find two distinct order indices [left, right] summing to `target` in O(n) time
 * and emit a deterministic step trace for live visualization.
 */
export function findOrderPair(sortedPrices, target) {
  if (!Array.isArray(sortedPrices)) throw new TypeError("sortedPrices must be an array");
  if (typeof target !== "number" || !Number.isFinite(target)) throw new TypeError("target must be a finite number");

  let left = 0;
  let right = sortedPrices.length - 1;
  const steps = [];

  while (left < right) {
    const sum = sortedPrices[left] + sortedPrices[right];
    const found = sum === target;
    let execLine = 5;
    let caption = "";

    if (found) {
      execLine = 4;
      caption = `MATCH! prices[${left}]=${sortedPrices[left]} + prices[${right}]=${sortedPrices[right]} == ${target} in ${steps.length + 1} check(s).`;
    } else if (sum < target) {
      execLine = 5;
      caption = `${sortedPrices[left]} + ${sortedPrices[right]} = ${sum} < ${target} -> advance left (${left} -> ${left + 1}); every smaller partner for prices[${left}] is provably too small.`;
    } else {
      execLine = 6;
      caption = `${sortedPrices[left]} + ${sortedPrices[right]} = ${sum} > ${target} -> shrink right (${right} -> ${right - 1}); every larger partner for prices[${right}] is provably too large.`;
    }

    steps.push({ left, right, sum, found, execLine, checks: steps.length + 1, caption });
    if (found) {
      return { pair: [left, right], checks: steps.length, steps };
    }
    if (sum < target) left += 1;
    else right -= 1;
  }

  steps.push({
    left,
    right,
    sum: null,
    found: false,
    execLine: 8,
    checks: steps.length,
    caption: `Pointers crossed after ${steps.length} check(s) — provably no matching pair sums to ${target}.`,
  });
  return { pair: null, checks: steps.length - 1, steps };
}
