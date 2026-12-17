import {stride, chase, pair} from '../src/index.js'

const n = 131072
const data = Int32Array.from({length:n}, (_, i) => i)
const nodes = Array.from(data, value => ({value, next:null}))
let head = null
// Odd multiplier permutes this power-of-two range before timing.
for (let i = 0; i < n; i++) {
  const node = nodes[(i * 7919) % n]
  node.next = head
  head = node
}
console.log('Single samples. Compare equal read counts first.')
console.table({packed:stride(data), linked:chase(head,n), sparse:stride(data,16)})
console.log('Indices for 7 in [1,2,5,9]', pair([1,2,5,9],7))
