/** Tablets of every size where a film or scene has room for one. Measured, as pictures of them cannot be drawn here. */
import { choicesAt } from '@storelit/core'
import { allFilms, type Film, FORMAT_IDS, PICTURES, scenes } from '@storelit/films'
import { DEVICE_IDS, familyOf, isHidden, shapeOf } from '@storelit/schema'
import { expect, it, vi } from 'vitest'
import { modelsFromDisk } from '../../../scripts/models/read'
import { frontOf } from './devices'
import { faultsOf } from './faults'

// Painting real ones takes seconds, and what a thing is made of changes nothing here.
vi.mock('./surfaces', async (original) => {
  const paper = { map: null, roughnessMap: null, bumpScale: 1, metalness: 0, mean: 1, tile: 1, edge: 0.03 }
  return { ...(await original<object>()), surfaceOf: () => paper }
})
vi.stubGlobal(
  'OffscreenCanvas',
  class {
    constructor(
      public width: number,
      public height: number,
    ) {}
    getContext = () => ({ createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, drawImage() {} })
  },
)
await modelsFromDisk()

const sizes = FORMAT_IDS.map((format) => ({ format, ratio: PICTURES[format].width / PICTURES[format].height }))
const ASPECT = { phone: 0.46, tablet: 0.75, desktop: 1.6, cover: 0.67, inner: 1.31 }
const faults = (film: Film) =>
  faultsOf(film, Object.fromEntries(film.devices.map((d) => [d.id, ASPECT[shapeOf(d.device)]])), sizes).problems
const TABLETS = DEVICE_IDS.filter((id) => familyOf(id) === 'tablet')

it('are as large beside each other as they really are, and the 13-inch iPad and the Samsung as before', () => {
  const short = (id: (typeof TABLETS)[number]) => frontOf(id, 0.75).w
  expect(short('ipad')).toBeCloseTo(1.7)
  expect(short('android-tablet')).toBeCloseTo(1.7)
  expect(short('ipad-11') / short('ipad')).toBeCloseTo(179.5 / 215.5)
  expect(short('ipad-mini') / short('ipad')).toBeCloseTo(132.6 / 215.5)
})

/** What each family is held against: the 13-inch iPad, and the Dell laptop that the Samsung one took over from (S6). */
const BEFORE = { tablet: 'ipad', laptop: 'laptop' } as const
it.each(Object.entries(BEFORE))(
  '%s: touch, float or hide nothing in any place that takes one, no more than the one before did there',
  (family, before) => {
    const wrong: string[] = []
    let places = 0
    for (const film of [...scenes, ...allFilms])
      for (const place of film.devices) {
        if (!choicesAt(place).some((id) => familyOf(id) === family)) continue
        places++
        const shown = (device: string) =>
          faults({ ...film, devices: film.devices.map((d) => (d === place ? { ...d, device } : d)) as Film['devices'] })
            // How far it hangs or what it hides differs with its size, but whether it does is what counts.
            .map((p) => p.replace(/\d+(\.\d+)?%?/g, '#'))
        const usual = new Set(shown(before))
        for (const id of DEVICE_IDS.filter((id) => familyOf(id) === family && !isHidden(id)))
          for (const p of shown(id)) if (!usual.has(p)) wrong.push(`${film.id}, ${place.id}, ${id}: ${p}`)
      }
    expect(places).toBeGreaterThanOrEqual(8)
    expect(wrong).toEqual([])
  },
  300_000,
)
