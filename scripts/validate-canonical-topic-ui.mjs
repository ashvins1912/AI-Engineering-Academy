import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const topicRoot = join(root, 'content/topics')
const records = []
for (const entry of readdirSync(topicRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const file = join(topicRoot, entry.name, 'lesson.json')
  if (!existsSync(file)) continue
  const record = JSON.parse(readFileSync(file, 'utf8'))
  if (record.topic?.id !== entry.name) throw new Error('Topic folder/id mismatch: ' + entry.name)
  if (!record.architecture?.diagram || !record.visual?.animation?.stages?.length) throw new Error('Missing visual contract: ' + entry.name)
  const diagram = join(root, record.architecture.diagram)
  if (!existsSync(diagram)) throw new Error('Missing architecture diagram for ' + entry.name + ': ' + record.architecture.diagram)
  records.push(record)
}
const component = readFileSync(join(root, 'src/components/CanonicalTopicContent.tsx'), 'utf8')
const studio = readFileSync(join(root, 'src/components/TopicLearningStudio.tsx'), 'utf8')
const requiredFields = ['progressKey','readCanonicalProgress','saveProgress','evidenceLabels','masteryComplete','localStorage.setItem','explanation.plainLanguage','learning.outcomes','architecture.dataFlow','workedExample.steps','visual.animation.stages','implementations.map','failures.map','practice.scenarioQuiz','assessment.rubric','references.map']
for (const field of requiredFields) if (!component.includes(field)) throw new Error('Canonical renderer does not expose ' + field)
if (!studio.includes('<CanonicalTopicContent topicId={topicId}/>')) throw new Error('Canonical topic renderer is not mounted in the shared lesson studio')
if (!component.includes("import.meta.glob('../../content/topics/*/lesson.json')")) throw new Error('Canonical lesson JSON glob loader is missing')
if (!component.includes('self-reported checkpoints') || !component.includes('lesson.assessment.passThreshold')) throw new Error('Mastery progress must disclose evidence limitations and threshold semantics')
console.log('PASS ' + records.length + ' canonical lesson records, architecture diagrams, storyboard steps, persisted mastery evidence and learner-facing renderer bindings.')
