import assert from 'node:assert/strict'
export async function testPlayground(browser, base) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const button = (name) => page.getByRole('button', { name, exact: true })
  try {
    await page.goto(base)
    await page.getByRole('link', { name: /Build an AI system/ }).click()
    await page.locator('.pg').waitFor()
    const selectors = page.locator('.pg-top select')
    const path = page.locator('.pg-controls select')
    await selectors.first().selectOption('Classical & Real-Time')
    await selectors.last().selectOption('fraud')
    await page.locator('.pg-panel summary').click()
    await page.getByLabel('Candidate 1').selectOption('1')
    assert.equal(await page.locator('.pg-pair small').count(), 12)
    await button('Learn · Frozen snapshot').click()
    await page.getByRole('dialog').waitFor()
    await page.keyboard.press('Escape')
    for (let i = 0; i < 7; i++) await page.locator('.pg-option .pg-primary').first().click()
    await page.getByText(/Overloaded ·/).waitFor()
    await button('Run four stress tests').click()
    await page.getByLabel(/Which stage would you change/).selectOption('6')
    await page.getByText(/One change may expose/).waitFor()
    await page.getByRole('searchbox').fill('Autoscaling')
    await button('Find related trade-offs').click()
    await page
      .locator('.pg form [role=status]')
      .getByText(/Autoscaling and backpressure/)
      .waitFor()
    await button('Revisit Serving').click()
    await button('Use Autoscaling and backpressure').click()
    await button('Run four stress tests').click()
    await page.getByText(/Previous score/).waitFor()
    await path.selectOption('2')
    await button('Run four stress tests').click()
    await page.getByText('100/100 · Scale 100/100').waitFor()
    assert.equal(await page.locator('.pg header span').innerText(), '0 passed')
    await button('Start over').click()
    for (let i = 0; i < 7; i++) await page.locator('.pg-option .pg-primary').nth(2).click()
    await button('Run four stress tests').click()
    assert.equal(await page.locator('.pg header span').innerText(), '1 passed')
    const pending = page.waitForEvent('download')
    await button('Export blueprint').click()
    const download = await pending
    assert.equal(download.suggestedFilename(), 'fraud-blueprint.md')
    const chunks = []
    for await (const chunk of await download.createReadStream()) chunks.push(chunk)
    const text = Buffer.concat(chunks).toString()
    assert(
      text.includes('flowchart TD') && text.includes('Streaming feature store') && text.includes('- [ ]'),
    )
    await page.reload()
    await page.locator('.pg-route').waitFor()
    assert.equal(await page.locator('.pg header span').innerText(), '1 passed')
    for (const width of [320, 768, 1366]) {
      await page.setViewportSize({ width, height: 840 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
    await selectors.first().selectOption('RAG & Knowledge')
    await path.selectOption('1')
    await page.locator('.pg-map li button').last().click()
    await button('Use Scoped semantic cache').click()
    await page
      .getByText(/Needs upstream/)
      .first()
      .waitFor()
    assert.deepEqual(errors, [])
    console.log('Playground guidance, overload, repair, saved progress, export and compatibility passed.')
  } finally {
    await page.close()
  }
}
