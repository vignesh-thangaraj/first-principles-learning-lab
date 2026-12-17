// Slot 0 is the head. Each integer points to another slot or -1 (end).
export function hasCycle(next, emit = () => {}) {
  for (const link of next) {
    if (!Number.isInteger(link) || link < -1 || link >= next.length)
      throw new RangeError('Links must be slot indices or -1')
  }
  let slow = 0, fast = 0
  while (next.length && fast !== -1 && next[fast] !== -1) {
    slow = next[slow]
    fast = next[next[fast]]
    emit({ slow, fast })
    if (slow === fast) return true
  }
  return false
}
