import graphSource from '../../examples/stage-05/graphrag.py?raw'
import graphCfg from '../../examples/stage-05/graphrag.config.json?raw'
import graphTests from '../../examples/stage-05/test_graphrag.py?raw'
import agentSource from '../../examples/stage-05/adaptive_rag.py?raw'
import agentCfg from '../../examples/stage-05/adaptive_rag.config.yaml?raw'
import agentTests from '../../examples/stage-05/test_adaptive_rag.py?raw'
import vectorSource from '../../examples/stage-05/vector_indexes.py?raw'
import vectorSettings from '../../examples/stage-05/indexes.config.json?raw'
import pgLab from '../../examples/stage-05/pgvector_lab.sql?raw'
import retrievalSource from '../../examples/stage-05/hybrid_retrieval.py?raw'
import retrievalSettings from '../../examples/stage-05/retrieval.config.json?raw'
import searchTests from '../../examples/stage-05/test_search.py?raw'
import verifier from '../../examples/stage-05/grounding_verifier.py?raw'
import groundingSettings from '../../examples/stage-05/grounding.config.yaml?raw'
import verifierTests from '../../examples/stage-05/test_grounding_verifier.py?raw'
import reranker from '../../examples/stage-05/reranker.py?raw'
import rerankSettings from '../../examples/stage-05/reranker.config.yaml?raw'
import rerankTests from '../../examples/stage-05/test_reranker.py?raw'
import chunker from '../../examples/stage-05/chunker.py?raw'
import chunkSettings from '../../examples/stage-05/chunking.config.yaml?raw'
import chunkTests from '../../examples/stage-05/test_chunker.py?raw'
import embeddings from '../../examples/stage-05/embedding_spaces.py?raw'
import embeddingSettings from '../../examples/stage-05/embeddings.config.json?raw'
import embeddingTests from '../../examples/stage-05/test_embedding_spaces.py?raw'
import worker from '../../examples/evidence/ingestion/worker.py?raw'
import settings from '../../examples/evidence/ingestion/ingestion.config.yaml?raw'
import tests from '../../examples/evidence/ingestion/test_worker.py?raw'
import fixture from '../../examples/evidence/ingestion/fixture.py?raw'
import dependencies from '../../examples/evidence/ingestion/requirements.txt?raw'
import indexes from '../../examples/evidence/ingestion/chunks.sql?raw'
import lifecycle from '../../examples/evidence/ingestion/quarantine.json?raw'
import workflow from '../../examples/evidence/evidence.yml?raw'
import gate from '../../examples/evidence/eval/gate.py?raw'
import graph from '../../examples/evidence/graph/run.py?raw'
import limits from '../../examples/evidence/graph/graph.json?raw'
import search from '../../examples/evidence/retrieval/search.py?raw'
import readme from '../../examples/evidence/README.md?raw'
import variables from '../../examples/stage-09/iac/aws-inference/terraform.tfvars.example?raw'
import { Artifact } from './Artifact'

const root = 'https://github.com/ashvins1912/AI-Engineering-Academy/tree/main/examples/'
const files: Record<string, Record<string, string>> = {
  ingestion: {'ingestion.config.yaml':settings, 'worker.py':worker, 'requirements.txt':dependencies,
    'fixture.py':fixture, 'test_worker.py':tests, 'chunks.sql':indexes, 'quarantine.json':lifecycle},
  retrieval: {'search.py':search, 'chunks.sql':indexes},
  graph: {'graph.json':limits, 'run.py':graph},
  eval: {'evidence.yml':workflow, 'gate.py':gate}
}

const searchFiles = {'vector_indexes.py':vectorSource,'hybrid_retrieval.py':retrievalSource,'retrieval.config.json':retrievalSettings,'test_search.py':searchTests}
const packs:Record<string,[string,string,Record<string,string>]> = {
  graphrag:['python graphrag.py','Use 0–4 hops and confidence, merge and graph weights from 0 to 1. Allow works_for, located_in or partners_with. Level 0 groups connected entities. Level 1 omits partnership links. The offline fixture uses reviewed aliases, rule-based extraction and fixed vectors. For production, scope identity resolution and invalidate summaries on access changes.',
    {'graphrag.config.json':graphCfg,'graphrag.py':graphSource,'test_graphrag.py':graphTests}],
  'agentic-rag':['python adaptive_rag.py','Set positive limits for calls, rounds, subqueries and hop time. Confidence, coverage and relevance must be above 0 and at most 1. The browser simulates latency. Python enforces deadlines and accepts only records with tenant, ACL, document ID, version and text. In production propagate deadlines and cancellation to each tool.',
    {'adaptive_rag.config.yaml':agentCfg,'adaptive_rag.py':agentSource,'test_adaptive_rag.py':agentTests}],
  'vector-db':['python vector_indexes.py indexes.config.json','Use 1 ≤ nprobe ≤ nlist ≤ authorized point count and 1–16 quantization bits. M and efSearch control the teaching graph. In production use the PostgreSQL HNSW settings in the SQL file, with ef_construction at least twice m. Run the SQL in a disposable pgvector database and inspect both plans. Planner overrides are for the tiny fixture only.',
    {'indexes.config.json':vectorSettings,'pgvector_lab.sql':pgLab,...searchFiles}],
  retrieval:['python hybrid_retrieval.py retrieval.config.json','Use nonnegative rank weights and rrf_k, positive candidate and rerank limits up to 100 and a rerank threshold from 0 to 1. Production deployments need labelled query slices and a pinned encoder. The deterministic router handles exact IDs, expansion and compound requests here.',
    searchFiles],
  generation:['python grounding_verifier.py','Use a score from 0 to 1, temperature from 0 to 0.2 and positive context and output budgets. Strict mode verifies complete quoted lines against sanitized sources. ID-only checks cannot establish claim support. Use the deployed tokenizer for production counts and evaluate paraphrases separately. Pattern matching cannot detect every injection.',
    {'grounding.config.yaml':groundingSettings,'grounding_verifier.py':verifier,'test_grounding_verifier.py':verifierTests}],
  reranking:['python reranker.py','Use 1 ≤ final_top_n ≤ stage1_candidate_pool, positive rrf_k, batch size, sequence length and timeout, and a 0–1 score floor. The demo uses local word overlap. For a cached model install sentence-transformers and run python reranker.py --model. Endpoint names illustrate residency policy. No external requests are made. A timed-out scorer may continue in a bounded worker. Production services need cancellation and calibrated thresholds.',
    {'reranker.config.yaml':rerankSettings,'reranker.py':reranker,'hybrid_retrieval.py':retrievalSource,'test_reranker.py':rerankTests}]
}

