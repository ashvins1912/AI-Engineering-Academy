import { useState } from 'react'
import type { System } from './catalog'

export function CapacityLab({system, estimates}: {system:System, estimates:number[]}) {
  const [burst, setBurst] = useState(1)
  const [copies, setCopies] = useState(1)
  const demand = system.rps * burst
  const config = {system:system.id, rps:demand, replicas:copies, deadline_ms:system.sla,
    estimated_ms:estimates[1], capacity_per_copy:estimates[3]}
  const fits = copies * estimates[3] >= demand && estimates[1] <= system.sla
  return <details>
    <summary>Capacity lab · edit the load and inspect Python</summary>
    <p>Demo estimates for {system.title}. Assume independent copies of the entire design and fixed latency. Shared bottlenecks can invalidate this estimate. Verify with a load test before deployment.</p>
    <label>Traffic × {burst} <input type="range" min="1" max="10" value={burst} onChange={e=>setBurst(+e.target.value)}/></label>
    <label>Copies {copies} <input type="range" min="1" max="12" value={copies} onChange={e=>setCopies(+e.target.value)}/></label>
    <p aria-live="polite">{demand} requests/s · {estimates[3]*copies} estimated capacity · {fits ? 'Within both targets' : 'Outside targets'}</p>
    <pre style={{overflow:'auto'}}>{`config = ${JSON.stringify(config,null,2)}
capacity = config["replicas"] * config["capacity_per_copy"]
print(capacity >= config["rps"] and
      config["estimated_ms"] <= config["deadline_ms"])`}</pre>
  </details>
}
