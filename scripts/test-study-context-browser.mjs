import assert from 'node:assert/strict'

export async function testStudyContext(browser, base) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.goto(base)
    await page.getByRole('button', { name: 'Study notes & practice games' }).click()
    const reader = page.locator('.ctx article')
    await reader.getByText(/Validate and handle/).click()
    await reader.getByText(/Last round passed/).waitFor()
    await page.getByLabel('Search study notes').fill('tenant ACL')
    await page.getByText('Find related', { exact: true }).click()
    await page.getByText(/Related suggestions/).waitFor()
    await page.locator('.ctx aside button').filter({ hasText: 'Permission-Aware' }).first().click()
    await reader
      .getByRole('button', { name: /FDE Crisis/ })
      .first()
      .click()
    await reader.getByRole('checkbox').first().check()
    await reader.getByText('Run simulation').click()
    await reader.getByText(/Revise your controls/).waitFor()
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
    for (const [id, expected] of [
      ['hub:python-data-model', 'stage-1:python-core'],
      ['agentic:12', 'agentic:12'],
      ['fs:01-02', 'fs:01-02'],
    ]) {
      await page.goto(base + '/?study=' + encodeURIComponent(id))
      await reader.getByText(/Open lesson/).click()
      await page
        .locator('a[href="?study=' + encodeURIComponent(expected) + '"]')
        .first()
        .waitFor()
    }
    for (const [readerId, slug] of [
      ['mcp-advanced', 'mcp observability'],
      ['mcp-transport', 'mcp transports'],
    ]) {
      await page.goto(base + '/?study=stage-7:' + readerId)
      await reader.getByText('Full topic · ' + slug, { exact: true }).click()
      await page
        .locator('#canonical-topic-title')
        .filter({ hasText: new RegExp(slug, 'i') })
        .waitFor()
      await page.getByText('Back to study notes', { exact: true }).click()
      await reader.locator('h2').waitFor()
    }
    assert.deepEqual(errors, [])
    console.log('Study context routes, practice, ranked retrieval and canonical labs passed.')
  } finally {
    await page.close()
  }
}
