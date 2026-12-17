import test from 'node:test'
import assert from 'node:assert/strict'
import { createMutex, simulate, hasCycle, partition } from '../starter/index.js'
import { simulate as expected } from '../../learning/src/scheduler.js'

test('Guard • reject contention, recursion and wrong owner without losing the lock', () => {
  const lock = createMutex()
  assert.equal(lock.owner, null)
  assert.throws(() => lock.tryLock('C'), RangeError)
  assert.equal(lock.tryLock('A'), true)
  for (const id of ['B','A']) assert.equal(lock.tryLock(id), false)
  assert.throws(() => lock.unlock('B'))
  assert.equal(lock.owner, 'A')
  lock.unlock('A')
  assert.equal(lock.tryLock('B'), true)
  lock.unlock('B')
  assert.equal(lock.owner, null)
  assert.throws(() => lock.unlock('B'))
})

function check(input) {
  const result = simulate(input, createMutex)
  const ref = expected(input)
  assert.equal(result.count, ref.count)
  assert.equal(result.steps.length, ref.steps.length)
  ref.steps.forEach((row, i) => {
    for (const key of Object.keys(row)) assert.deepEqual(result.steps[i][key], row[key], 'tick '+(i+1)+' '+key)
  })
}
for (const mode of ['unsafe','mutex','atomic']) {
  test('Trace • '+mode+' • time slices, repeated work and saved private state', () => {
    for (const rounds of [1,2,6]) for (let quantum=1; quantum<=6; quantum++)
      check({ mode, quantum, rounds })
  })
}
test('Trace • use the supplied guard for the whole update', () => {
  const calls = []
  const lock = createMutex()
  for (const method of ['tryLock','unlock']) {
    const fn = lock[method].bind(lock)
    lock[method] = id => { calls.push(method+id); return fn(id) }
  }
  simulate({ mode:'mutex', quantum:1, rounds:1 }, () => lock)
  assert.deepEqual(calls, ['tryLockA','tryLockB','tryLockB','unlockA','tryLockB','unlockB'])
})
test('Trace • invalid input cannot enter the loop', () => {
  simulate({ quantum:1, rounds:1, mode:'unsafe' }, createMutex)
  for (const override of [{quantum:0},{rounds:7},{mode:'lock'},{rounds:1.2},{quantum:'2'}])
    assert.throws(() => simulate({ quantum:1, rounds:1, mode:'unsafe', ...override }, createMutex), RangeError)
})
test('Cycle • empty, finite, self, reachable and unreachable loops', () => {
  for (const [links, answer] of [[[],false],[[-1],false],[[1,-1],false],[[0],true],[[1,2,1],true],[[-1,1],false],[[2,1,3,-1],false]]) {
    assert.equal(hasCycle(Object.freeze(links)), answer)
  }
})
test('Cycle • validate even unreachable links', () => {
  hasCycle([])
  for (const a of [[1],[-1,-2],[0.5]]) assert.throws(() => hasCycle(a), RangeError)
})
test('Partition • preserve the multiset and return the first deferred slot in the original array', () => {
  for (const input of [[],[0],[-3,-2],[3,0],[-2,0,4,-1],[-3,2,2,-3,0]]) {
    const ids = [...input]
    const cut = partition(ids)
    assert.equal(cut, input.filter(n => n>=0).length)
    assert.ok(ids.every((n,i) => (n>=0) === (i<cut)))
    assert.deepEqual(ids.sort(), input.sort())
  }
})
test('Partition • reject before mutation', () => {
  partition([])
  const ids = [-1,3,NaN]
  assert.throws(() => partition(ids), RangeError)
  assert.deepEqual(ids, [-1,3,NaN])
})
