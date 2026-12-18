import reasons from './quizReasons.json'
import cases from './lessonCases.json'
import cards from './indianIntuitionLessons.json'
import {scoreQuiz, type Question} from './fromScratchLearning'

type Note = {why:string; review?:boolean}
export type PracticeQuestion = Question & {review?:boolean; academy?:boolean}
const notes:Record<string,Note> = reasons
const index = new Map(cards.flatMap(card=>card.targets.map(id=>[id,card] as const)))
const scenarios:Record<string,typeof cases['fs:00-01']> = cases

// Match a pinned question even if its position changes. Never use this checksum for security.
function fingerprint(text:string) {
  let hash=2166136261
  for(const char of text) hash=Math.imul(hash ^ char.codePointAt(0)!,16777619)
  return (hash>>>0).toString(16).padStart(8,'0')
}

export function sourcePractice(id:string, questions:Question[]):PracticeQuestion[] {
  return questions.map(q=>{
    if(q.explanation.trim()) return q
    const key=id.replace(/^fs:/,'')+':'+fingerprint(JSON.stringify([q.question,q.options,q.correct]))
    const note=notes[key]
    return note ? {...q,explanation:note.why,review:note.review,academy:true}
      : {...q,explanation:'No matching explanation. Check the original lesson before relying on this answer.',review:true}
  })
}

export function practiceScore(items:PracticeQuestion[], answers:Record<number,number>){
  const scored:Question[]=[]
  const picks:Record<number,number>={}
  items.forEach((q,i)=>{
    if(!q.review){
      picks[scored.length]=answers[i]
      scored.push(q)
    }
  })
  return scoreQuiz(scored,picks)
}

export function lessonPractice(id:string, attempt=0) {
  const card=index.get(id)
  const item=scenarios[id]
  if(!card||!item) throw Error('No practice for '+id)
  const seed=parseInt(fingerprint(id),16)+attempt
  const term=card.mapping[seed%card.mapping.length]
  const fault=seed%2
  const [symptom,fix]=card.failures[fault]
  const [other,otherFix]=card.failures[1-fault]
  const make=(stage:string,question:string,options:string[],correct:number,explanation:string):Question=>{
    const n=options.length
    const shift=(parseInt(fingerprint(id+stage),16)+attempt)%n
    return {stage,question,options:options.slice(shift).concat(options.slice(0,shift)),
      correct:(correct+n-shift)%n,explanation}
  }
  const quiz=[
    make('Decision',item.question,[item.correct,item.alternative],0,item.why),
    make('Meaning','In this example, which term matches “'+term[1]+'”?',card.mapping.map(m=>m[0]),card.mapping.indexOf(term),
      term[0]+' → '+term[1]+'. '+card.need),
    make('Sequence','Which step comes first in this worked example?',card.steps,0,
      card.steps.join(' → ')),
    make('Recovery','Which response addresses this failure most directly? '+symptom,[fix,otherFix],0,
      symptom+' → '+fix+'. The other response addresses “'+other+'”.')
  ]
  return {card,item,quiz}
}
