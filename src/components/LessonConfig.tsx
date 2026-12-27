import { FocusTable } from './Stage5Focus'
import { focusSteps } from '../data/stage5Focus'
import { ReferencePanel } from './ReferencePanel'
import { Artifact } from './Artifact'
import { lessonBinding } from '../data/lessonBindings'

export function LessonConfig({lessonId,reader=false}: {lessonId:string,reader?:boolean}) {
  const slug = lessonId.split(':').pop()!
  const pillar = focusSteps(lessonId) ? slug : ({chunking:'chunking','rag-embeddings':'rag-embeddings',ingestion:'ingestion', retrieval:'retrieval', langgraph:'graph', 'agent-loop':'graph', 'eval-ci':'eval'} as Record<string,string>)[slug]
  return <section>
    {reader && focusSteps(lessonId) && <><h3>Compare methods</h3><FocusTable id={lessonId}/></>}
    <h3>5. Configuration</h3>
    <p>Demo defaults for the lesson checks. Save the file at the repository root and run <code>python examples/evidence/run_fixture.py lesson.json</code>. For production, replace these small cases with reviewed inputs and expected results.</p>
    <Artifact name="lesson.json" text={JSON.stringify(lessonBinding(lessonId).config, null, 2)}/>
    {slug === 'tokenization' && <>
      <Artifact name="tokenizer.json" text={JSON.stringify({version:'1.0',normalizer:{type:'NFKC'}, model:{type:'BPE',vocab:{l:0,o:1,w:2,g:3,lo:4,low:5},merges:[['l','o'],['lo','w']]}},null,2)}/>
      <p>Demo vocabulary for low and log only. Install tokenizers==0.22.2 and run <code>from tokenizers import Tokenizer; print(Tokenizer.from_file("tokenizer.json").encode("low").tokens)</code>. Deploy the full tokenizer paired with the model revision.</p>
    </>}
    {pillar && <ReferencePanel pillar={pillar}/>}
  </section>
}
