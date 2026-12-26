import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const tax = JSON.parse(readFileSync('src/data/weightedCurriculumTaxonomy.json', 'utf8'))

const EXPECTED_WEIGHTS = {
  'foundations-genai': 20,
  'retrieval-knowledge': 20,
  'agentic-orchestration': 30,
  'llmops-eval': 15,
  'fde-production': 15
}

const VALID_TIERS = new Set([
  'Level 1: Basic',
  'Level 2: Intermediate',
  'Level 3: Advanced',
  'Level 4: FDE Production'
])

assert.equal(tax.pillars.length, 5, 'Must have exactly 5 pillars')
assert.equal(tax.pillars.reduce((s, p) => s + p.weightPct, 0), 100, 'Pillar weights must sum to 100%')
assert.equal(tax.pillars.reduce((s, p) => s + p.targetHours, 0), tax.totalHours, 'Pillar targetHours must sum to totalHours')

const pillarIds = new Set(tax.pillars.map(p => p.id))
for (const p of tax.pillars) {
  assert.equal(p.weightPct, EXPECTED_WEIGHTS[p.id], `Unexpected weight for ${p.id}`)
}

const topicMap = new Map()
for (const t of tax.topics) {
  assert.ok(!topicMap.has(t.id), `Duplicate topic ID: ${t.id}`)
  assert.ok(pillarIds.has(t.pillarId), `Unknown pillarId ${t.pillarId} on ${t.id}`)
  assert.ok(VALID_TIERS.has(t.difficultyTier), `Invalid difficultyTier ${t.difficultyTier} on ${t.id}`)
  assert.ok(t.coreConcepts?.length >= 3, `${t.id} needs >= 3 coreConcepts`)
  assert.ok(t.realWorldApplications?.length >= 2, `${t.id} needs >= 2 realWorldApplications`)
  assert.ok(t.techStack?.length >= 1, `${t.id} needs >= 1 techStack entry`)
  for (const step of ['mentalModel', 'guidedLab', 'failureSimulation', 'capstoneArtifact']) {
    assert.ok((t.learningFlow?.[step] ?? '').trim().length >= 20, `${t.id} missing/short learningFlow.${step}`)
  }
  assert.ok(t.academyLinks?.length >= 1, `${t.id} needs >= 1 academyLinks entry`)
  for (const link of t.academyLinks) {
    const slug = link.includes(':') ? link.split(':')[1] : link
    assert.ok(
      existsSync(join('content/topics', slug, 'lesson.json')),
      `Broken academyLink "${link}" on ${t.id} (content/topics/${slug}/lesson.json not found)`
    )
  }
  topicMap.set(t.id, t)
}

// Verify exact node count & hour weightage per pillar
const totalNodes = tax.topics.length
const totalHours = tax.topics.reduce((s, t) => s + t.estimatedHours, 0)
assert.equal(totalHours, tax.totalHours, `Actual hours ${totalHours} != declared totalHours ${tax.totalHours}`)

for (const p of tax.pillars) {
  const pt = tax.topics.filter(t => t.pillarId === p.id)
  const ph = pt.reduce((s, t) => s + t.estimatedHours, 0)
  const nodePct = Math.round((pt.length / totalNodes) * 100)
  const hourPct = Math.round((ph / totalHours) * 100)
  assert.equal(ph, p.targetHours, `Pillar ${p.id} hours ${ph} != targetHours ${p.targetHours}`)
  assert.equal(nodePct, p.weightPct, `Pillar ${p.id} node share ${nodePct}% != ${p.weightPct}%`)
  assert.equal(hourPct, p.weightPct, `Pillar ${p.id} hour share ${hourPct}% != ${p.weightPct}%`)
}

// Verify strict DAG acyclicity via Kahn's topological sort
const indegree = new Map()
const dependents = new Map()
for (const t of tax.topics) {
  indegree.set(t.id, 0)
  dependents.set(t.id, [])
}
for (const t of tax.topics) {
  for (const pre of t.prerequisites) {
    assert.ok(topicMap.has(pre), `Unknown prerequisite "${pre}" referenced by ${t.id}`)
    assert.notEqual(pre, t.id, `Self-dependency on ${t.id}`)
    indegree.set(t.id, indegree.get(t.id) + 1)
    dependents.get(pre).push(t.id)
  }
}

const queue = [...indegree.entries()].filter(([, d]) => d === 0).map(([id]) => id)
const topo = []
while (queue.length > 0) {
  const cur = queue.shift()
  topo.push(cur)
  for (const next of dependents.get(cur)) {
    indegree.set(next, indegree.get(next) - 1)
    if (indegree.get(next) === 0) queue.push(next)
  }
}
assert.equal(topo.length, totalNodes, `DAG cycle detected! Resolved only ${topo.length}/${totalNodes} nodes.`)

console.log(
  `PASS validate:weighted-taxonomy — 5 pillars (20/20/30/15/15%), ${totalNodes} nodes, ${totalHours}h, acyclic DAG verified (${topo.length} sorted), 100% live academyLinks.`
)