export default function ReferenceFiles({pillar}: {pillar:string}) {
  if (packs[pillar]) {
    const [command,notes,assets] = packs[pillar]
    const test = Object.keys(assets).find(name=>name.startsWith('test_'))
    return <section><h4>Local demo · examples/stage-05</h4>
      <p>Save these files together. The offline demo uses Python 3.11+ and JSON syntax for YAML files.</p>
      <pre className="practice-code">{command}{'\n'}python -m unittest {test} -v</pre>
      <p>{notes}</p>
      {Object.entries(assets).map(([name,text])=><Artifact key={name} name={name} text={text}/>)}
      {pillar==='retrieval' && <a href={root+'evidence/retrieval'}>SQLite retrieval integration</a>}
    </section>
  }
  if (pillar === 'chunking' || pillar === 'rag-embeddings') {
    const split = pillar === 'chunking'
    const module = split ? 'chunker' : 'embedding_spaces'
    return <section>
      <h4>{split ? 'Compare five splitters' : 'Rehearse a blue-green migration'}</h4>
      <p>Save all three files together or run from examples/stage-05 with Python 3.11+. The default exercise uses the standard library.</p>
      <pre className="practice-code"><code>python {module}.py{'\n'}python -m unittest test_{module} -v</code></pre>
      {split ? <>
        <p>Use 0 ≤ overlap &lt; width, child size ≤ parent maximum, similarity from −1 to 1 and percentile above 0 through 100. Change strategy_default to fixed, recursive, parent_child or contextual. For semantic, supply embed_fn as in the tests. The YAML uses JSON syntax. Keep that syntax for the standard library loader.</p>
        <p>Offsets exclude the end position. Token positions count whitespace-separated words. Replace this tokenizer with the encoder tokenizer before setting production limits. Parent–child mode protects pipe tables and fenced code. Atomic children may exceed the child target. Blocks larger than a parent require review.</p>
        <p>Set breakpoint_percentile to 90 to select the largest adjacent cosine drops instead of a fixed threshold. The minimum governs topic breaks. The hard maximum and final tail can yield shorter groups.</p>
      </> : <>
        <p>Use positive dimensions and batch sizes, a 0–1 accuracy gate and nonnegative latency budget. Blue uses three coordinates and green uses four. The local vocabulary encoder accepts “money back” as a synonym for “refund”. Try lowering max_p95_ms below the simulated 80 ms to block promotion.</p>
        <p>For a trained encoder, install sentence-transformers, cache a reviewed model, set its model_id, full commit revision, dimensions and required prefixes. Use cosine, dot or L2. The example assumes one authorized document set. In production replay writes and deletes to both indexes, verify permissions and measure shadow latency before changing the shared alias.</p>
      </>}
      <Artifact name={split?'chunking.config.yaml':'embeddings.config.json'} text={split?chunkSettings:embeddingSettings}/>
      <Artifact name={module+'.py'} text={split?chunker:embeddings}/>
      <Artifact name={'test_'+module+'.py'} text={split?chunkTests:embeddingTests}/>
    </section>
  }
  if (pillar === 'terraform') return <details>
    <summary>Terraform · development inputs</summary>
    <p>Replace the sample ARNs and digest. Keep state separate for each customer. Run terraform init -backend=false and terraform validate in a disposable checkout.</p>
    <Artifact name="terraform.tfvars.example" text={variables}/>
    <a href={root+'stage-09/iac/aws-inference'}>Full Terraform module</a>
  </details>
  return <section>
    <h4>Local reference · examples/evidence</h4>
    <p>Run from the evidence folder with Python 3.11+. The README includes commands and production considerations.</p>
    {pillar === 'ingestion' && <p>Use positive size, page and timeout limits, confidence from 0 to 1 and nonnegative retry counts. Use trusted PDF fixtures and install Tesseract. Review scans below 0.75 confidence. SQLite stores the demo data. The pgvector migration and S3 expiry rule are separate deployment examples.</p>}
    {Object.entries({...files[pillar], 'README.md':readme}).map(([name,text]) => <Artifact key={name} name={name} text={text}/>)}
    <nav aria-label="Evidence pipeline folders">{Object.keys(files).map(key =>
      <a key={key} style={{marginRight:12}} href={root+'evidence/'+key}>{key} ↗</a>)}</nav>
  </section>
}
