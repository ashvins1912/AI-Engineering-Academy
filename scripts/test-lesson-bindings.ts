import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { curriculum } from '../src/data/curriculum'
import patterns from '../src/data/algorithmPatterns.json'
import { getTwoSectionGuide } from '../src/data/twoSectionCurriculumGuides'
import { getLivePlaygroundForLesson } from '../src/data/liveCodePlaygrounds'
import { lessonBinding } from '../src/data/lessonBindings'

const imports = { numpy: 'import numpy', pytorch: 'import torch', huggingface: 'from datasets import Dataset' }
const programs: string[] = []
const stage5Programs:string[] = []
const signatures:Record<string,RegExp> = {
  ingestion:/missing/, chunking:/parent_id/, 'rag-embeddings':/watermark_match/,
  'vector-db':/ivfRecall/, retrieval:/rrf_k/, generation:/packed.get/,
  graphrag:/communities/, reranking:/degraded/, 'agentic-rag':/policy_register/
}
let fixtures=0
let presets=0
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
    if (stage.id==='stage-5' && signatures[slug]) {
      assert.doesNotMatch(tab.code,/CompactCRNN|Conv2D|torchvision|ranked_epochs|sigmoid|mnist|ctc_loss/i)
      stage5Programs.push(tab.code)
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
  if ((stage.id==='stage-5' && signatures[slug]) || slug==='eval-ci') {
    const lab = getLivePlaygroundForLesson(lesson, Number(stage.id.split('-')[1]))
    assert.equal(lab.id,'lesson-'+lesson.id)
    if(signatures[slug]){
      fixtures++
      assert.match(lab.executableCode,signatures[slug])
      assert.doesNotMatch(lab.executableCode,/useHybrid|HR_Only|Conv2D|sigmoid|sentiment|semantic cache/i)
    }
    if (slug === 'chunking' || slug === 'rag-embeddings') {
      assert.doesNotMatch(lab.executableCode,/bm25|useHybrid|sigmoid/i)
      assert.match(lab.executableCode,slug === 'chunking' ? /parent_id/ : /watermark_match/)
      const numpy = codeTabs.find(t=>t.id==='numpy')!
      assert.match(numpy.code,slug === 'chunking' ? /numpy.percentile/ : /unit\(docs\)/)
    }
    for (const preset of lab.presets) {
      let checks = 0
      const run = new Function('ENV','assert','emitArtifact','console',lab.executableCode)
      let artifact:any
      run(preset.env, (passed:boolean)=>{assert(passed);checks++}, (_:string,data:unknown)=>{artifact=data}, {log:()=>{}})
      if (signatures[slug]) presets++
      const i = Number(preset.id)
      if (slug==='graphrag') {
        assert(!JSON.stringify(artifact).includes('E3') && !JSON.stringify(artifact).includes('E4'))
        if (i===0) assert.deepEqual(artifact.paths[1].map((step:{source:string})=>step.source),['E1','E2'])
        if (i===1) assert(!JSON.stringify(artifact).includes('Bengaluru'))
        if (i===2) assert.equal(artifact.paths.length,0)
        if (i===3) assert.equal(artifact.communities.length,2)
        if (i===4) assert.equal(artifact.candidates[0].id,'E2')
        if (i===5) assert.equal(artifact.paths.length,1)
      }
      if (slug==='retrieval') assert.equal(artifact.route,['expand','exact','multi','hybrid','abstain'][i])
      if (slug==='agentic-rag') assert.equal(artifact.reason,['complete','call_limit','clarify','call_limit','duplicate'][i])
      if (slug==='reranking') assert.equal(artifact.degraded,i===1)
      if (slug==='generation') assert.equal(artifact.accepted,i===0)
      if (slug==='vector-db') assert.equal(artifact.ivfRecall,i===1?1:.5)
      assert(checks > 0)
    }
  }
}
assert.equal(fixtures,9)
console.log(fixtures,'Stage 05 fixtures and',presets,'live presets')
if (process.argv.includes('--libraries')) {
  const lib = spawnSync('python3', ['-B','-c',`
import json,sys
for code in json.load(sys.stdin):
    exec(code,{})
`], {input:JSON.stringify(stage5Programs),encoding:'utf8'})
  assert.equal(lib.status,0,lib.stderr)
  console.log(stage5Programs.length,'Stage 05 Python tabs executed')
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
