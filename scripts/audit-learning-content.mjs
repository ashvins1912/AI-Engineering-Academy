import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const topicsDir = 'content/topics'
const slugs = readdirSync(topicsDir).filter(d => existsSync(join(topicsDir, d, 'lesson.json'))).sort()
const slugSet = new Set(slugs)

const bins = { '<400': 0, '400-799': 0, '800-1499': 0, '1500+': 0 }
const uniqueChecks = [
  ['plainLanguage', j => j.explanation?.plainLanguage],
  ['problem', j => j.explanation?.problem],
  ['mentalModel', j => j.explanation?.mentalModel],
  ['everydayAnalogy', j => j.explanation?.everydayAnalogy],
  ['mathMadeSimple', j => j.explanation?.mathMadeSimple],
  ['productionImpact', j => j.explanation?.productionImpact],
  ['scenario', j => j.useCase?.scenario],
  ['successMetric', j => j.useCase?.successMetric],
  ['expectedOutput', j => j.workedExample?.expectedOutput],
  ['workedProblem', j => j.workedExample?.problem],
  ['workedInput', j => j.workedExample?.input],
  ['animationObjective', j => j.visual?.animation?.objective],
  ['practiceGuided', j => j.practice?.guided],
  ['practiceIndependent', j => j.practice?.independent],
  ['practiceRealWorld', j => j.practice?.realWorld],
  ['practiceExpert', j => j.practice?.expertExtension],
  ['guidedExerciseTitle', j => j.practice?.guidedExercise?.title],
  ['guidedExerciseInstructions', j => j.practice?.guidedExercise?.instructions],
  ['miniAppProjectGoal', j => j.practice?.miniAppIntegration?.projectGoal]
]
const seen = Object.fromEntries(uniqueChecks.map(([k]) => [k, new Map()]))
const arrayUniqueChecks = [
  ['outcomes', j => j.learning?.outcomes ?? []],
  ['limitations', j => j.explanation?.limitations ?? []],
  ['trustBoundaries', j => j.architecture?.trustBoundaries ?? []],
  ['failurePaths', j => j.architecture?.failurePaths ?? []],
  ['failureNames', j => (j.failures ?? []).map(f => f.name ?? '')],
  ['failureSymptoms', j => (j.failures ?? []).map(f => f.symptom ?? '')],
  ['failureRootCauses', j => (j.failures ?? []).map(f => f.rootCause ?? '')],
  ['failureRecoveries', j => (j.failures ?? []).map(f => f.recovery ?? '')],
  ['failureRegressionTests', j => (j.failures ?? []).map(f => f.regressionTest ?? '')],
  ['glossaryDefs', j => (j.learning?.glossary ?? []).map(g => g.definition ?? '')]
]
const arraySeen = Object.fromEntries(arrayUniqueChecks.map(([k]) => [k, new Map()]))
const quizSeen = new Map()
let totalQuiz = 0

let missingAnalogy = 0
let missingMath = 0
let missingVisual = 0
let missingPrereqs = 0
let missingQuiz = 0
let missingImpls = 0
let missingFailures = 0
const escapedNewlineSlugs = []
const shortProblemSlugs = []

for (const slug of slugs) {
  const raw = readFileSync(join(topicsDir, slug, 'lesson.json'), 'utf8')
  if (raw.includes('\\\\n')) escapedNewlineSlugs.push(slug)
  const data = JSON.parse(raw)
  const plainLen = (data.explanation?.plainLanguage ?? '').trim().length
  if (plainLen < 400) bins['<400']++
  else if (plainLen < 800) bins['400-799']++
  else if (plainLen < 1500) bins['800-1499']++
  else bins['1500+']++

  if ((data.explanation?.problem ?? '').trim().length < 70) shortProblemSlugs.push(slug)
  if (!(data.explanation?.everydayAnalogy?.trim().length > 20)) missingAnalogy++
  if (!(data.explanation?.mathMadeSimple?.trim().length > 20)) missingMath++
  if (!data.visual?.animation?.stages?.length) missingVisual++
  if (!data.learning?.prerequisites?.length) missingPrereqs++
  if (!data.practice?.scenarioQuiz?.length) missingQuiz++
  if (!data.implementations?.length) missingImpls++
  if (!data.failures?.length) missingFailures++

  for (const [key, getter] of uniqueChecks) {
    const val = (getter(data) ?? '').trim()
    if (!seen[key].has(val)) seen[key].set(val, [])
    seen[key].get(val).push(slug)
  }

  for (const [key, getter] of arrayUniqueChecks) {
    for (const item of getter(data)) {
      const val = String(item).trim()
      if (!arraySeen[key].has(val)) arraySeen[key].set(val, [])
      arraySeen[key].get(val).push(slug)
    }
  }

  for (const q of data.practice?.scenarioQuiz ?? []) {
    totalQuiz++
    const qKey = (q.question ?? '').trim().toLowerCase()
    if (!quizSeen.has(qKey)) quizSeen.set(qKey, [])
    quizSeen.get(qKey).push(slug)
  }
}

