import { useState } from 'react'
import { GenericIntelligenceEngine } from '../context/intelligence/GenericIntelligenceEngine'
import { names, simulate, stages, dimensions } from './engine'
import type { System } from './catalog'

export function DesignCoach({ s, p, fault }: { s: System; p: number[]; fault: number }) {
  const [result, show] = useState<string[]>()
  function search(query: string) {
    const index = new GenericIntelligenceEngine<{ stage: number; pick: number }>()
    stages(s).forEach((opts, stage) =>
      opts.forEach((c, pick) =>
        index.registerNode({
          id: c.id,
          title: c.label,
          domain: names[stage],
          sourceLabel: s.title,
          summary: c.how,
          content: c.use + ' ' + c.skip,
          tags: c.provides,
          action: { stage, pick },
        }),
      ),
    )
    const before = simulate(s, p)
    const hits = index.query(query, { limit: 2, skipCacheWrite: true }).results
    show(
      hits.flatMap(({ node }) => {
        const { stage, pick } = node.action!
        const after = simulate(
          s,
          p.map((v, i) => (i === stage ? pick : v)),
        )
        const changed = after.values
          .map((v, i) => (v === before.values[i] ? '' : dimensions[i] + ' ' + before.values[i] + ' → ' + v))
          .filter(Boolean)
        const effect =
          before.tests[fault].pass === after.tests[fault].pass
            ? 'unchanged'
            : after.tests[fault].pass
              ? 'now passes'
              : 'now fails'
        return [
          node.title +
            ' · ' +
            node.summary +
            ' ' +
            (p[stage] === pick
              ? 'Already selected. Which assumption would make you replace it?'
              : changed.join(' · ') +
                '. ' +
                after.tests[fault].label +
                ' outcome ' +
                effect +
                '. What explains that result? ' +
                (after.violations.find((v) => v.i === stage)?.reason ?? '')),
        ]
      }),
    )
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        search(String(new FormData(e.currentTarget).get('idea')).trim())
      }}
    >
      <label>
        Explore a possible fix
        <input
          type="search"
          name="idea"
          placeholder="Try a component name"
          maxLength={120}
          required
          onChange={() => show(undefined)}
        />
      </label>
      <button>Find related trade-offs</button>
      <div role="status">
        {result?.length === 0
          ? 'No match. Try the name of a stage option.'
          : result?.map((t) => <p key={t}>{t}</p>)}
      </div>
    </form>
  )
}
