import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import * as reference from '../src/index.js'

const html = readFileSync(new URL('../../explainer/index.html',import.meta.url),'utf8')
const inline = html.split('<script>')[1].split('// Studio presentation')[0]
const browser = vm.runInNewContext(inline+'\n;({simulate,hasCycle,partition})')
test('offline and Node scheduler snapshots agree on all 108 configurations',()=>{
  for (const mode of ['unsafe','mutex','atomic']) for(let quantum=1;quantum<=6;quantum++)
    for(let rounds=1;rounds<=6;rounds++){
      const input={mode,quantum,rounds}
      assert.deepEqual(JSON.parse(JSON.stringify(browser.simulate(input))),reference.simulate(input))
    }
  assert.throws(()=>browser.simulate({quantum:0,rounds:1,mode:'atomic'}),/integers/)
})
test('pointer presets agree on return, intermediate moves and mutation',()=>{
  for(const [method,cases] of [['hasCycle',[[1,2,-1],[1,2,3,4,0],[0],[]]],['partition',[[-2,0,4,-1],[-2,-4,-1,3,7,9],[0],[]]]]){
    for(const a of cases){
      function play(api){
        const steps=[], input=[...a]
        const value=api[method](input,row=>steps.push(row))
        return JSON.stringify({value,input,steps})
      }
      assert.equal(play(browser),play(reference))
    }
  }
})
