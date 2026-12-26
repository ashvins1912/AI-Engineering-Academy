import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const registry = JSON.parse(readFileSync('docs/learning-surface-registry.json', 'utf8'))
assert.ok(Array.isArray(registry.surfaces) && registry.surfaces.length > 0, 'Registry must contain surfaces')
assert.equal(registry.surfaceCount, registry.surfaces.length, 'surfaceCount must match surfaces.length')

const missing = []
const zeroTests = []
const uniquePaths = new Set()
const uniqueTests = new Set()

for (const surface of registry.surfaces) {
  assert.ok(surface.id && surface.title && surface.kind, `Invalid surface entry: ${JSON.stringify(surface)}`)
  if (!surface.tests?.length) zeroTests.push(surface.id)
  for (const field of ['components', 'dataSources', 'apiModules', 'tests']) {
    for (const relPath of surface[field] ?? []) {
      uniquePaths.add(relPath)
      if (field === 'tests') uniqueTests.add(relPath)
      if (!existsSync(relPath)) missing.push({ surface: surface.id, field, path: relPath })
    }
  }
}

assert.equal(zeroTests.length, 0, `Surfaces with 0 mapped tests: ${zeroTests.join(', ')}`)
assert.equal(missing.length, 0, `Missing registered paths:\n${missing.map(m => `  - ${m.surface} [${m.field}]: ${m.path}`).join('\n')}`)

console.log(
  `PASS audit:learning-surfaces — ${registry.surfaces.length} surfaces, ${uniquePaths.size} unique paths, ${uniqueTests.size} test files, 0 missing paths, 0 untested surfaces.`
)
