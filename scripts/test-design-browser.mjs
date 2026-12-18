import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

const {designs} = JSON.parse(readFileSync('src/data/architectures.json','utf8'))
const base='http://127.0.0.1:4175'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'})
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
    await page.getByRole('button',{name:'Open system design lab'}).click()
    const lab=page.locator('.design-studio')
    for (const [i,d] of designs.entries()){
      await lab.locator('select').selectOption(String(i))
      await lab.locator('.design-map svg').first().waitFor()
      assert.equal(await lab.locator('.design-path button').count(),d.nodes.length+1)
      assert.ok(await lab.evaluate(e=>e.scrollWidth<=e.clientWidth+2 && document.documentElement.scrollWidth<=innerWidth+2),width+' '+d.title)
    }
    await lab.getByText('Inject fault',{exact:true}).click()
    await lab.locator('.design-path button').last().click()
    await lab.locator('.design-detail h3').getByText('Stop and inspect').waitFor()
    await lab.getByText('Replay recovery',{exact:true}).click()
    await lab.getByText('Play flow',{exact:true}).click()
    await lab.locator('.design-detail small').getByText(/Step 2 of/).waitFor()
    await lab.getByText('Pause',{exact:true}).click()
    await lab.locator('input[type=range]').first().press('End')
    await lab.getByText('Compare with a worked answer').click()
    assert.match(await lab.innerText(),/200 requests\/s/)
    const a=lab.locator('.design-assessment')
    for(const x of await a.locator('input').all()) await x.fill('0')
    for(const x of await a.locator('textarea').all()) await x.fill('Test submission')
    await a.getByText('Check calculations').click()
    assert.match(await a.innerText(),/0\/2 numerical checks/)
    const report=await a.locator('a').getAttribute('href')
    assert.equal(JSON.parse(decodeURIComponent(report.split(',')[1])).independentReview,'Pending')
    await a.getByText('New challenge').click()
    assert.equal(await a.locator('input').first().inputValue(),'')
    assert.deepEqual(errors,[])
    console.log(width, designs.length, 'Mermaid diagrams, controls and assessment passed')
    await page.close()
  }
}finally{
  await browser?.close()
  server.kill()
}
