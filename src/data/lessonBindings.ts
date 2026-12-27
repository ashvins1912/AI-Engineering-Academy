import patterns from './algorithmPatterns.json'
import type { CodeStackTab } from './twoSectionCurriculumGuides'

const labs: Record<string, typeof patterns.vectors> = patterns
const queries: Record<string, string> = {
  tokenization: "WITH tokens(id, position) AS (VALUES (3,1),(4,2),(3,3)) SELECT id, count(*) FROM tokens GROUP BY id ORDER BY id;",
  ingestion: "WITH expected(page) AS (VALUES (1),(2),(3),(4)), parsed(page) AS (VALUES (1),(2),(3),(3)) SELECT page FROM expected EXCEPT SELECT page FROM parsed;",
  'eval-ci': "WITH runs(score, leaks) AS (VALUES (88,0),(87,0),(99,1)) SELECT score FROM runs WHERE score >= 88 AND leaks = 0;"
}

const extraChecks:Record<string,string> = {
  graphrag: `# Directed schema and reviewed alias for a scoped example.
types = {"Alice":"person","Acme":"company","Bengaluru":"city","Pune":"city"}
schema = {"works_for":("person","company"),"located_in":("company","city")}
alias = {"Acme Ltd":"Acme"}
edges = [
    ("Alice","works_for","Acme Ltd","E1","campus","staff",.6),
    ("Acme","located_in","Bengaluru","E2","campus","staff",1.),
    ("Acme","located_in","Pune","E3","campus","legal",1.)]
def traverse(tenant, group, max_hops=2, graph_weight=.65):
    queue, visited, hits = [("Alice",())], {"Alice"}, []
    while queue:
        node, path = queue.pop(0)
        if len(path) >= max_hops:
            continue
        for left, rel, right, source, owner, tag, cosine in edges:
            if owner != tenant or tag != group:
                continue
            a, b = alias.get(left,left), alias.get(right,right)
            if a != node or b in visited or schema.get(rel) != (types[a],types[b]):
                continue
            refs = path + (source,)
            hits.append((graph_weight/len(refs)+(1-graph_weight)*cosine,b,refs))
            visited.add(b)
            queue.append((b,refs))
    return sorted(hits, reverse=True)
hits = traverse("campus","staff")
assert hits[-1][1:] == ("Bengaluru",("E1","E2"))
assert not traverse("other","staff")
assert len(traverse("campus","staff",1)) == 1`,
  'vector-db': `# Filter before assigning points to their closest centroid.
rows = [(0,"acme"),(4,"acme"),(6,"acme"),(10,"acme"),(4.9,"other")]
points = [p for p,t in rows if t=="acme"]
centers = [2,8]
ranked = sorted(points, key=lambda p:abs(p-4.9))
near = [p for p in ranked if abs(p-2)<abs(p-8)]
assert len(set(near[:2]) & set(ranked[:2]))/2 == .5`,
  retrieval: `assert solve([["policy","memo"],["invoice","policy"]]) == "policy"
assert 1/61 + 1/62 > 1/61`,
  generation: `import re
packed = {"S1":"Refunds within 30 days.", "S2":"Final sale excluded."}
def verified(line):
    marker = re.fullmatch(r"([^\\[\\]]+) \\[(S[1-9][0-9]*)\\]",line)
    return bool(marker and packed.get(marker[2]) == marker[1])
assert verified("Final sale excluded. [S2]")
assert not verified("Final sale excluded. [S9]")
assert not verified("Refunds within 90 days. [S1]")`,
  reranking: `# Fuse two ranks and compare the authorized fallback with pair scoring.
pairs = [("faq",1,2,.5), ("policy",2,1,.95)]
pool = sorted(pairs,key=lambda c:-(1/(60+c[1])+1/(60+c[2])))
def shortlist(timeout):
    return pool if timeout else sorted([c for c in pool if c[3]>=.65],key=lambda c:-c[3])
assert shortlist(True)[0][0]=="faq"
assert shortlist(False)[0][0]=="policy"`,
  'agentic-rag': `def route(question):
    return [f for f in ("date","exception") if f in question]
required = route("policy date and exception")
evidence = set()
for tool in ({"date":.96,"exception":.3},{"exception":.93}):
    for facet in required:
        if facet not in evidence and tool.get(facet,0)>=.75:
            evidence.add(facet)
assert set(required)==evidence`
}

