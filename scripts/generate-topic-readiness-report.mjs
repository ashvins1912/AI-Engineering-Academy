import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const exists = path => existsSync(new URL(path, root))
const curriculumSource = read('src/data/curriculum.ts')
const registry = JSON.parse(read('curriculum/curriculum.json'))
const practiceSource = read('src/components/LessonPractice.tsx')
const studioSource = read('src/components/TopicLearningStudio.tsx')
const foundationSource = read('src/components/FoundationTopicLab.tsx')
const specialistSource = read('src/components/TopicSpecialistLab.tsx')
const productionSource = read('src/components/ProductionTopicLab.tsx')
const capstoneSource = read('src/components/CapstoneTopicLab.tsx')
const requiredLabSections = [
  '**Implementation task:**',
  '**Worked fixture:**',
  '**Expected result:**',
  '**Verification tests:**',
  '**Debugging checklist:**',
  '**Interview checks:**',
  '**Submission evidence:**'
]
const stageGuides = [
  '01-mathematics-python-data.md',
  '02-classical-machine-learning.md',
  '03-deep-learning.md',
  '04-transformers-llms-generative-ai.md',
  '05-rag-visual-rag-knowledge-systems.md',
  '06-ai-agents.md',
  '07-mcp-a2a-acp-tool-ecosystems.md',
  '08-automation-workflow-orchestration.md',
  '09-mlops-llmops-ai-devops.md',
  '10-security-observability-production.md',
  '11-enterprise-capstone.md',
  '12-advanced-ai-engineering.md'
]

const stageMatches = [...curriculumSource.matchAll(/id:\s*'stage-(\d+)'/g)]
const lessons = [...curriculumSource.matchAll(/lesson\('([^']+)'\s*,\s*'([^']+)'/g)].map(match => {
  const stageMatch = stageMatches.filter(item => item.index < match.index).at(-1)
  return { id: match[1], title: match[2], stage: Number(stageMatch?.[1] ?? 0) }
})
const duplicateIds = lessons.map(topic => topic.id).filter((id, index, all) => all.indexOf(id) !== index)
const errors = []
if (duplicateIds.length) errors.push('Duplicate curriculum IDs: ' + [...new Set(duplicateIds)].join(', '))
if (lessons.length !== registry.lessonBlueprintCount) {
  errors.push(`Registry declares ${registry.lessonBlueprintCount} topics but source contains ${lessons.length}`)
}
if (registry.stages.length !== new Set(lessons.map(topic => topic.stage)).size) {
  errors.push('Registry stage count does not match curriculum source')
}

const labPacks = new Map()
for (let stage = 1; stage <= 12; stage += 1) {
  const path = `docs/deep-dives/labs/stage-${String(stage).padStart(2, '0')}.md`
  labPacks.set(stage, exists(path) ? read(path) : '')
}
const practiceHas = id => new RegExp(`^\\s{2,4}(?:'${id}'|${id}):\\s*\\{`, 'm').test(practiceSource)
const exampleStats = new Map()
for (let stage = 1; stage <= 12; stage += 1) {
  const directory = fileURLToPath(new URL(`examples/stage-${String(stage).padStart(2, '0')}/`, root))
  let files = []
  if (existsSync(directory)) {
    const walk = dir => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else files.push(full)
      }
    }
    walk(directory)
  }
  exampleStats.set(stage, {
    files: files.length,
    tests: files.filter(path => /(^|[/\\])test_[^/\\]+\.py$/.test(path)).length
  })
}

