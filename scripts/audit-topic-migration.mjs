import { existsSync, readFileSync, readdirSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const curriculum = readFileSync(new URL('../src/data/curriculum.ts', import.meta.url), 'utf8')
const registry = JSON.parse(readFileSync(new URL('../curriculum/curriculum.json', import.meta.url), 'utf8'))
const stageMatches = [...curriculum.matchAll(/id:\s*'stage-(\d+)'/g)]
const lessonMatches = [...curriculum.matchAll(/lesson\('([^']+)'\s*,\s*'([^']+)'/g)]
const topics = lessonMatches.map(match => {
  const stage = stageMatches.filter(item => item.index < match.index).at(-1)
  return { id: match[1], stage: Number(stage?.[1] ?? 0) }
})
const duplicateIds = topics.map(topic => topic.id).filter((id, index, all) => all.indexOf(id) !== index)
const errors = []
const warnings = []
if (duplicateIds.length) errors.push(`Duplicate curriculum topic IDs: ${[...new Set(duplicateIds)].join(', ')}`)
if (topics.length !== registry.lessonBlueprintCount) {
  errors.push(`Registry declares ${registry.lessonBlueprintCount} topics; curriculum source contains ${topics.length}`)
}
const curriculumIds = new Set(topics.map(topic => topic.id))
const topicRoot = new URL('../content/topics/', import.meta.url)
const topicDirectories = existsSync(topicRoot)
  ? readdirSync(topicRoot, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name)
  : []
const orphanArtifacts = topicDirectories.filter(id => !curriculumIds.has(id))
if (orphanArtifacts.length) warnings.push('Unreferenced topic artifact directories (review before removal): ' + orphanArtifacts.join(', '))

const stageCounts = new Map()
let migrated = 0
for (const topic of topics) {
  const path = new URL(`../content/topics/${topic.id}/lesson.json`, import.meta.url)
  const present = existsSync(path)
  if (present) migrated += 1
  stageCounts.set(topic.stage, (stageCounts.get(topic.stage) ?? 0) + 1)
}
console.log('AI ENGINEERING ACADEMY — CANONICAL TOPIC MIGRATION')
console.log(`Inventory: ${topics.length} unique topic IDs / registry target ${registry.lessonBlueprintCount}`)
for (const [stage, count] of [...stageCounts.entries()].sort((a, b) => a[0] - b[0])) {
  const stageTopics = topics.filter(topic => topic.stage === stage)
  const stageMigrated = stageTopics.filter(topic => existsSync(new URL(`../content/topics/${topic.id}/lesson.json`, import.meta.url))).length
  console.log(`Stage ${String(stage).padStart(2, '0')}: ${stageMigrated}/${count} canonical topic artifacts`)
}
console.log(`Migration coverage: ${migrated}/${topics.length} (${Math.round(migrated / topics.length * 100)}%)`)
console.log(`Not yet migrated: ${topics.length - migrated}`)
if (warnings.length) warnings.forEach(warning => console.warn('WARN ' + warning))
if (errors.length) {
  errors.forEach(error => console.error('FAIL ' + error))
  process.exitCode = 1
} else {
  console.log('PASS inventory integrity; incomplete topic migration remains visible and staged.')
}
if (process.argv.includes('--strict') && migrated !== topics.length) {
  console.error(`FAIL strict migration gate: ${topics.length - migrated} topics remain unmigrated.`)
  process.exitCode = 1
}
