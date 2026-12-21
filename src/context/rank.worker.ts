import { createSearch } from './search'
let engine: ReturnType<typeof createSearch>
self.onmessage = ({
  data,
}: {
  data: {
    query: string
    group: string
    key: number
    prerequisites: [string, string][]
    items: Parameters<typeof createSearch>[0]
  }
}) => {
  if (data.items) {
    engine = createSearch(data.items, data.prerequisites)
    return
  }
  const result = engine.query(data.query, { domain: data.group, limit: 20 })
  self.postMessage({
    key: data.key,
    ids: result.results.map((r) => r.node.id),
    passes: result.activePassCount,
  })
}
