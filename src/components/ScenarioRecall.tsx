import {useState} from 'react'
type Pair=string[]
export default function ScenarioRecall({questions}:{questions:Pair[]}){
 const [responses,setResponses]=useState<Record<number,string>>({})
 const [review,setReview]=useState(false)
 const [ratings,setRatings]=useState<Record<number,string>>({})
 const ready=questions.every((_,i)=>Boolean(responses[i]?.trim()))
 const reviewed=questions.every((_,i)=>ratings[i]==='matches'||ratings[i]==='revise')
 return <section aria-label="Closed-book scenario assessment" className="kt-panel">
 <h4>Closed-book recall and self-review</h4><p>Available for every mapped lesson, including lessons without an upstream quiz. Write your own answer before checking the Academy's suggested response. This is not an independently graded test.</p>
 {questions.map(([question,answer],i)=><div key={i} className="kt-panel"><label>{i+1}. {question}<textarea rows={3} maxLength={2000} value={responses[i]??''} disabled={review} onChange={e=>setResponses(old=>({...old,[i]:e.target.value}))}/></label>{review&&<><p><strong>Suggested answer:</strong> {answer}</p><label>Compare your reasoning<select value={ratings[i]??''} onChange={e=>setRatings(old=>({...old,[i]:e.target.value}))}><option value="">Choose review outcome</option><option value="matches">Matches key reasoning</option><option value="revise">Needs revision</option></select></label></>}</div>)}
 <div className="kt-actions"><button type="button" disabled={!ready||review} onClick={()=>setReview(true)}>Review my answers</button><button type="button" onClick={()=>{setResponses({});setReview(false);setRatings({})}}>Retry closed-book</button></div>
 {reviewed&&review&&<p role="status">{questions.filter((_,i)=>ratings[i]==='matches').length}/{questions.length} answers self-reviewed as matching. Reproduce an unseen example before claiming independent mastery.</p>}
 </section>
}
