import assert from 'node:assert/strict'
export async function testRuntime(browser, base) {
  const page = await browser.newPage({ viewport: { width: 320, height: 840 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    for (const id of ['fraud', 'spam', 'support']) {
      await page.goto(base + '/?playground=' + id)
      await page.getByText('Train a model and measure inference').click()
      await page.getByText('Train in browser').click()
      await page.getByText(/holdout · 6\/6 correct/).waitFor()
      await page.getByText('Measure browser inference').click()
      await page.getByText(/30 timed batches/).waitFor()
      await page.getByLabel(/Route only above/).press('End')
      assert.equal(await page.getByText(/30 timed batches/).count(), 0)
      await page.getByLabel('Try a fictional example').fill('unknown')
      await page.getByText(/Result · review/).waitFor()
      const pending = page.waitForEvent('download')
      await page.getByText('Export weights').click()
      const file = await pending
      assert.equal(file.suggestedFilename(), id + '-model.json')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    }
    const input = page.getByLabel('Import support-http.json')
    await input.setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    })
    await page.getByText(/Invalid report/).waitFor()
    if (base.endsWith(':4198')) {
      await page.getByText('Benchmark service').click()
      await page.getByText(/Measured on loopback/).waitFor()
      const pending = page.waitForEvent('download')
      await page.getByText('Export HTTP report').click()
      const file = await pending
      await input.setInputFiles(await file.path())
      await page.getByText(/Imported · source unverified/).waitFor()
      await page.getByText(/90\/90 holdout/).waitFor()
    }
    assert.deepEqual(errors, [])
    console.log('Browser training, threshold, inference, export and report checks passed', base)
  } finally {
    await page.close()
  }
}
