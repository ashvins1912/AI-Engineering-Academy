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

export default function ReferenceFiles({pillar}: {pillar:string}) {
  if (pillar === 'terraform') return <details>
    <summary>Terraform · development inputs</summary>
    <p>Replace the sample ARNs and digest. Keep state separate for each customer. Run terraform init -backend=false and terraform validate in a disposable checkout.</p>
    <Artifact name="terraform.tfvars.example" text={variables}/>
    <a href={root+'stage-09/iac/aws-inference'}>Full Terraform module</a>
  </details>
  return <section>
    <h4>Local reference · examples/evidence</h4>
    <p>Run from the evidence folder with Python 3.11+. The README includes commands and production considerations.</p>
    {pillar === 'ingestion' && <p>Use trusted PDF fixtures and install Tesseract. Review scans below 0.75 confidence. SQLite stores the demo data. The pgvector migration and S3 expiry rule are separate deployment examples.</p>}
    {Object.entries({...files[pillar], 'README.md':readme}).map(([name,text]) => <Artifact key={name} name={name} text={text}/>)}
    <nav aria-label="Evidence pipeline folders">{Object.keys(files).map(key =>
      <a key={key} style={{marginRight:12}} href={root+'evidence/'+key}>{key} ↗</a>)}</nav>
  </section>
}
