import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'

const base='http://127.0.0.1:4176'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4176','--strictPort'],{stdio:'inherit'})
let browser
try {
  for(let n=0;n<100;n++){
    if(await fetch(base).then(r=>r.ok).catch(()=>false)) break
    await delay(100)
  }
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
  for (const width of [320,1280]) {
    const page=await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'})
    page.setDefaultTimeout(12000)
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(base)
    const panel=page.locator('.live-ranking').first()
    await panel.locator('summary').first().click()
    await panel.getByRole('textbox').fill('retrieval recall')
    await panel.getByText('Run both rankers').click()
    await panel.getByRole('button',{name:/Trained model/}).click()
    await panel.locator('ol li').first().getByText(/RAG Evaluation/).waitFor()
    assert.equal(await panel.locator('meter').count(),6)
    await panel.getByRole('checkbox').check()
    assert.equal(await panel.locator('meter').first().getAttribute('value'),'0')
    await panel.getByText('Training results and limits').click()
    await panel.getByText(/490 of 531/).waitFor()
    assert.equal(await panel.evaluate(el=>el.scrollWidth>el.clientWidth+2),false)
    await panel.getByRole('textbox').fill('zzzzzxxxqqq')
    await panel.getByText('Run both rankers').click()
    await panel.getByText(/No matching terms/).waitFor()
    await panel.getByText('Reset experiment').click()
    await panel.locator('summary').first().click()
    await page.getByRole('button',{name:'Open Next Lesson'}).first().click()
    const lab=page.locator('.study-guide .pattern-lab').first()
    await lab.locator('summary').first().click()
    await lab.getByRole('button',{name:/2 · Rule/}).click()
    await lab.locator('.pattern-note').getByText(/matching prices/).waitFor()
    await lab.getByRole('button',{name:/3 · Output/}).click()
    await lab.locator('.pattern-note').getByText(/4,10/).waitFor()
    await lab.getByRole('button',{name:'[4,10]'}).click()
    await lab.getByRole('status').getByText(/retry/).waitFor()
    await lab.getByRole('button',{name:'[5,11]'}).click()
    await lab.getByRole('status').getByText(/Correct/).waitFor()
    await lab.getByText('Check both outputs in Python').click()
    assert.ok((await lab.locator('pre').last().innerText()).includes('assert solve([1,2]) == [5,11]'))
    assert.equal(await lab.evaluate(el=>el.scrollWidth>el.clientWidth+2),false)
    assert.deepEqual(errors,[])
    console.log(width,'px · trace, retry, result and code passed')
    await page.close()
  }
} finally {
  await browser?.close()
  server.kill()
}
