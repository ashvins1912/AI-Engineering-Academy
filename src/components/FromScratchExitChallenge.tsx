import {useState} from 'react'
import {recordCheckpoint} from '../data/competencyEvidence'
import challenges from '../data/fromScratchExitChallenges.json'
export default function FromScratchExitChallenge({phase}:{phase:number}){
 const challenge=challenges[phase]
 const [choice,setChoice]=useState('')
 const [submitted,setSubmitted]=useState(false)
 if(!challenge)return null
 return <section className="dsde-card kt-shell" aria-label="Phase exit challenge"><h3>Try an unfamiliar phase example</h3><p>Answer before running the shared phase simulator. This checks one phase-level mechanism, not every individual lesson.</p><fieldset><legend>{challenge.question}</legend>{challenge.options.map(option=><label key={option}><input type="radio" name={'phase-exit-'+phase} checked={choice===option} disabled={submitted} onChange={()=>setChoice(option)}/>{option}</label>)}</fieldset><div className="kt-actions"><button type="button" disabled={!choice||submitted} onClick={()=>{setSubmitted(true);recordCheckpoint('phase:'+phase,'phase-fixture',choice===challenge.expected?1:0,1)}}>Check phase answer</button><button type="button" onClick={()=>{setChoice('');setSubmitted(false)}}>Retry challenge</button></div>{submitted&&<p role="status"><strong>{choice===challenge.expected?'Correct.':'Review required.'}</strong> {challenge.explanation} Expected result: {challenge.expected}. Try a different input yourself before claiming mastery.</p>}</section>
}
