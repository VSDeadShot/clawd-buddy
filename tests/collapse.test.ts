import { describe, expect, test } from 'claude-code/testing'

import { OPEN_EYES, band, engine } from './band.ts'

// The person can collapse the band (ctrl+x ctrl+a, or [-]). A tree drawn then
// is never on screen, so Clawd leaves the band to the engine until it opens.
describe('a collapsed band', () => {
  test('is left to the engine', async ($, on) => {
    engine(on)
    const ui = await $.ui.mount({ ...band({ isCollapsed: true }), surface: 'terminal' })
    expect(await ui.find({ type: 'Text', text: OPEN_EYES }), 'Clawd draws nothing into a collapsed band').toBeUndefined()
    await ui.unmount()
  })

  test('shows Clawd again once it opens', async ($, on) => {
    engine(on)
    const ui = await $.ui.mount({ ...band({ isCollapsed: false }), surface: 'terminal' })
    expect(await ui.find({ type: 'Text', text: OPEN_EYES }), 'an open band holds the perch').toBeDefined()
    await ui.unmount()
  })
})
