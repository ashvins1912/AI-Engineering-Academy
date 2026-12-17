import { useState } from 'react'
import { experiments } from '../data/supportExperiments'

export default function SupportExperiment({ lessonId }: { lessonId: string }) {
  const stage = Number(/^stage-(\d+):/.exec(lessonId)?.[1])
  const lab = experiments[stage - 1]
  const [value, setValue] = useState(lab?.start ?? 0)
  if (!lab) return null
  return <details className="support-experiment">
    <summary>Support agent lab · Stage {stage} of {experiments.length} · {lab.title}</summary>
    <p lang="hi-Latn">{lab.predict}</p>
    <label>{lab.input} · {value}
      <input type="range" min={0} max={lab.max} step={1} value={value}
        onChange={event => setValue(event.currentTarget.valueAsNumber)} />
    </label>
    <output>{Number(lab.calculate(value).toFixed(3))} {lab.unit}</output>
    <p>{lab.explain}</p>
    <strong>Reproduce in Python 3</strong>
    <pre><code>{`x = ${value}\n${lab.python}\nprint(round(result, 3))`}</code></pre>
    <p>{lab.limitation}</p>
  </details>
}
