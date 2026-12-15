export type ReaderBlock={kind:'text'|'heading'|'code'|'list'|'math';text:string;language?:string;items?:string[];ordered?:boolean;level?:number}
// Bounded inert Markdown subset. All strings remain React text, never HTML or executable code.
export function parseReaderBlocks(input:string):ReaderBlock[]{
 const blocks:ReaderBlock[]=[],lines=input.split(/\r?\n/);let paragraph:string[]=[]
 const flush=()=>{if(paragraph.length){blocks.push({kind:'text',text:paragraph.join('\n')});paragraph=[]}}
 for(let i=0;i<lines.length;){
  const line=lines[i],fence=line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
  if(fence){flush();const start=i,body:string[]=[];i++;let closed=false;while(i<lines.length){const end=lines[i].match(/^ {0,3}(`{3,}|~{3,})\s*$/);if(end&&end[1][0]===fence[1][0]&&end[1].length>=fence[1].length){i++;closed=true;break}body.push(lines[i++])}blocks.push(closed?{kind:'code',language:fence[2].trim(),text:body.join('\n')}:{kind:'text',text:lines.slice(start,i).join('\n')});continue}
  if(line.trim()==='$$'){flush();const start=i,body:string[]=[];i++;while(i<lines.length&&lines[i].trim()!=='$$')body.push(lines[i++]);if(i<lines.length){i++;blocks.push({kind:'math',text:body.join('\n')})}else blocks.push({kind:'text',text:lines.slice(start).join('\n')});continue}
  const heading=line.match(/^ {0,3}(#{1,6})\s+(.+)$/);if(heading){flush();blocks.push({kind:'heading',level:heading[1].length,text:heading[2]});i++;continue}
  const list=line.match(/^ {0,3}([-+*]|\d+[.)])\s+(.+)$/);if(list){flush();const items:string[]=[],ordered=/^\d/.test(list[1]);while(i<lines.length){const m=lines[i].match(/^ {0,3}([-+*]|\d+[.)])\s+(.+)$/);if(!m||/^\d/.test(m[1])!==ordered)break;items.push(m[2]);i++}blocks.push({kind:'list',text:'',items,ordered});continue}
  if(!line.trim())flush();else paragraph.push(line);i++
 }flush();return blocks
}
