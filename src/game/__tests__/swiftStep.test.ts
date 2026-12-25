import { expect, it } from 'vitest'
import { decide } from '../ai/ai'
import { presetList } from '../army/armyList'
import { seededRoller } from '../dice/dice'
import { apply, startGame, validate } from '../engine'
import { scenarioById } from '../scenarios/scenarios'

// Found by the balance runs of 2026-12-24: the AI moved a Fire Prism 14.006″ with M14 and did not use Swift as the Wind,
// because it asked for the bonus only above M + 0.01″ while the engine allows M + EPS. The move was refused, and the AI
// had no other one. The Aeldari list is written out, so a later change of the preset does not empty this test.
const unit = (datasheetId: string, size: number) => ({ datasheetId, size })
const AELDARI = {
  limit: 1000 as const,
  units: [unit('farseer', 1), unit('guardianDefenders', 11), unit('wraithguard', 5), unit('wraithguard', 5), unit('firePrism', 1), unit('firePrism', 1), unit('firePrism', 1), unit('aeldariRangers', 5)],
}

it('the AI uses Swift as the Wind for a step just over Move (Necrons against Aeldari, seed 4)', { timeout: 180_000 }, () => {
  let s = startGame(scenarioById('combat-patrol').build(['necrons', 'aeldari'], { necrons: presetList('necrons', 1000), aeldari: AELDARI }), seededRoller(4))
  for (let n = 0; n < 72 && !s.winner; n++) {
    const d = decide(s, 'standard')!
    expect(validate(s, d.cmd), `command ${n}: ${JSON.stringify(d.cmd).slice(0, 200)}`).toEqual({ ok: true })
    s = apply(s, d.cmd, seededRoller(s.rng))
  }
})
