import * as ref from '../learning/src/index.js'
import { isDeepStrictEqual as equal } from 'node:util'
import { compareTraces } from '../../../scripts/lab-viz.mjs'

export async function runComparison({ module, input }) {
  const questions = {
    scheduler: 'Which worker owns the next operation? Did it resume with its own saved register and phase?',
    cycle: 'Can slot 0 reach the repeated slot before a -1 ends the walk?',
    partition: 'Are all nonnegative IDs before the cut, with every original occurrence preserved?'
  }
  if (!Object.hasOwn(questions, module)) throw Error('Select a module')
  const run = (api, record) => {
    if (module === 'scheduler') {
      const {steps,count} = api.simulate({...input}, api.createMutex)
      if (!Array.isArray(steps)) throw Error('Expected an array of steps')
      return {steps, summary:count}
    }
    const a = [...input], steps = []
    const emit = record ? row => steps.push(row) : undefined
    if (module === 'cycle') return {steps, summary:api.hasCycle(Object.freeze(a), emit)}
    const cut = api.partition(a, emit)
    return {steps, summary:{cut, ids:a}}
  }
  const reference = run(ref, true)
  let lab
  try {
    const api = await import('./starter/'+module+'.js?t='+Date.now())
    const guard = module === 'scheduler' ? await import('./starter/mutex.js?t='+Date.now()) : {}
    lab = run({...api,...guard}, false)
  } catch (err) {
    lab = {steps:[],summary:{error:String(err.message ?? err)}}
  }
  let diagnostics
  if (module === 'scheduler') {
    diagnostics = compareTraces(reference, lab, {
      compareFields:['id','op','count','owner','pc','reg','done'],
      diagnosticQuestion:questions[module]
    })
    if (diagnostics.firstDivergence?.reason?.startsWith("Step trace aligned") || (!diagnostics.firstDivergence && !equal(reference.summary,lab.summary))) {
      diagnostics = {status:'diverged',gapSummary:'Check the final count.',previousValidState:reference.steps.at(-1),
        firstDivergence:{stepIndex:reference.steps.length,expected:reference.summary,actual:lab.summary},diagnosticQuestion:questions[module]}
    }
  } else {
    // Only the input and final output are observable for the two-pointer APIs.
    const a = lab.summary, b = reference.summary
    const exact = equal(a,b)
    const valid = module === 'partition' && a.cut === b.cut &&
      a.ids.every((x,i) => (x>=0) === (i<a.cut)) && equal([...a.ids].sort(), [...input].sort())
    diagnostics = exact || valid
      ? {status:exact?'exact-match':'valid-alternative',gapSummary:exact?'Same result.':'Valid alternative order. All IDs and the boundary agree.'}
      : {status:'diverged',gapSummary:'Output differs at return.',previousValidState:{input},
        firstDivergence:{stepIndex:0,expected:b,actual:a},diagnosticQuestion:questions[module]}
  }
  diagnostics.previousValidState ??= diagnostics.firstDivergence ? {input,count:0,owner:null} : null
  return { reference, lab, diagnostics }
}
