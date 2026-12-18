import {ParagraphHelp,Paragraphs} from './ParagraphHelp'
import {parseReaderBlocks} from '../data/readerBlocks'
function Inline({text}:{text:string}){return <>{text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part,i)=>part.startsWith('`')&&part.endsWith('`')?<code key={i}>{part.slice(1,-1)}</code>:part.startsWith('**')&&part.endsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:part)}</>}
export default function SafeSourceReader({text}:{text:string}){
 return <div className="fs-rich-reader">{parseReaderBlocks(text).map((b,i)=>{
 if(b.kind==='code')return <div key={i}><small>{b.language||'Code'}</small><pre><code>{b.text}</code></pre></div>
 if(b.kind==='math')return <div key={i}><small>Formula (original LaTeX notation)</small><pre>{b.text}</pre></div>
 if(b.kind==='heading')return <h6 key={i}><Inline text={b.text}/></h6>
 if(b.kind==='list'){const List=b.ordered?'ol':'ul';return <List key={i}>{b.items?.map((s,j)=><li key={j}><Inline text={s}/><ParagraphHelp text={s}/></li>)}</List>}
 if(b.text.length>1800)return <Paragraphs key={i} text={b.text}/>
 return <div key={i+b.text}><p><Inline text={b.text}/></p><ParagraphHelp text={b.text}/></div>
 })}</div>
}
