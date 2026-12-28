import bigShouldersExt from '@fontsource-variable/big-shoulders/files/big-shoulders-latin-ext-wght-normal.woff2?url'
import bigShoulders from '@fontsource-variable/big-shoulders/files/big-shoulders-latin-wght-normal.woff2?url'
import bricolageGrotesqueExt from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-ext-wght-normal.woff2?url'
import bricolageGrotesque from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url'
import frauncesExt from '@fontsource-variable/fraunces/files/fraunces-latin-ext-wght-normal.woff2?url'
import fraunces from '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url'
import interCyrillicExt from '@fontsource-variable/inter/files/inter-cyrillic-ext-wght-normal.woff2?url'
import interCyrillic from '@fontsource-variable/inter/files/inter-cyrillic-wght-normal.woff2?url'
import interGreekExt from '@fontsource-variable/inter/files/inter-greek-ext-wght-normal.woff2?url'
import interGreek from '@fontsource-variable/inter/files/inter-greek-wght-normal.woff2?url'
import interExt from '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url'
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import interVietnamese from '@fontsource-variable/inter/files/inter-vietnamese-wght-normal.woff2?url'
import jetbrainsMonoCyrillicExt from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-ext-wght-normal.woff2?url'
import jetbrainsMonoCyrillic from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-cyrillic-wght-normal.woff2?url'
import jetbrainsMonoGreek from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-greek-wght-normal.woff2?url'
import jetbrainsMonoExt from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-ext-wght-normal.woff2?url'
import jetbrainsMono from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url'
import jetbrainsMonoVietnamese from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-vietnamese-wght-normal.woff2?url'
import newsreaderExt from '@fontsource-variable/newsreader/files/newsreader-latin-ext-wght-normal.woff2?url'
import newsreader from '@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2?url'
import nunitoCyrillicExt from '@fontsource-variable/nunito/files/nunito-cyrillic-ext-wght-normal.woff2?url'
import nunitoCyrillic from '@fontsource-variable/nunito/files/nunito-cyrillic-wght-normal.woff2?url'
import nunitoExt from '@fontsource-variable/nunito/files/nunito-latin-ext-wght-normal.woff2?url'
import nunito from '@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2?url'
import nunitoVietnamese from '@fontsource-variable/nunito/files/nunito-vietnamese-wght-normal.woff2?url'
import spaceGroteskExt from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-ext-wght-normal.woff2?url'
import spaceGrotesk from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url'
import unboundedCyrillicExt from '@fontsource-variable/unbounded/files/unbounded-cyrillic-ext-wght-normal.woff2?url'
import unboundedCyrillic from '@fontsource-variable/unbounded/files/unbounded-cyrillic-wght-normal.woff2?url'
import unboundedExt from '@fontsource-variable/unbounded/files/unbounded-latin-ext-wght-normal.woff2?url'
import unbounded from '@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url'
import unboundedVietnamese from '@fontsource-variable/unbounded/files/unbounded-vietnamese-wght-normal.woff2?url'
import { fontFamily } from '@storelit/render'
import { FONTS, type FontId } from '@storelit/templates/fonts'

/** Where the files of the other scripts begin and end, as the font packages give them. */
const RANGES = {
  extended: 'U+0100-02BA, U+1E00-1EFF, U+2020, U+20A0-20C0, U+2C60-2C7F, U+A720-A7FF',
  cyrillic: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
  'cyrillic-ext': 'U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
  greek: 'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF',
  'greek-ext': 'U+1F00-1FFF',
  vietnamese:
    'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
} as const
type Script = keyof typeof RANGES
/**
 * Latin, then extended Latin, then the other scripts a font has: Russian and other Cyrillic languages, Greek and
 * Vietnamese. Words in a language that a font does not write are drawn in Inter, which writes all of them, and never in a
 * font of the computer, which would differ from one to the next.
 */
const FILES: Record<FontId, [string, string, ...[Script, string][]]> = {
  inter: [
    inter,
    interExt,
    ['cyrillic', interCyrillic],
    ['cyrillic-ext', interCyrillicExt],
    ['greek', interGreek],
    ['greek-ext', interGreekExt],
    ['vietnamese', interVietnamese],
  ],
  fraunces: [fraunces, frauncesExt],
  newsreader: [newsreader, newsreaderExt],
  'big-shoulders': [bigShoulders, bigShouldersExt],
  'bricolage-grotesque': [bricolageGrotesque, bricolageGrotesqueExt],
  'space-grotesk': [spaceGrotesk, spaceGroteskExt],
  unbounded: [
    unbounded,
    unboundedExt,
    ['cyrillic', unboundedCyrillic],
    ['cyrillic-ext', unboundedCyrillicExt],
    ['vietnamese', unboundedVietnamese],
  ],
  nunito: [
    nunito,
    nunitoExt,
    ['cyrillic', nunitoCyrillic],
    ['cyrillic-ext', nunitoCyrillicExt],
    ['vietnamese', nunitoVietnamese],
  ],
  'jetbrains-mono': [
    jetbrainsMono,
    jetbrainsMonoExt,
    ['cyrillic', jetbrainsMonoCyrillic],
    ['cyrillic-ext', jetbrainsMonoCyrillicExt],
    ['greek', jetbrainsMonoGreek],
    ['vietnamese', jetbrainsMonoVietnamese],
  ],
}
/** Each file of a font, with the characters it is for. The first has no range: it is the font. */
const filesOf = (id: FontId): [string, string | undefined][] => {
  const [latin, extended, ...more] = FILES[id]
  return [
    [latin, undefined],
    [extended, RANGES.extended],
    ...more.map(([script, url]) => [url, RANGES[script]] as [string, string]),
  ]
}

const loading = new Map<FontId, Promise<unknown>>()
function load(id: FontId) {
  const set = (globalThis as unknown as { fonts?: FontFaceSet }).fonts ?? document.fonts
  const found =
    loading.get(id) ??
    Promise.all(
      filesOf(id).map(async ([url, range]) => {
        const face = new FontFace(fontFamily(id), `url(${url})`, {
          weight: FONTS[id].weights.join(' '),
          ...(range ? { unicodeRange: range } : {}),
        })
        await face.load()
        set.add(face)
      }),
    )
  loading.set(id, found)
  // Asked for again next time, rather than missing until the page is loaded anew.
  found.catch(() => loading.delete(id))
  return found
}

/** Fonts must be loaded in the drawing thread before the first draw, or text falls back silently. Inter covers the rest. */
export const fontReady = (id: FontId) => Promise.all([load('inter'), load(id)])
