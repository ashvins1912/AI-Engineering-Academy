import {Exercise} from './ReasoningPractice'
import {reasoningFor} from '../data/lessonReasoning'
import {StudyOrigin,studyURL} from '../context/gameLinks'
import StudyGuide from './StudyGuide'
import { useContext,useState } from 'react'
import cards from '../data/indianIntuitionLessons.json'
import './IndianIntuition.css'
import KnowledgeTransfer from './KnowledgeTransfer'
export const indianIntuitionTargets = new Set(cards.flatMap(card=>card.targets))
export default function IndianIntuition({lessonId}:{lessonId:string}){
 const origin=useContext(StudyOrigin)
 const card=reasoningFor(lessonId)?.analogy
 const [revealed,setRevealed]=useState<string|null>(null)
 if(!card)return <p className="ii-pending">Everyday Indian learning companion is not yet authored for this lesson. Continue with the original technical content.</p>
 return <>
 <nav aria-label="Lesson games" style={{display:'flex',flexWrap:'wrap',gap:8}}>
 {origin?.lesson===lessonId&&origin.url.startsWith('?study=')&&origin.url!==studyURL(lessonId)&&<a className="bc-btn-secondary" href={origin.url}>Return to original topic</a>}
 <a className="bc-btn-primary" href={studyURL(lessonId)}>Linked notes &amp; games</a>
 <a className="bc-btn-secondary" href={studyURL(lessonId,'puzzle')}>Guided puzzle</a>
 <a className="bc-btn-secondary" href={studyURL(lessonId,'decision')}>Play decision game</a>
 {card.steps.length>1&&<a className="bc-btn-secondary" href={studyURL(lessonId,'sequence')}>Play sequence game</a>}
 </nav>
 <StudyGuide key={lessonId} lessonId={lessonId}/>
 <section className="indian-intuition" aria-label="Everyday Indian learning companion">
 <header><span className="ii-kicker">Quick intuition · Indian everyday examples</span><h3>Understand the core idea before the code</h3><p>Follow the example, predict the result and check your answer. Product examples are fictional.</p></header>
 <section><h4>1 · Roz ki zindagi se samjho</h4><p>{card.scenario}</p><table className="ii-table"><thead><tr><th scope="col">Technical component</th><th scope="col">Everyday counterpart</th></tr></thead><tbody>{card.mapping.map(([term,meaning])=><tr key={term}><th scope="row">{term}</th><td>{meaning}</td></tr>)}</tbody></table></section>
 <section><h4>2 · How it works, step by step</h4><ol>{card.steps.map(step=><li key={step}>{step}</li>)}</ol><p><strong>Why do we even need this?</strong> {card.need}</p><p className="ii-limit"><strong>Technical boundary:</strong> {card.limits}</p></section>
 <section><h4>3 · Try it in an app</h4><p>{card.useCase}</p><p><strong>Practice scenario:</strong> {card.practice}</p></section>
 <Exercise id={lessonId}/>
 <section><h4>4 · Galti kahaan ho sakti hai?</h4><dl className="ii-mapping">{card.failures.map(([problem,fix])=><div key={problem}><dt>{problem}</dt><dd><strong>Technical fix:</strong> {fix}</dd></div>)}</dl></section>
 <section><h4>5 · Explain it in your own words</h4><ol>{card.questions.map(([question])=><li key={question}>{question}</li>)}</ol><button type="button" aria-expanded={revealed===lessonId} onClick={()=>setRevealed(old=>old===lessonId?null:lessonId)}>{revealed===lessonId?'Hide answer key':'Reveal answer key'}</button>{revealed===lessonId&&<ol>{card.questions.map(([question,answer])=><li key={question}>{answer}</li>)}</ol>}</section>
 </section>
 <KnowledgeTransfer key={lessonId} lessonId={lessonId}/>
 </>
}
