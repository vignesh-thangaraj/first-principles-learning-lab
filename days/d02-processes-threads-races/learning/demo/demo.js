import { simulate, hasCycle, partition } from '../src/index.js'

for (const [quantum, mode] of [[3,'unsafe'],[1,'unsafe'],[2,'unsafe'],[1,'mutex'],[1,'atomic']]) {
  const { steps, count } = simulate({ quantum, rounds: 1, mode })
  console.log(mode, 'slice', quantum, steps.map(s => s.id + '/' + s.op).join(' '), '→', count, 'of 2')
}
const ids = [-2, 0, 4, -1]
console.log('Retry loop?', hasCycle([1, 2, 1]))
console.log('Ready prefix length', partition(ids), 'queue', ids)
