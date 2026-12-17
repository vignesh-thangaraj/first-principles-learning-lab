import { test } from 'node:test'
import assert from 'node:assert/strict'
import { simulate, createMutex, hasCycle, partition } from '../src/index.js'
const run = (quantum, mode='unsafe', rounds=1) => simulate({ quantum, mode, rounds })
test('private copies survive preemption and overwrite shared RAM', () => {
  assert.deepEqual(run(1).steps.map(s=>[s.id,s.op,...s.reg,s.count]), [
    ['A','read',0,null,0],['B','read',0,0,0],['A','add',1,0,0],
    ['B','add',1,1,0],['A','write',1,1,1],['B','write',1,1,1]
  ])
  assert.equal(run(2).count,1)
  assert.equal(run(3).count,2)
})
test('guard rejects re-entry and foreign release', () => {
  const lock=createMutex()
  assert.ok(lock.tryLock('B'))
  assert.equal(lock.tryLock('B'),false)
  assert.throws(()=>lock.unlock('A'))
  assert.equal(lock.owner,'B')
  lock.unlock('B')
  assert.equal(lock.owner,null)
})
test('contention consumes a tick but leaves the pending read intact', () => {
  const steps=run(1,'mutex').steps
  assert.deepEqual(steps.map(s=>s.owner), ['A','A','A','A',null,'B','B',null])
  assert.deepEqual(steps[1].pc,[1,0])
  assert.equal(steps[1].op,'wait')
})
test('both fixes conserve work throughout the input range', () => {
  for (let q=1;q<=6;q++) for (let n=1;n<=6;n++) for (const mode of ['atomic','mutex']) {
    const {steps,count}=run(q,mode,n)
    assert.equal(count,2*n)
    for (const s of steps) assert.equal(s.count,s.done[0]+s.done[1])
    if(mode==='atomic') assert.equal(steps.length,2*n)
  }
})
test('invalid inputs fail early', () => {
  assert.throws(()=>run(0),RangeError)
  assert.throws(()=>run(2,'none'),RangeError)
  assert.throws(()=>hasCycle([2]),RangeError)
  assert.throws(()=>partition([NaN]),RangeError)
})
test('all small link tables agree with a visited set', () => {
  for(let n=0;n<=4;n++) for(let k=0;k<(n+1)**n;k++) {
    const a=Array.from({length:n},(_,i)=>Math.floor(k/(n+1)**i)%(n+1)-1)
    let i=n?0:-1
    const seen=new Set()
    while(i!==-1 && !seen.has(i)){seen.add(i); i=a[i]}
    assert.equal(hasCycle(a),i!==-1)
  }
})
test('partition trace preserves earlier snapshots and duplicates', () => {
  const a=[-2,0,4,-1,4], rows=[]
  assert.equal(partition(a,row=>rows.push(row)),3)
  assert.deepEqual(rows[0].ids,[-2,0,4,-1,4])
  assert.deepEqual(a,[0,4,4,-1,-2])
})