const numpyExamples: Record<string,string> = {
  graphrag: `# Unit passage vectors in traversal order and query [1, 0].
vectors = numpy.array([[.6,.8],[1.,0.]])
proximity = 1/numpy.array([len(path) for _,_,path in hits])
scores = .65*proximity + .35*(vectors @ numpy.array([1.,0.]))
numpy.testing.assert_allclose(scores,[.86,.675])`,
  'vector-db': `xs = numpy.array(points)
distances = abs(xs[:,None]-numpy.array(centers))
assert distances.argmin(axis=1).tolist()==[0,0,1,1]`,
  'agentic-rag': `grades = numpy.array([[.96,.3],[.96,.93]])
assert (grades >= .75).mean(axis=1).tolist()==[.5,1.]`,
  reranking: `gains = 2**numpy.array([3.,1.,0.])-1
discounts = numpy.log2(numpy.arange(2,5))
assert (gains/discounts).sum() > (gains[::-1]/discounts).sum()`,
  retrieval: `ranks = numpy.array([[1,2],[2,3]])
assert (1/(60+ranks)).sum(axis=1).argmax()==0`,
  generation: `scores = numpy.array([.96,.88,.10])
assert numpy.flatnonzero(scores>=.45).tolist()==[0,1]`,
  chunking: `# Greedy sentence grouping, with word fallback for oversized sentences.
import re
text = "Refunds take thirty days. Refund exceptions need approval. Pods scale automatically."
words = list(re.finditer(r"\\S+", text))
target_tokens, overlap_tokens, parent_tokens = 6, 1, 8
assert 0 <= overlap_tokens < target_tokens <= parent_tokens
children = []
for p in range(0, len(words), parent_tokens):
    start, end = p, min(p + parent_tokens, len(words))
    while start < end:
        stop = min(end, start + target_tokens)
        if stop < end:
            boundaries = [i for i in range(start+overlap_tokens+1, stop+1)
                          if words[i-1].group().endswith(".")]
            stop = max(boundaries, default=stop)
        children.append((p, start, stop, text[words[start].start():words[stop-1].end()]))
        if stop == end:
            break
        start = stop - overlap_tokens
assert all(p <= a < b <= p+parent_tokens for p,a,b,_ in children)
assert children[0][3] == "Refunds take thirty days."

# A second strategy uses adjacent sentence vectors instead of a fixed stride.
v = numpy.array([[1.,0.],[.96,.28],[0.,1.]])
v /= numpy.linalg.norm(v, axis=1, keepdims=True)
drops = 1 - (v[1:] * v[:-1]).sum(axis=1)
breaks = numpy.flatnonzero(drops >= numpy.percentile(drops, 90)) + 1
assert breaks.tolist() == [2]`,
  'rag-embeddings': `# Toy batch encoder with explicit input roles.
def encode(texts, role, dimensions=2):
    batch = [role + ": " + t for t in texts]
    fixture = {"query: money back":[1,0], "passage: refund":[1,0],
               "passage: delivery":[3,4]}
    vectors = numpy.array([fixture[t] for t in batch], dtype=float)
    if vectors.shape != (len(batch), dimensions):
        raise ValueError("Rebuild the incompatible index")
    return vectors

def unit(rows):
    norms = numpy.linalg.norm(rows, axis=1, keepdims=True)
    if not numpy.isfinite(norms).all() or (norms == 0).any():
        raise ValueError("Invalid vector")
    return rows / norms

docs = encode(["refund","delivery"], "passage")
q = encode(["money back"], "query")
raw = docs @ q.T
cosine = unit(docs) @ unit(q).T
assert raw.argmax() == 1 and cosine.argmax() == 0
numpy.testing.assert_allclose(cosine[:,0], [1,.6])`
}

export function lessonBinding(lessonId: string) {
  const slug = lessonId.split(':').pop()!
  const lab = labs[slug]
  if (!lab) throw new Error('Missing lesson fixture ' + lessonId)
  const checks = lab.examples.map(e => `solve(${e.value}) == ${e.expected}`)
  const core = lab.code + '\n\n' + (extraChecks[slug] ?? '')
  const source = core + '\n\n' + checks.map(c => 'assert ' + c).join('\n') + '\nprint("Checks passed")'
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
    const probe = np && numpyExamples[slug] ? numpyExamples[slug] : extra ? extra[0].replace('ARRAY', array) + '\nassert ' + extra[1] : ''
    tab(id, np ? 'NumPy' : 'PyTorch', `import ${lib}\n\n${core}\n${probe}${results}assert ${array}(passed).all().item()\nprint("Checks passed")`,
      lab.name + ' · Python implementation with ' + lib + ' batch checks.')
  }
  tab('huggingface', 'Hugging Face', `from datasets import Dataset\n\n${core}${results}report = Dataset.from_dict({"passed": passed})\nassert all(report["passed"])\nprint("Checks passed")`,
    lab.name + ' · Store local test results in a Dataset. No model download.')
  if (queries[slug]) tab('sql', 'SQL', queries[slug], 'Standalone PostgreSQL fixture',
    ({tokenization:'ID 3 occurs twice and ID 4 once', ingestion:'Missing page 4', 'eval-ci':'88'} as Record<string,string>)[slug])
  tab('colab', 'Python / Colab', source, lab.input)
  return { tabs, source, config: { lesson: lessonId, cases: lab.examples } }
}
