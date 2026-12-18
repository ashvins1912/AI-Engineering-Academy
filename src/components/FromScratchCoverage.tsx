import { useEffect, useState } from 'react'
import catalog from '../data/fromScratchCatalog.json'
type Row = {id:string; sourceFolder:boolean; documents:boolean; quiz:boolean; codeFiles:number;testFiles:number;notebookFiles:number;recommendedAcademyStages:number[]}
type Coverage = {snapshot:string;indexed:number;sourceFolders:number;documents:number;quizzes:number;withCodeFiles:number;withTestFiles:number;withNotebookFiles:number;rows:Row[]}
const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
function parse(value:unknown):Coverage{
 if(!value||typeof value!=='object')throw Error('Invalid coverage')
 const v=value as Coverage
 const ids=new Set(catalog.phases.flatMap(p=>p.lessons.map(l=>l.id)))
 if(v.snapshot!==catalog.commit||v.indexed!==catalog.indexedLessons||!Array.isArray(v.rows)||v.rows.length!==ids.size)throw Error('Snapshot mismatch')
 for(const row of v.rows){
  if(!row||!ids.delete(row.id)||typeof row.sourceFolder!=='boolean'||typeof row.documents!=='boolean'||typeof row.quiz!=='boolean'||![row.codeFiles,row.testFiles,row.notebookFiles].every(integer)||!Array.isArray(row.recommendedAcademyStages)||!row.recommendedAcademyStages.every(n=>integer(n)&&n>=1&&n<=12))throw Error('Invalid evidence row')
 }
 const counts=[v.rows.filter(r=>r.sourceFolder).length,v.rows.filter(r=>r.documents).length,v.rows.filter(r=>r.quiz).length,v.rows.filter(r=>r.codeFiles>0).length,v.rows.filter(r=>r.testFiles>0).length,v.rows.filter(r=>r.notebookFiles>0).length]
 if(ids.size||counts.some((n,i)=>n!==[v.sourceFolders,v.documents,v.quizzes,v.withCodeFiles,v.withTestFiles,v.withNotebookFiles][i]))throw Error('Coverage totals mismatch')
 return v
}
export default function FromScratchCoverage({lessonId}:{lessonId:string}){
 const [report,setReport]=useState<Coverage|null>(null)
 const [status,setStatus]=useState('Checking generated source evidence…')
 useEffect(()=>{
  const controller=new AbortController()
  const load=async()=>{try{
   const response=await fetch('/from-scratch-source/'+catalog.commit+'/coverage-assessment.json',{signal:controller.signal,credentials:'omit',redirect:'error'})
   if(!response.ok)throw Error('Unavailable')
   const text=await response.text()
   if(text.length>4_000_000)throw Error('Oversized evidence')
   const parsed=parse(JSON.parse(text))
   if(!controller.signal.aborted){setReport(parsed);setStatus('Generated snapshot assessment loaded.')}
  }catch{if(!controller.signal.aborted)setStatus('Local evidence pack unavailable. Run the pinned importer and assessor; no per-lesson source evidence is inferred.')}}
  void load()
  return()=>controller.abort()
 },[])
 const row=report?.rows.find(r=>r.id===lessonId)
 return <article className="dsde-card" aria-label="Source coverage assessment"><h3>Coverage and completion evidence</h3><p role="status">{status}</p>
 {report&&<><p>Imported English documents: {report.documents}/{report.indexed} · Source quizzes: {report.quizzes}/{report.indexed} · Academy-only quizzes: {report.indexed-report.quizzes}</p><p>Lessons with code paths: {report.withCodeFiles}; test paths: {report.withTestFiles}; notebook paths: {report.withNotebookFiles}. These are inventory counts, not executed tests.</p></>}
 {row&&<dl><dt>Selected lesson</dt><dd>{row.id}</dd><dt>Source document integrity</dt><dd>{row.documents?'Exported and hash-checked by assessor':'Not exported'}</dd><dt>Source quiz</dt><dd>{row.quiz?'Exported; answer key requires independent review':'No original quiz · four Academy questions in Study & quiz'}</dd><dt>Source artifacts</dt><dd>{row.codeFiles} code paths, {row.testFiles} test paths, {row.notebookFiles} notebook paths</dd><dt>Suggested Academy stages</dt><dd>{row.recommendedAcademyStages.join(', ')} (phase-level suggestion, not reviewed topic equivalence)</dd></dl>}
 <p>Individual Academy-authored implementation, runtime verification and independent review are not inferred from this report. A completed checklist or source-key quiz score does not certify mastery.</p>
 </article>
}
