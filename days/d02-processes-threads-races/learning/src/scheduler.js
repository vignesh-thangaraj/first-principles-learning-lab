import { createMutex } from './mutex.js'

export function simulate({ quantum, rounds, mode }, makeLock = createMutex) {
  if (![quantum, rounds].every(n => Number.isInteger(n) && n >= 1 && n <= 6))
    throw new RangeError('Quantum and rounds must be integers from 1 to 6')
  if (!['unsafe', 'mutex', 'atomic'].includes(mode)) throw new RangeError('Unknown mode')
  const lock = makeLock()
  const workers = ['A', 'B']
  const pc = [0, 0], reg = [null, null], done = [0, 0], steps = []
  let count = 0, i = 0
  while (done[0] + done[1] < rounds * 2) {
    const id = workers[i]
    for (let tick = 1; tick <= quantum && done[i] < rounds; tick++) {
      if (steps.length >= 120) throw new Error('No progress. Check lock release.')
      let op
      if (mode === 'atomic') {
        op = 'atomic'
        count++
        done[i]++
      } else if (pc[i] === 0 && mode === 'mutex' && !lock.tryLock(id)) {
        op = 'wait'
      } else if (pc[i] === 0) {
        op = 'read'
        reg[i] = count
        pc[i] = 1
      } else if (pc[i] === 1) {
        op = 'add'
        reg[i]++
        pc[i] = 2
      } else {
        op = 'write'
        count = reg[i]
        done[i]++
        pc[i] = 0
        if (mode === 'mutex') lock.unlock(id)
      }
      // Copy every private slot so that later writes cannot rewrite history.
      steps.push({ id, op, count, owner: lock.owner, pc: [...pc], reg: [...reg], done: [...done] })
      if (op === 'wait') break
    }
    i = 1 - i
  }
  return { steps, count }
}
