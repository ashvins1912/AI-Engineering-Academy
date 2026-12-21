import assert from 'node:assert/strict'

export async function testStudyContext(browser, base) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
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
    await page.getByText('Start FDE pathway').click()
    const guide = reader.locator('.fde-guide')
    await guide.getByText('Key term · Baseline').click()
    await guide.getByText(/The measured starting point/).waitFor()
    await guide.getByText('Map a workflow').click()
    await guide.getByText('Check your answer').first().click()
    await guide.getByText(/The supervisor. Record/).waitFor()
    await guide.getByText('Show expected result').click()
    await guide.getByText(/Three hours is reported/).waitFor()
    await guide.getByText('Next step').click()
    assert.equal(await guide.locator('.fde-case details[open]').count(), 0)
    await guide.getByText('Step 2 of 4').waitFor()
    await guide.getByText('Previous step').click()
    await guide.getByText(/Next lesson/).click()
    await guide.getByText(/Lesson 2 of 36/).waitFor()
    await guide.getByText('The FDE Operating Model', { exact: true }).click()
    await guide.getByText('Step 1 of 4').waitFor()
    await reader.getByRole('link', { name: 'Decision game' }).click()
    const decision = reader.locator('#play-decision')
    await decision.getByRole('button').first().click()
    await decision.getByText('Next decision').click()
    await decision.getByText('No, the rate doubled').click()
    await decision.getByText(/40 edits per 100 orders/).waitFor()
    await page.getByLabel('Search study notes').fill('teach-back')
    await page
      .locator('.ctx aside button')
      .filter({ hasText: /Capstone/i })
      .first()
      .click()
    await guide.getByText(/Lesson 36 of 36/).waitFor()
    assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
    await guide.getByText(/Finish with/).click()
    await reader.getByRole('heading', { name: 'FDE readiness review' }).waitFor()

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
    await page.goto(base + '/?study=hub%3Aml-knn&play=decision')
    await page.locator('#play-decision:focus').waitFor()
    await reader.locator('#play-decision').getByRole('button', { name: 'B', exact: true }).click()
    await reader.getByText('Correct', { exact: true }).waitFor()
    await reader.getByText('Back to topic').click()
    await reader.getByText(/Open lesson/).click()
    await page.getByText('Return to original topic', { exact: true }).click()
    await reader.getByRole('heading', { name: /K-Nearest Neighbors/ }).waitFor()
    await page.goto(base + '/?study=hub%3Ach-01-intro&play=interview')
    await reader.getByText('Compare answer', { exact: true }).click()
    await reader.getByText('Next interview card', { exact: true }).click()
    await reader.getByText(/Interview recall · 2 of 10/).waitFor()
    await page.goto(base + '/?study=fs%3A01-02')
    await reader.getByText(/Open lesson/).click()
    await page.getByRole('link', { name: 'Play sequence game' }).click()
    await page.locator('#play-sequence:focus').waitFor()
    assert.equal(new URL(page.url()).searchParams.get('study'), 'fs:01-02')
    await page.goto(base)
    await page.getByRole('button', { name: 'Open ML Roadmap 2026 Studio' }).click()
    const game = page.locator('.ml26-topic-detail .studio-game')
    await game.getByText('Play topic game').click()
    await game.getByText(/Which production pitfall/).waitFor()
    await game.locator('.ctx-round button').first().click()
    await game.getByText(/Last round/).waitFor()
    await page.locator('.ml26-topic-btn').nth(1).click()
    assert.equal(await game.locator('.ctx-round').count(), 0)
    await page.goto(base)
    await page.getByRole('button', { name: 'Open system design lab' }).click()
    await page.locator('.design-studio .studio-game').getByText('Play topic game').click()
    await page.getByText(/Which recovery matches this incident/).waitFor()
    assert.deepEqual(errors, [])
    console.log('Study context routes, practice, ranked retrieval and canonical labs passed.')
  } finally {
    await page.close()
  }
}