const rows = lessons.map(topic => {
  const labPack = labPacks.get(topic.stage) ?? ''
  const section = labPack.split(/\n(?=## [\w-]+ — )/).find(block => block.startsWith(`## ${topic.id} —`)) ?? ''
  const jsonPath = `content/topics/${topic.id}/lesson.json`
  let topicJson = false
  let topicJsonValid = false
  if (exists(jsonPath)) {
    topicJson = true
    try {
      const record = JSON.parse(read(jsonPath))
      topicJsonValid = record.topic?.id === topic.id && record.topic?.stage === topic.stage
      if (!topicJsonValid) errors.push(`Topic JSON metadata mismatch: ${topic.id}`)
    } catch (error) {
      errors.push(`Invalid topic JSON ${topic.id}: ${error.message}`)
    }
  }
  const stageStudioRoute = topic.stage === 1
    ? studioSource.includes('{stage === 1 && <MathLabs/>}') && studioSource.includes('<FoundationTopicLab topicId={topicId}/>') && foundationSource.includes(`topicId==='${topic.id}'`)
    : topic.stage >= 2 && topic.stage <= 5
      ? studioSource.includes(`{stage === ${topic.stage} &&`)
      : false
  const specialistRoute = stageStudioRoute
    || specialistSource.includes(`'${topic.id}'`)
    || productionSource.includes(`topicId==='${topic.id}'`)
    || capstoneSource.includes(`topicId==='${topic.id}'`)
  return {
    ...topic,
    topicJson,
    topicJsonValid,
    stageGuide: exists(`docs/deep-dives/${stageGuides[topic.stage - 1] ?? ''}`),
    labSection: Boolean(section),
    completeLabPack: Boolean(section) && requiredLabSections.every(label => section.includes(label)),
    tailoredPractice: practiceHas(topic.id),
    specialistRoute,
    exampleFilesInStage: exampleStats.get(topic.stage)?.files ?? 0,
    testFilesInStage: exampleStats.get(topic.stage)?.tests ?? 0
  }
})

const stages = [...new Set(lessons.map(topic => topic.stage))].sort((a, b) => a - b).map(stage => {
  const items = rows.filter(topic => topic.stage === stage)
  const count = key => items.filter(topic => topic[key]).length
  return {
    stage,
    topics: items.length,
    canonicalJson: count('topicJson'),
    validJsonMetadata: count('topicJsonValid'),
    labSections: count('labSection'),
    completeLabPacks: count('completeLabPack'),
    tailoredPractice: count('tailoredPractice'),
    specialistRoutes: count('specialistRoute'),
    pythonExampleFiles: exampleStats.get(stage)?.files ?? 0,
    pythonTestFiles: exampleStats.get(stage)?.tests ?? 0
  }
})

const totals = {
  topics: rows.length,
  stages: stages.length,
  canonicalJson: rows.filter(topic => topic.topicJson).length,
  validJsonMetadata: rows.filter(topic => topic.topicJsonValid).length,
  labSections: rows.filter(topic => topic.labSection).length,
  completeLabPacks: rows.filter(topic => topic.completeLabPack).length,
  tailoredPractice: rows.filter(topic => topic.tailoredPractice).length,
  specialistRoutes: rows.filter(topic => topic.specialistRoute).length,
  topicsWithAnyGap: rows.filter(topic => !topic.topicJson || !topic.completeLabPack || !topic.tailoredPractice || !topic.specialistRoute).length
}
const gaps = rows.filter(topic => !topic.topicJson || !topic.completeLabPack || !topic.tailoredPractice || !topic.specialistRoute)
const report = {
  generatedAt: new Date().toISOString(),
  curriculumVersion: registry.schemaVersion,
  totals,
  stages,
  topics: rows,
  gaps,
  integrityErrors: errors
}

if (process.argv.includes('--json')) {
  process.stdout.write(JSON.stringify(report, null, 2) + '\n')
} else {
  console.log('# AI Engineering Academy — Topic Readiness Report')
  console.log('')
  console.log(`Generated: ${report.generatedAt}`)
  console.log(`Inventory: ${totals.topics} topics across ${totals.stages} stages`)
  console.log('')
  console.log('| Stage | Topics | Canonical JSON | Complete lab packs | Tailored practice | Specialist route | Python files | Python tests |')
  console.log('|---:|---:|---:|---:|---:|---:|---:|---:|')
  for (const row of stages) {
    console.log(`| ${row.stage} | ${row.topics} | ${row.canonicalJson}/${row.topics} | ${row.completeLabPacks}/${row.topics} | ${row.tailoredPractice}/${row.topics} | ${row.specialistRoutes}/${row.topics} | ${row.pythonExampleFiles} | ${row.pythonTestFiles} |`)
  }
  console.log('')
  console.log('## Overall coverage')
  console.log('')
  for (const [label, key] of [
    ['Canonical topic JSON', 'canonicalJson'],
    ['Valid topic JSON metadata', 'validJsonMetadata'],
    ['Complete lab-pack sections', 'completeLabPacks'],
    ['Tailored practice entries', 'tailoredPractice'],
    ['Specialist lab routes', 'specialistRoutes']
  ]) console.log(`- ${label}: ${totals[key]}/${totals.topics} (${Math.round(totals[key] / totals.topics * 100)}%)`)
  console.log(`- Topics with one or more tracked gaps: ${totals.topicsWithAnyGap}/${totals.topics}`)
  console.log('')
  console.log('## Topic-level gaps')
  console.log('')
  if (!gaps.length) console.log('No tracked artifact gaps.')
  for (const topic of gaps) {
    const missing = []
    if (!topic.topicJson) missing.push('canonical JSON')
    if (topic.topicJson && !topic.topicJsonValid) missing.push('JSON metadata')
    if (!topic.completeLabPack) missing.push('complete lab-pack section')
    if (!topic.tailoredPractice) missing.push('tailored practice')
    if (!topic.specialistRoute) missing.push('specialist route')
    console.log(`- Stage ${topic.stage} — ${topic.id}: ${missing.join(', ')}`)
  }
  console.log('')
  console.log('## Integrity')
  console.log('')
  if (errors.length) for (const error of errors) console.error(`- FAIL: ${error}`)
  else console.log('PASS — no duplicate IDs, registry-count mismatch or topic JSON metadata errors.')
  console.log('')
  console.log('Note: missing content artifacts are reported as migration work, not treated as structural corruption. Use --strict-content only after the staged migration is complete.')
}

if (errors.length) process.exitCode = 1
if (process.argv.includes('--strict-content') && gaps.length) {
  console.error(`Strict content gate failed: ${gaps.length} topics have tracked gaps.`)
  process.exitCode = 1
}
