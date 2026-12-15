export type Lab = {title:string;input:string;min:number;max:number;initial:number;fault:string;explanation:string}
export type Result = {steps:{label:string;value:string}[];result:string;blocked:boolean}
const definitions: [string,string,number,number,number,string,string][] = [
['Environment readiness','Installed dependencies',0,3,3,'Runtime mismatch','Three dependencies and a compatible runtime are required.'],
['Dot product','First coordinate',0,8,3,'Dimension mismatch','Multiply matching coordinates of [x,2] and [4,1], then sum.'],
['Classification precision','True positives out of 10',0,10,8,'Train/test leakage','TP/(TP+FP) must be measured on held-out evidence.'],
['Gradient descent','Learning rate × 10',1,12,3,'Nonfinite gradient','For loss w² starting at w=4, gradient=8.'],
['Mean convolution','Center pixel',0,9,5,'Wrong kernel shape','The other eight pixels equal one; sum and divide by nine.'],
['Lexical matching','Matched terms out of 4',0,4,3,'Empty query','Unique-term overlap is a baseline, not BM25.'],
['Audio sampling','Samples per second',4,20,12,'Missing samples','A 4 Hz signal needs more than 8 samples/s in this fixture.'],
['Attention softmax','Second key score',0,6,2,'All keys masked','Normalize scores [1,x] using stable softmax.'],
['Toy denoising','Steps',1,8,4,'Invalid schedule','Halve residual 8 each step; not a trained diffusion model.'],
['Q-learning update','Reward',0,10,4,'Missing next state','Q=1, alpha=.5, gamma=.9, max next Q=2.'],
['Next-token loss','Correct token probability %',10,100,60,'Invalid probability','Cross-entropy for one target is negative log probability.'],
['Retrieval recall','Unique relevant hits out of 5',0,5,3,'Duplicate IDs','Divide unique relevant hits by five known relevant documents.'],
['Multimodal fusion','Image weight %',0,100,50,'Missing modality','Combine image score .8 and text score .2.'],
['Tool schema gate','Quantity',0,10,2,'Unauthorized caller','The synthetic tool accepts only positive quantities.'],
['Agent budget','Maximum tool turns',1,6,4,'Persistent tool failure','A scripted task requires three successful tool actions.'],
['Durable workflow','Maximum attempts',1,5,3,'Persistent worker failure','A transient first failure recovers on attempt two with one effect.'],
['Agent allocation','Available slots',1,5,2,'Overlapping ownership','Two independent tasks require two slots and distinct paths.'],
['Serving batch','Batch size',1,8,4,'Capacity exceeded','Illustrative service time is 20+5×batch milliseconds.'],
['Tool authorization','Granted role level',0,3,2,'Approval missing','Protected synthetic write requires role level two and approval.'],
['Release evidence','Passing checks out of 4',0,4,4,'Stale candidate SHA','All four checks must pass for the exact candidate.']
]
export const labs:Lab[]=definitions.map(([title,input,min,max,initial,fault,explanation])=>({title,input,min,max,initial,fault,explanation}))
export function simulate(phase:number,n:number,fault:boolean):Result {
const lab=labs[phase]
if(!lab||!Number.isInteger(n)||n<lab.min||n>lab.max)throw new RangeError('Invalid input')
const steps:Result['steps']=[{label:'Input',value:String(n)}]
const add=(label:string,value:unknown)=>steps.push({label,value:String(value)})
const finish=(result:string,blocked=false):Result=>({steps,result,blocked})
if(fault){add('Validation / policy',lab.fault);return finish('Blocked: '+lab.fault,true)}
switch(phase){
case 0:add('Dependencies',n+'/3');return finish(n===3?'Ready':'Missing dependencies',n!==3)
case 1:add('Products',4*n+' + 2');return finish(String(4*n+2))
case 2:add('False positives',10-n);return finish((n/10).toFixed(2))
case 3:{const w=4-8*n/10;add('Gradient',8);add('Updated weight',w.toFixed(2));return finish('Loss '+(w*w).toFixed(4))}
case 4:add('Pixel sum',8+n);return finish(((8+n)/9).toFixed(4))
case 5:add('Query terms',4);return finish((n/4).toFixed(2))
case 6:add('Nyquist rate',8);return finish(n>8?'Above Nyquist':'Aliasing risk',n<=8)
case 7:{const m=Math.max(1,n),a=Math.exp(1-m),b=Math.exp(n-m);add('Unnormalized weights',a.toFixed(4)+', '+b.toFixed(4));return finish((a/(a+b)).toFixed(4)+', '+(b/(a+b)).toFixed(4))}
case 8:for(let i=1;i<=n;i++)add('Step '+i,(8/2**i).toFixed(4));return finish(String(8/2**n))
case 9:add('TD target',n+1.8);return finish((1+.5*(n+1.8-1)).toFixed(2))
case 10:add('Probability',n/100);return finish(Math.max(0,-Math.log(n/100)).toFixed(4))
case 11:add('Relevant corpus size',5);return finish((n/5).toFixed(2))
case 12:add('Text weight',1-n/100);return finish((.8*n/100+.2*(1-n/100)).toFixed(2))
case 13:add('Schema','quantity > 0');return finish(n>0?'Valid':'Invalid quantity',n===0)
case 14:for(let i=1;i<=Math.min(n,3);i++)add('Action '+i,'success');return finish(n>=3?'Verified':'Budget exhausted',n<3)
case 15:add('Attempt 1','transient failure');if(n>=2)add('Attempt 2','one effect committed');return finish(n>=2?'Recovered, one effect':'Budget exhausted',n<2)
case 16:add('Ownership','backend / docs');return finish(n>=2?'Two tasks integrated':'Insufficient slots',n<2)
case 17:{const time=20+5*n;add('Duration (ms)',time);return finish((1000*n/time).toFixed(2)+' requests/s (illustrative)')}
case 18:add('Minimum role',2);return finish(n>=2?'Authorized':'Denied',n<2)
case 19:add('Required checks',4);return finish(n===4?'Eligible for review':'Release blocked',n!==4)
default:throw new RangeError('Unknown phase')
}}
