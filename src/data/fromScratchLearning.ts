export type Question = {stage:string;question:string;options:string[];correct:number;explanation:string}
export type Section = {heading:string;body:string}
const record = (x:unknown): x is Record<string,unknown> => typeof x==='object' && x!==null && !Array.isArray(x)
const nonempty = (x:unknown): x is string => typeof x==='string' && x.trim().length>0
export function parseQuiz(text:string):Question[] {
 const raw:unknown=JSON.parse(text)
 const items = Array.isArray(raw) ? raw : record(raw) ? raw.questions : undefined
 if(!Array.isArray(items)||items.length===0||items.length>100)throw new Error('Unsupported quiz structure')
 return items.map((q:unknown)=>{
  if(!record(q)||!nonempty(q.question)||!Array.isArray(q.options)||q.options.length<2||q.options.length>20||!q.options.every(nonempty)||typeof q.correct!=='number'||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length||typeof q.explanation!=='string')throw new Error('Unsupported question or answer key')
  return {stage:nonempty(q.stage)?q.stage:'unspecified',question:q.question,options:q.options,correct:q.correct,explanation:q.explanation}
 })
}
export function scoreQuiz(questions:Question[],answers:Record<number,number>) {
 const answered=questions.filter((q,i)=>Number.isInteger(answers[i])&&answers[i]>=0&&answers[i]<q.options.length).length
 return {answered,total:questions.length,correct:questions.filter((q,i)=>answers[i]===q.correct).length,complete:answered===questions.length&&questions.length>0}
}
export function splitLesson(text:string):Section[] {
 const sections:Section[]=[]
 let heading='Introduction',lines:string[]=[],fence:{char:string;length:number}|null=null
 const flush=()=>{const body=lines.join('\n').trim();if(body)sections.push({heading,body});lines=[]}
 for(const line of text.split(/\r?\n/)){
  const marker=line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
  if(marker){
   const char=marker[1][0],length=marker[1].length
   if(!fence)fence={char,length}
   else if(fence.char===char&&length>=fence.length&&!marker[2].trim())fence=null
   lines.push(line);continue
  }
  const match=!fence?line.match(/^ {0,3}#{1,2}\s+(.+?)\s*#*\s*$/):null
  if(match){flush();heading=match[1]}
  else lines.push(line)
 }
 flush()
 return sections.length?sections:[{heading:'Original lesson',body:text}]
}