assert.equal(escapedNewlineSlugs.length, 0, `Double-escaped literal \\\\n found in: ${escapedNewlineSlugs.join(', ')}`)
assert.equal(shortProblemSlugs.length, 0, `Short (<70c) problem statements in: ${shortProblemSlugs.join(', ')}`)
assert.equal(missingAnalogy, 0, `${missingAnalogy} topics missing everydayAnalogy`)
assert.equal(missingMath, 0, `${missingMath} topics missing mathMadeSimple`)
assert.equal(missingVisual, 0, `${missingVisual} topics missing visual animation stages`)
assert.equal(missingPrereqs, 0, `${missingPrereqs} topics missing prerequisites`)
assert.equal(missingQuiz, 0, `${missingQuiz} topics missing scenarioQuiz`)
assert.equal(missingImpls, 0, `${missingImpls} topics missing implementations`)
assert.equal(missingFailures, 0, `${missingFailures} topics missing failure labs`)
assert.equal(bins['<400'], 0, `${bins['<400']} topics still below 400 chars`)
assert.equal(bins['400-799'], 0, `${bins['400-799']} topics still below 800 chars`)

for (const [key] of uniqueChecks) {
  const dups = [...seen[key].entries()].filter(([, list]) => list.length > 1)
  assert.equal(
    dups.length,
    0,
    `Duplicate ${key} across topics: ${dups.map(([, list]) => list.join('/')).join('; ')}`
  )
}

for (const [key] of arrayUniqueChecks) {
  const dups = [...arraySeen[key].entries()].filter(([, list]) => list.length > 1)
  assert.equal(
    dups.length,
    0,
    `Duplicate ${key} across topics (${dups.length}): ${dups.slice(0, 5).map(([val, list]) => `[${list.join(',')}] ${val.slice(0, 60)}`).join(' | ')}`
  )
}

const quizDups = [...quizSeen.entries()].filter(([, list]) => list.length > 1)
assert.equal(
  quizDups.length,
  0,
  `Duplicate quiz questions (${quizDups.length}): ${quizDups.map(([q, l]) => `[${l.join(',')}] ${q}`).join(' | ')}`
)

// Validate 108/108 bespoke Topic Mastery Guides (What/When/How/Output/KnowBefore/RealWorld/Origin/Config/Correlated)
const packs = [
  'src/data/masteryGuides/stages1to2.json',
  'src/data/masteryGuides/stages3to6.json',
  'src/data/masteryGuides/stages7to12.json'
]
const guides = {}
for (const p of packs) {
  assert.ok(existsSync(p), `Missing mastery guide pack: ${p}`)
  Object.assign(guides, JSON.parse(readFileSync(p, 'utf8')))
}
const missingGuides = slugs.filter(s => !guides[s])
assert.equal(missingGuides.length, 0, `Topics missing Complete Mastery Guide: ${missingGuides.join(', ')}`)

const extraGuides = Object.keys(guides).filter(s => !slugSet.has(s))
assert.equal(extraGuides.length, 0, `Unknown mastery guide slugs: ${extraGuides.join(', ')}`)

const guideChecks = [
  ['what', g => g.what],
  ['whenToUse', g => g.whenToUse],
  ['howItWorks', g => g.howItWorks],
  ['output', g => g.output],
  ['knowBeforeThinking', g => g.knowBeforeThinking],
  ['realWorldApplication', g => g.realWorldApplication],
  ['origin.before', g => g.originBeforeAfter?.before],
  ['origin.after', g => g.originBeforeAfter?.after],
  ['origin.whyMade', g => g.originBeforeAfter?.whyMade],
  ['configAndKnobs', g => g.configAndKnobs]
]
const gSeen = Object.fromEntries(guideChecks.map(([k]) => [k, new Map()]))
let totalLinks = 0
for (const slug of slugs) {
  const g = guides[slug]
  for (const [k, getter] of guideChecks) {
    const val = (getter(g) ?? '').trim()
    assert.ok(val.length >= 25, `Guide ${slug}.${k} too short (${val.length}c)`)
    if (!gSeen[k].has(val)) gSeen[k].set(val, [])
    gSeen[k].get(val).push(slug)
  }
  assert.ok(Array.isArray(g.correlatedTopics) && g.correlatedTopics.length >= 2, `Guide ${slug} needs >=2 correlatedTopics`)
  for (const target of g.correlatedTopics) {
    totalLinks++
    assert.ok(slugSet.has(target), `Broken correlatedTopic "${target}" in guide ${slug}`)
    assert.notEqual(target, slug, `Self-correlated link in guide ${slug}`)
  }
}
for (const [k] of guideChecks) {
  const dups = [...gSeen[k].entries()].filter(([, list]) => list.length > 1)
  assert.equal(dups.length, 0, `Duplicate mastery guide field ${k}: ${dups.map(([, l]) => l.join('/')).join('; ')}`)
}

const auditPath = 'docs/learning-content-quality-audit.json'
if (existsSync(auditPath)) {
  const ledger = JSON.parse(readFileSync(auditPath, 'utf8'))
  assert.equal(ledger.totalTopics, slugs.length, 'learning-content-quality-audit.json totalTopics out of sync — run npm run reconcile:ledger')
  assert.deepEqual(ledger.depthBins, bins, 'learning-content-quality-audit.json depthBins out of sync — run npm run reconcile:ledger')
}

console.log(
  `PASS audit:learning-content — ${slugs.length} topics, ${totalQuiz} unique quiz questions, 108/108 bespoke mastery guides (${totalLinks} verified correlated links, 0 dupes across 39 fields, 0 literal \\\\n, 0 short problems). Depth bins: ${JSON.stringify(bins)}`
)
