import patterns from './algorithmPatterns.json'
import type { CodeStackTab } from './twoSectionCurriculumGuides'

const labs: Record<string, typeof patterns.vectors> = patterns
const queries: Record<string, string> = {
  tokenization: "WITH tokens(id, position) AS (VALUES (3,1),(4,2),(3,3)) SELECT id, count(*) FROM tokens GROUP BY id ORDER BY id;",
  ingestion: "WITH expected(page) AS (VALUES (1),(2),(3),(4)), parsed(page) AS (VALUES (1),(2),(3),(3)) SELECT page FROM expected EXCEPT SELECT page FROM parsed;",
  'eval-ci': "WITH runs(score, leaks) AS (VALUES (88,0),(87,0),(99,1)) SELECT score FROM runs WHERE score >= 88 AND leaks = 0;"
}

export function lessonBinding(lessonId: string) {
  const slug = lessonId.split(':').pop()!
  const lab = labs[slug]
  if (!lab) throw new Error('Missing lesson fixture ' + lessonId)
  const checks = lab.examples.map(e => `solve(${e.value}) == ${e.expected}`)
  const source = lab.code + '\n\n' + checks.map(c => 'assert ' + c).join('\n') + '\nprint("Checks passed")'
  const tabs: CodeStackTab[] = []
  function tab(id: CodeStackTab['id'], label: string, code: string, summary: string, expectedOutput = 'Checks passed') {
    tabs.push({ lessonId, id, label, language: id === 'sql' ? 'sql' : 'python', summary, code, expectedOutput })
  }
  const results = `\npassed = [${checks.join(',\n          ')}]\n`
  const numeric: Record<string, [string, string]> = {
    tokenization: ['lengths = ARRAY([len(solve("low")), len(solve("log"))])', 'lengths.tolist() == [1, 2]'],
    ingestion: ['counts = ARRAY([1, 2, 3, 3])', '(counts == 4).sum().item() == 0'],
    'eval-ci': ['scores = ARRAY([88, 87])', '(scores >= 88).tolist() == [True, False]']
  }
  for (const id of ['numpy', 'pytorch'] as const) {
    const np = id === 'numpy'
    const lib = np ? 'numpy' : 'torch'
    const array = np ? 'numpy.array' : 'torch.tensor'
    const extra = numeric[slug]
    const probe = extra ? extra[0].replace('ARRAY', array) + '\nassert ' + extra[1] : ''
    tab(id, np ? 'NumPy' : 'PyTorch', `import ${lib}\n\n${lab.code}\n${probe}${results}assert ${array}(passed).all().item()\nprint("Checks passed")`,
      lab.name + ' · Python implementation with ' + lib + ' batch checks.')
  }
  tab('huggingface', 'Hugging Face', `from datasets import Dataset\n\n${lab.code}${results}report = Dataset.from_dict({"passed": passed})\nassert all(report["passed"])\nprint("Checks passed")`,
    lab.name + ' · Store local test results in a Dataset. No model download.')
  if (queries[slug]) tab('sql', 'SQL', queries[slug], 'Standalone PostgreSQL fixture',
    ({tokenization:'ID 3 occurs twice and ID 4 once', ingestion:'Missing page 4', 'eval-ci':'88'} as Record<string,string>)[slug])
  tab('colab', 'Python / Colab', source, lab.input)
  return { tabs, source, config: { lesson: lessonId, cases: lab.examples } }
}
