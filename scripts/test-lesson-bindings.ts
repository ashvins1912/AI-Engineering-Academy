import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { curriculum } from '../src/data/curriculum'
import patterns from '../src/data/algorithmPatterns.json'
import { getTwoSectionGuide } from '../src/data/twoSectionCurriculumGuides'
import { getLivePlaygroundForLesson } from '../src/data/liveCodePlaygrounds'
import { lessonBinding } from '../src/data/lessonBindings'

const imports = { numpy: 'import numpy', pytorch: 'import torch', huggingface: 'from datasets import Dataset' }
const programs: string[] = []
const queries: string[] = []
let count = 0
for (const stage of curriculum) for (const module of stage.modules) for (const lesson of module.lessons) {
  const slug = lesson.id.split(':')[1] as keyof typeof patterns
  const pattern = patterns[slug]
  const {codeTabs, venvSetup} = getTwoSectionGuide(lesson, stage.id, stage.title).implementation
  assert.deepEqual(lessonBinding(lesson.id).config.cases, pattern.examples)
  for (const id of ['numpy','pytorch','huggingface','colab']) assert(codeTabs.some(t=>t.id===id))
  for (const tab of codeTabs) {
    count++
    assert.equal(tab.lessonId, lesson.id)
    if (tab.id === 'sql') {
      const expected = {ingestion:'page', tokenization:'tokens', 'eval-ci':'score'}[slug as string]
      assert(expected && tab.code.includes(expected))
      queries.push(tab.code)
      continue
    }
    assert(tab.code.includes(pattern.code), lesson.id)
    for (const e of pattern.examples) assert(tab.code.includes('solve('+e.value+') == '+e.expected))
    if (tab.id !== 'colab') {
      const line = imports[tab.id]
      assert(tab.code.startsWith(line))
      assert(venvSetup.macLinux.includes(line.split(' ')[1]))
      assert(venvSetup.windows.includes(line.split(' ')[1]))
    } else programs.push(tab.code)
  }
  if (slug === 'ingestion' || slug === 'eval-ci') {
    const lab = getLivePlaygroundForLesson(lesson, Number(stage.id.split('-')[1]))
    for (const preset of lab.presets) {
      let checks = 0
      const run = new Function('ENV','assert','emitArtifact','console',lab.executableCode)
      run(preset.env, (passed:boolean)=>{assert(passed);checks++}, ()=>{}, {log:()=>{}})
      assert(checks > 0)
    }
  }
}
assert.equal(queries.length,3)
const result = spawnSync('python3', ['-I','-c', `
import json, sys, sqlite3
programs, queries = json.load(sys.stdin)
for program in programs:
    exec(program, {})
db = sqlite3.connect(':memory:')
for sql in queries:
    assert db.execute(sql).fetchall()
`], {input:JSON.stringify([programs,queries]), encoding:'utf8'})
assert.equal(result.status,0,result.stderr)
console.log(programs.length, 'lessons,', count, 'tab bindings,', queries.length, 'SQL fixtures')
