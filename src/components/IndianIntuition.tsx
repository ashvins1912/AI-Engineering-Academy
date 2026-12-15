import { useState } from 'react'
import cards from '../data/indianIntuitionLessons.json'
import './IndianIntuition.css'
import KnowledgeTransfer from './KnowledgeTransfer'
export const indianIntuitionTargets = new Set(cards.flatMap(card=>card.targets))
export default function IndianIntuition({lessonId}:{lessonId:string}){
 const card=cards.find(c=>c.targets.includes(lessonId))
 const [revealed,setRevealed]=useState<string|null>(null)
 if(!card)return <p className="ii-pending">Everyday Indian learning companion is not yet authored for this lesson. Continue with the original technical content.</p>
 return <>
 <section className="indian-intuition" aria-label="Everyday Indian learning companion">
 <header><span className="ii-kicker">Quick intuition · Indian everyday examples</span><h3>Understand the core idea before the code</h3><p>This companion explains a selected mechanism in the lesson, not every detail. Product-style examples are hypothetical designs, not claims about proprietary implementations.</p></header>
 <section><h4>Section A: The 30-Second Desi Analogy (Daily Life Correlation)</h4><p>{card.scenario}</p><table className="ii-table"><thead><tr><th scope="col">Technical component</th><th scope="col">Everyday counterpart</th></tr></thead><tbody>{card.mapping.map(([term,meaning])=><tr key={term}><th scope="row">{term}</th><td>{meaning}</td></tr>)}</tbody></table></section>
 <section><h4>Section B: Plain-English Intuition (How It Actually Works)</h4><ol>{card.steps.map(step=><li key={step}>{step}</li>)}</ol><p><strong>Why do we even need this?</strong> {card.need}</p><p className="ii-limit"><strong>Technical boundary:</strong> {card.limits}</p></section>
 <section><h4>Section C: Real-World Indian Product Use Case</h4><p>{card.useCase}</p><p><strong>Practice scenario:</strong> {card.practice}</p></section>
 <section><h4>Section D: Edge Cases &amp; "What Goes Wrong?" (Interview &amp; Production Lens)</h4><dl className="ii-mapping">{card.failures.map(([problem,fix])=><div key={problem}><dt>{problem}</dt><dd><strong>Technical fix:</strong> {fix}</dd></div>)}</dl></section>
 <section><h4>Section E: Quick Self-Check (Practical Recall)</h4><ol>{card.questions.map(([question])=><li key={question}>{question}</li>)}</ol><button type="button" aria-expanded={revealed===lessonId} onClick={()=>setRevealed(old=>old===lessonId?null:lessonId)}>{revealed===lessonId?'Hide answer key':'Reveal answer key'}</button>{revealed===lessonId&&<ol>{card.questions.map(([question,answer])=><li key={question}>{answer}</li>)}</ol>}</section>
 </section>
 <KnowledgeTransfer key={lessonId} lessonId={lessonId}/>
 </>
}
