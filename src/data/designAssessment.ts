import {designs, estimate} from './designFlow'

export function assignment(index: number, seed: number) {
  const design = designs[index]
  const load = seed % 74 + 13
  const budget = 60 + (seed % 4)*10
  const {ms, slow, baseline} = estimate(design, load, 1)
  return { title:design.title, load, budget, slow, ms, baseline,
    copies:Math.ceil(load * ms / (budget * 10)) }
}

export function grade(task: ReturnType<typeof assignment>, values: string[]) {
  return [task.baseline,task.copies].map((n,i) =>
    /^\d+$/.test(values[i]?.trim() ?? '') && Number(values[i]) === n)
}

export function evidence(task:ReturnType<typeof assignment>, values:string[], reasoning:string, test:string) {
  return {
    kind:'academy-design-practice-v1', task:task.title, requestsPerSecond:task.load,
    maxUtilizationPercent:task.budget, submitted:values, numericChecks:grade(task,values),
    explanation:reasoning, regressionTest:test, independentReview:'Pending',
    reviewCriteria:['Recompute capacity with a changed input.', 'Check the proposed failure against the diagram.',
      'Run or reproduce the regression test.', 'Ask for a simpler alternative and its trade-off.']
  }
}
