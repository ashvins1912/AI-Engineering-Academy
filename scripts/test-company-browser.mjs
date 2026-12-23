import { tsImport } from 'tsx/esm/api'
import assert from 'node:assert/strict'
export async function testCompany(browser, base) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.goto(base)
    await page.getByRole('link', { name: /Build a company coding agent/ }).click()
    const root = page.locator('#play-company')
    const button = (name) => root.getByRole('button', { name, exact: true })
    await root.getByRole('heading', { name: 'Prepare a clean project' }).waitFor()
    await root.getByText(/Implementation · Shell/).click()
    await root.getByText(/uvx --from/).waitFor()
    const { lessons: course } = await tsImport('../src/context/company/course.ts', import.meta.url)
    for (const [i, l] of course.entries()) {
      if (i === 0) await button(l[6]).click()
      else await button(l[5]).click()
      if (i === 1) {
        for (const step of [...l[8]].reverse()) await button(step).click()
        await button('Check my logic').click()
        await root.getByText(/Recheck position 1/).waitFor()
        for (let j = 0; j < 3; j++) await button('Undo').click()
      }
      for (const step of l[8]) await button(step).click()
      await button('Check my logic').click()
      if (i === 0) {
        await root.getByText('Reconsider your decision.').waitFor()
        await button(l[5]).click()
        await button('Check my logic').click()
      }
      await root.getByText('Passed', { exact: true }).waitFor()
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)
      if (i === 0) await page.reload()
      else await button('Next unfinished stage').click()
    }
    for (const [i, k] of ['Completed', 'Stopped', 'Completed'].entries()) {
      await button(k).click()
      await button('Replay trace').click()
      await root.getByText('Prediction matched · ' + k).waitFor()
      if (i !== 2) await button('Next unfinished stage').click()
    }
    await root.getByText(/16\/16 complete/).waitFor()
    await button('Completed').click()
    await button('Replay trace').click()
    const history = await page.evaluate(
      () => JSON.parse(localStorage.getItem('academy.study-practice.v1'))['agentic:30'],
    )
    assert(history.attempts === 1 && history.passed && history.lastCompany)
    await button('Free replay').click()
    await root.getByLabel('Reviewer decision').selectOption('approve')
    await root.getByLabel('Condition').selectOption('changed')
    await button('Stopped').click()
    await button('Replay trace').click()
    await root.getByText(/0 writes/).waitFor()
    const download = page.waitForEvent('download')
    await button('Export worked solutions').click()
    assert.equal((await download).suggestedFilename(), 'company-agent-practice.md')
    assert.deepEqual(errors, [])
    console.log('Company practice passed', course.length, 'lessons')
  } finally {
    await page.close()
  }
}
