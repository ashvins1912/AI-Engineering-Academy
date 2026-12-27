export function Artifact({name,text}: {name:string,text:string}) {
  return <details style={{minWidth:0, marginBlock:10}}>
    <summary style={{cursor:'pointer'}}>{name}</summary>
    <pre className="practice-code" style={{overflow:'auto',maxHeight:'26rem'}}><code>{text}</code></pre>
    <a download={name} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}>Download {name}</a>
  </details>
}
