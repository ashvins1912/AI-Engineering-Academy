import {useEffect,useState} from 'react'
import {readUnits,summarizeUnits,nextReview,type PracticeUnit} from '../data/competencyEvidence'
import {dimensions} from '../data/knowledgeTransfer'
import './KnowledgeTransfer.css'
export default function CompetencyOverview(){
 const [units,setUnits]=useState<PracticeUnit[]>([])
 const [error,setError]=useState(false)
 const refresh=()=>{try{setUnits(readUnits(localStorage));setError(false)}catch{setError(true)}}
 useEffect(()=>{refresh();window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh)}},[])
 const {counts,weak}=summarizeUnits(units)
 const due=units.filter(u=>u.checkpoint&&Date.parse(nextReview(u.checkpoint))<=Date.now())
 return <section className="kt-shell" aria-label="Consolidated competency evidence"><h3>Practice evidence across learning studios</h3><p>Includes saved six-skill practice and scored checkpoint records on this device. Other legacy progress remains below. These records are editable browser data, not verified credentials.</p><div className="kt-scores"><div><strong>{counts.explored}</strong><span>Units with recorded practice</span></div><div><strong>{counts.selfIndependent}</strong><span>All six skills self-rated independent</span></div><div><strong>{counts.checkpointPassed}</strong><span>Scored practice checkpoints passed</span></div><div><strong>{due.length}</strong><span>Checkpoints due for review</span></div></div><h4>Skills needing practice among recorded units</h4><ul>{dimensions.map(d=><li key={d}>{d}: {weak[d]} units below independent self-rating</li>)}</ul><details><summary>Review queue ({due.length})</summary>{due.length?due.slice(0,100).map(u=><p key={u.id}>{u.id} — {u.checkpoint?.kind}</p>):<p>No saved checkpoints due.</p>}</details><button type="button" onClick={refresh}>Refresh local evidence</button>{error&&<p role="status">Local storage unavailable.</p>}<p>Independently verified proficiency: not assessed. A correct fixture or quiz does not establish comprehensive mastery.</p></section>
}
