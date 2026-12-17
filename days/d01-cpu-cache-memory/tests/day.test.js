import test from 'node:test'
import assert from 'node:assert/strict'
const {stride,chase,pair} = await import(process.env.PRACTICE === '1'
  ? '../practice/starter/index.js' : '../src/index.js')

function check({reads,sum,ms}, count, total) {
  assert.deepEqual([reads,sum],[count,total])
  assert.ok(Number.isFinite(ms) && ms >= 0)
}
const data = Int32Array.of(4,3,-2,5,1)
test('packed and partial final stride',()=>{
  check(stride(data),5,11)
  check(stride(data,2),3,3)
  check(stride(data,9),1,4)
  check(stride(new Int32Array()),0,0)
})
test('invalid steps',()=>{
  for (const step of [0,-1,0.5,Infinity,NaN]) assert.throws(()=>stride(data,step),RangeError)
})
test('exact budget and empty chain',()=>{
  check(chase(null,0),0,0)
  check(chase({value:4,next:{value:-5,next:null}},2),2,-1)
})
test('cycles and bad budgets',()=>{
  const node = {value:1}
  node.next = node
  for (const limit of [0,5,-1,Infinity,1.5]) assert.throws(()=>chase(node,limit),RangeError)
})
test('distinct positions',()=>{
  for (const a of [[],[2],[1,2,5]]) assert.equal(pair(a,4),null)
  assert.deepEqual(pair([2,2],4),[0,1])
})
test('compare against exhaustive search across duplicates and negatives',()=>{
  for (let n=0;n<30;n++) {
    const a = Object.freeze(Array.from({length:n},(_,i)=>Math.floor(i/2)-6))
    for (let t=-15;t<=18;t++) {
      const found = a.some((x,i)=>a.slice(i+1).includes(t-x))
      const result = pair(a,t)
      if (!found) assert.equal(result,null)
      else {
        const [i,j] = result
        assert.ok(i<j && a[i]+a[j]===t)
      }
    }
  }
})
