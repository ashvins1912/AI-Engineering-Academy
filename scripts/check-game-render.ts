import { CompanyLab } from '../src/context/company/CompanyLab'
import { Probe } from '../src/context/Probe'
import { GuidedPuzzle } from '../src/context/GuidedPuzzle'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { notes } from '../src/context/catalog'
import { rounds } from '../src/context/gameLinks'
import { Incident } from '../src/context/Games'
import { Sequence, Recall, InterviewCards } from '../src/context/Rounds'
import assert from 'node:assert/strict'

let count = 0
for (const note of notes) {
  for (const mode of rounds(note)) {
    const props = {
      note,
      save: () => {
        throw Error('Rendering must not update learner history')
      },
    }
    const view =
      mode === 'company'
        ? createElement(CompanyLab, props)
        : mode === 'probe'
          ? createElement(Probe, props)
          : mode === 'puzzle'
            ? createElement(GuidedPuzzle, props)
            : mode === 'decision'
              ? createElement(Recall, props)
              : mode === 'sequence'
                ? createElement(Sequence, props)
                : mode === 'interview'
                  ? createElement(InterviewCards, props)
                  : createElement(Incident, props)
    const html = renderToStaticMarkup(view)
    const controls = html.match(mode === 'incident' ? /<input /g : /<button/g) ?? []
    const expected =
      mode === 'sequence' ? note.steps.length + 2 : mode === 'decision' ? note.checks[0].options.length : 2
    assert.ok(controls.length >= expected, note.id + ' ' + mode)
    count++
  }
}
console.log('Rendered ' + count + ' topic game routes across ' + notes.length + ' entries.')
