import traces from '../data/workedTraces.json'
import { useState } from 'react'
import patterns from '../data/algorithmPatterns.json'

const labs: Record<string, typeof patterns.vectors> = patterns

// Stable on re-render. Keep the key attached to the original option.
export function rotateOptions<T extends {options:string[], correctIndex:number}>(item:T, seed:string) {
  const n = item.options.length
  const shift = Array.from(seed).reduce((h,c) => (Math.imul(h,31) + c.charCodeAt(0)) >>> 0, 7) % n
  return {...item, options:[...item.options.slice(shift), ...item.options.slice(0,shift)],
    correctIndex:(item.correctIndex + n - shift) % n}
}

export default function PatternLab({topic, shared=false}: {topic:string, shared?:boolean}) {
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState<number>()
  const lab = labs[topic]
  const trace = (traces as Record<string,string>)[topic]
  if (!lab) return null
  const [base, changed] = lab.examples
  const quiz = rotateOptions({options:[base.expected,changed.expected], correctIndex:1}, topic)
  const correct = pick === quiz.correctIndex
  const tests = lab.examples.map(e => 'assert solve(' + e.value + ') == ' + e.expected)
  return <details className="pattern-lab">
    <summary>Python lab · {shared && 'Shared prerequisite · '}{lab.name}</summary>
    <p>{lab.input} Pehle output predict karo, phir rule se check karo.</p>
    <div className="pattern-flow">
      {['Input','Rule','Output'].map((label,i) =>
        <button type="button" key={label} aria-pressed={i===step} onClick={()=>setStep(i)}>
          {i+1} · {label}
        </button>)}
    </div>
    <div aria-live="polite" className="pattern-note">
      {step===0 && <code>x = {base.value}</code>}
      {step===1 && lab.reason}
      {step===2 && <><code>solve({base.value}) → {base.expected}</code><p>{trace ?? lab.reason}</p></>}
    </div>
    <pre>{lab.code}</pre>
    <strong>Change one input</strong>
    <p>Ab <code>x = {changed.value}</code>. What will solve return?</p>
    <div className="pattern-options">
      {quiz.options.map((answer,i)=><button type="button" key={answer} aria-pressed={i===pick}
        onClick={()=>setPick(i)}><code>{answer}</code></button>)}
    </div>
    <div role="status">{pick!==undefined && <p>{correct ? 'Correct. ' : 'That was the first result. Trace the new input and retry. '}{lab.reason}</p>}</div>
    <details>
      <summary>Check both outputs in Python</summary>
      <p>Save as check.py and run <code>python3 check.py</code> with Python 3.10+. Expect two printed results. A failed assertion means the output differs. This page shows saved examples and runs no Python.</p>
      <pre>{[lab.code,'',...tests,...lab.examples.map(e=>'print(solve('+e.value+'))')].join('\n')}</pre>
      <p>These two cases check a small part of the topic. Change a third input and calculate its expected value independently before testing it.</p>
    </details>
  </details>
}
