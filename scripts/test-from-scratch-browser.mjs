import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'})
const base='http://127.0.0.1:4173'
const pause=ms=>new Promise(r=>setTimeout(r,ms))
let browser
try {
 for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break}catch{} if(i===99)throw Error('Preview unavailable');await pause(100)}
 browser=await chromium.launch({headless:true})
 await mkdir('browser-evidence',{recursive:true})
 const sizes=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080],[844,390]]
 for(const [width,height] of sizes){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://raw.githubusercontent.com/**',route=>route.fulfill({status:404,body:'missing'}))
  await page.route('**/from-scratch-source/**/lesson.txt',route=>route.fulfill({contentType:'text/plain',body:'# Fixture\nIntroductory text.\n## Build\nExample with '+ 'x'.repeat(300)}))
  await page.route('**/from-scratch-source/**/quiz.txt',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({questions:[{question:'What is 2+2?',options:['4','5'],correct:0,explanation:'Addition'}]})}))
  await page.goto(base)
  await page.getByRole('button',{name:'Open From Scratch learning path'}).click()
  const scope=page.locator('.fs-academy')
  await scope.waitFor()
  const check=async(mode)=>{
   const result=await scope.evaluate(el=>{
    const rect=el.getBoundingClientRect()
    const bad=[...el.querySelectorAll('button,input,select,textarea,pre,fieldset')].filter(n=>n.getClientRects().length>0).filter(n=>{const r=n.getBoundingClientRect();return r.right>rect.right+2||r.left<rect.left-2}).map(n=>n.tagName+':'+n.textContent?.slice(0,35))
    return {bad,overflow:document.documentElement.scrollWidth>innerWidth+2}
   })
   assert.deepEqual(result.bad,[],width+' '+mode+' overflowing controls')
   assert.equal(result.overflow,false,width+' '+mode+' page overflow')
  }
  await check('study')
  const kit=scope.getByRole('region',{name:'Beginner to advanced knowledge transfer'})
  await kit.getByLabel(/Practice level/).selectOption('4')
  assert.equal(await kit.getByRole('progressbar',{name:'Interview',exact:true}).getAttribute('value'),'0')
  await kit.getByLabel(/Evidence reference or result/).fill('Synthetic explanation reviewed against fixture')
  assert.equal(await kit.getByRole('progressbar',{name:'Interview',exact:true}).getAttribute('value'),'4')
  await kit.getByRole('button',{name:/Interview · Defend/}).click()
  const recall=kit.getByRole('region',{name:'Closed-book scenario assessment'})
  assert.equal(await recall.getByRole('button',{name:'Review my answers'}).isDisabled(),true)
  const responses=recall.getByRole('textbox')
  await responses.nth(0).fill('First synthetic response')
  await responses.nth(1).fill('Second synthetic response')
  await recall.getByRole('button',{name:'Review my answers'}).click()
  await recall.getByLabel('Compare your reasoning').nth(0).selectOption('matches')
  await recall.getByLabel('Compare your reasoning').nth(1).selectOption('revise')
  await recall.getByText('1/2 answers self-reviewed as matching.',{exact:false}).waitFor()
  await check('knowledge-transfer')
  await kit.getByRole('button',{name:/Beginner · Understand/}).click()
  await scope.getByRole('button',{name:'Read original lesson'}).click()
  await scope.getByRole('region',{name:'Guided source lesson reader'}).waitFor()
  await scope.getByRole('button',{name:'Next section'}).click()
  await check('reading')
  await scope.getByRole('button',{name:'Read source quiz (if available)'}).click()
  await scope.getByRole('radio',{name:'4',exact:true}).check()
  await scope.getByRole('button',{name:'Check answers'}).click()
  await scope.getByText('Source-key score: 1/1 (100%).',{exact:false}).waitFor()
  await check('quiz')
  await scope.getByRole('button',{name:'Visualize',exact:true}).click()
  await scope.getByRole('button',{name:'Next',exact:true}).click()
  await check('visualize')
  await scope.getByRole('button',{name:'Playground',exact:true}).click()
  await scope.getByRole('button',{name:'Run fixture'}).click()
  await scope.getByRole('button',{name:'Reveal output'}).click()
  await check('practice')
  await scope.getByRole('button',{name:'Evidence',exact:true}).click()
  await check('evidence')
  await scope.getByRole('button',{name:'Study & quiz',exact:true}).click()
  await scope.getByRole('checkbox',{name:'Explain the problem and prerequisites'}).check()
  await scope.getByRole('button',{name:'Next lesson',exact:true}).click()
  await scope.getByRole('checkbox',{name:'Explain the problem and prerequisites'}).waitFor()
  assert.equal(await scope.getByRole('checkbox',{name:'Explain the problem and prerequisites'}).isChecked(),false)
  await scope.getByRole('button',{name:'Previous lesson',exact:true}).click()
  assert.equal(await scope.getByRole('checkbox',{name:'Explain the problem and prerequisites'}).isChecked(),true)
  await scope.getByText("I didn't understand this — get a simpler path",{exact:true}).click()
  await scope.getByLabel('Where are you stuck?').selectOption('math')
  await scope.getByRole('button',{name:'Go to recommended learning step'}).click()
  await kit.getByRole('heading',{name:'Foundation · Trace'}).waitFor()
  await check('recovery')
  await page.screenshot({path:'browser-evidence/from-scratch-'+width+'x'+height+'.png',fullPage:true})
  assert.deepEqual(errors,[],width+' uncaught browser errors')
  await page.close()
  console.log(width+'x'+height+': responsive study, quiz, visualization, playground, evidence and lesson progress passed')
 }
}finally{await browser?.close();server.kill()}
