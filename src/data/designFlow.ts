import catalog from './architectures.json'

export const designs = catalog.designs
type Design = typeof designs[number]
const parts: Record<string, typeof catalog.parts.gate> = catalog.parts
export type Mode = 'normal' | 'failure' | 'recovery'

export function diagram(d: Design) {
  const labels: Record<string, string> = {}
  const lines = ['flowchart TD', 'INP["Input"]']
  d.nodes.forEach(({ key }, i) => {
    const id = 'S' + i
    labels[id] = parts[key].label
    lines.push(id + '["' + (i + 1) + ' · ' + labels[id] + '"]')
    const prev = i ? 'S' + (i - 1) : 'INP'
    lines.push(prev + ' -->|"' + (i ? d.nodes[i-1].out : 'request') + '"| ' + id)
  })
  labels.ERR = 'Stop and inspect'
  labels.FIX = 'Apply fix and retest'
  labels.DONE = 'Result'
  lines.push('S' + d.faultIndex + ' -.->|fault| ERR["Stop and inspect"]',
    'ERR --> FIX["Apply fix and retest"]', 'FIX -.->|replay| S' + d.faultIndex,
    'S' + (d.nodes.length - 1) + ' -->|"' + d.nodes[d.nodes.length-1].out + '"| DONE["Result"]')
  return { syntax: lines.join('\n'), labels }
}

export function trace(d: Design, mode: Mode) {
  const steps = d.nodes.map((n, i) => ({
    ...parts[n.key], id: 'S' + i, input: i ? d.nodes[i-1].out : d.question,
    output: n.out, ms: n.ms
  }))
  const end = {id:'DONE',label:'Result',input:steps.at(-1)!.output, output:'Check the outcome',
    role:d.verify,metric:d.metric,ms:0}
  if (mode === 'normal') return [...steps,end]
  const failed = steps[d.faultIndex]
  const before = [...steps.slice(0, d.faultIndex), {...failed, output:'Fault detected'},
    {...failed, id:'ERR', label:'Stop and inspect',input:'Fault detected', output:'Operation paused', role:d.impact, ms:0}]
  if (mode === 'failure') return before
  return [...before,{...failed,id:'FIX',label:'Apply fix and retest',input:'Operation paused',
    output:'Replay with corrected input',role:d.recovery,ms:0},...steps.slice(d.faultIndex),end]
}

export function estimate(d: Design, rps: number, replicas: number) {
  const times: Record<string, number> = {}
  for (const node of d.nodes) times[node.key]=(times[node.key] ?? 0)+node.ms
  const [key, ms] = Object.entries(times).sort((a,b) => b[1]-a[1])[0]
  const capacity = replicas * 1000 / ms
  return { slow:parts[key].label, ms, capacity, backlog:Math.max(0,rps-capacity),
    required:Math.ceil(rps*ms/1000), baseline:d.nodes.reduce((total,n)=>total+n.ms,0) }
}
