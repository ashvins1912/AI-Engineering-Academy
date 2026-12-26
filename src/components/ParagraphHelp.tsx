import {useState} from 'react'
import { InlineCodeText } from './shared/InlineCodeText'
import notes from '../data/readingNotes.json'
const authored: Record<string,string> = notes

export function ParagraphHelp({text}:{text:string}) {
  const passage = text.trim().replace(/^>\s*/, '')
  const builtIn = Object.hasOwn(authored,passage) ? authored[passage] : undefined
  const [draft,setDraft]=useState('')
  const [status,setStatus]=useState('')
  const local = typeof location !== 'undefined' && ['127.0.0.1','localhost','[::1]'].includes(location.hostname)
  async function translate() {
    setStatus('Translating locally…')
    try {
      const res=await fetch('/api/hinglish',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({text:passage}),signal:AbortSignal.timeout(150000)})
      if(res.status===429){setStatus('Model busy. Retry when the previous paragraph finishes.');return}
      if(!res.ok) throw Error()
      const data=await res.json()
      if(typeof data.translation!=='string'||!data.translation.trim()) throw Error()
      setDraft(data.translation)
      setStatus('')
    } catch { setStatus('No complete draft received. Check the local model setup in the README. The original stays visible.') }
  }
  if(!builtIn && !local) return null
  return <details className="paragraph-help">
    <summary>{builtIn?'Hinglish mein padho':'Hinglish · local model'}</summary>
    {builtIn ? <p lang="hi-Latn"><InlineCodeText text={builtIn}/></p> : draft ? <>
      <strong>Machine draft · verify terms and numbers against the original</strong>
      <p lang="hi-Latn">{draft}</p>
    </> : <>
      <p>Optional local GGUF model required. This sends only the selected lesson passage to the Academy server on this computer.</p>
      <button type="button" className="bc-btn-secondary" disabled={status==='Translating locally…'} onClick={translate}>Translate passage</button>
      <p role="status">{status}</p>
    </>}
  </details>
}

// Bound each model request and keep fenced code and formula blocks out of translation.
export function Paragraphs({text}:{text:string}) {
  const passages=text.split(/\n\s*\n/).flatMap(block=>{
    const chunks:string[]=[]
    let rest=block.trim()
    while(rest.length>1700) {
      const space=rest.lastIndexOf(' ',1700)
      const stop=space>0?space:1700
      chunks.push(rest.slice(0,stop))
      rest=rest.slice(stop).trimStart()
    }
    return [...chunks,rest]
  })
  return <>{passages.map((s,i)=><div key={i+s}><p><InlineCodeText text={s}/></p><ParagraphHelp text={s}/></div>)}</>
}
