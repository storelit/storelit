import { kitById } from '@storelit/kits'
import { type Asset, filesOf, type Product, parseProduct, SCHEMA_VERSION } from '@storelit/schema'
import { templatesFor } from '@storelit/templates'
import { describe, expect, it } from 'vitest'
import {
  applyChange,
  applyChangeIn,
  capturedIn,
  emptyDocument,
  folderFor,
  mergedProduct,
  plan,
  versionInWords,
  versionOf,
  versionsAsked,
  withLanguage,
  withLanguageCapture,
} from './index'

const shot = (id: string, n: number, more: Partial<Asset> = {}): Asset => ({
  id,
  kind: 'screenshot',
  orientation: 'landscape',
  hash: String(n).padStart(64, '0'),
  file: `${String(n).padStart(64, '0')}.png`,
  name: `${id}.png`,
  mime: 'image/png',
  width: 2560,
  height: 1600,
  ...more,
})
const project = (assets: Asset[], more: object = {}): Product =>
  parseProduct({
    id: 'p',
    schemaVersion: SCHEMA_VERSION,
    revision: 0,
    name: 'N',
    tagline: 'Know your soil',
    types: ['chrome-extension'],
    brand: { primary: '#112233', accent: '#445566' },
    assets,
    documents: {},
    cinematics: {},
    ...more,
  })
const base = project([
  shot('one', 1, { headline: 'First', subline: 'and more' }),
  shot('two', 2, { headline: 'Second' }),
])
const chrome = kitById('chrome-web-store')!
const template = templatesFor(chrome.id).find((t) => t.id === 'horizon')!
const planOf = (p: Product) => plan(p, chrome, template, p.documents[chrome.id] ?? emptyDocument(template.id))
const texts = (p: Product) =>
  Object.assign({}, ...planOf(p).artifacts[0]!.scenes.map((s) => s.job.texts)) as Record<string, string>
const screens = (p: Product) =>
  planOf(p)
    .artifacts[0]!.scenes.flatMap((s) => Object.values(s.job.screens))
    .filter(Boolean)

const german = applyChangeIn(
  withLanguage(base, 'de-DE', true),
  { language: 'de-DE' },
  {
    tagline: 'Kenne deinen Boden',
    captures: { 'one.png': { headline: 'Erstens', subline: 'und mehr' }, 'two.png': { headline: 'Zweitens' } },
  },
)

describe('languages', () => {
  it('are left out of a project that has none, so older versions of the app read it', () => {
    expect(base).not.toHaveProperty('languages')
    expect(base).not.toHaveProperty('variants')
    const added = withLanguage(base, 'fr', true)
    expect(Object.keys(added.languages!)).toEqual(['fr'])
    expect(applyChange(added, { languages: { fr: null } })).not.toHaveProperty('languages')
  })
  it('refuse a tag the stores would not take', () => {
    expect(() => withLanguage(base, 'german', true)).toThrow(/de-DE/)
    expect(() => withLanguage(base, 'de_DE', true)).toThrow()
    for (const tag of ['de', 'de-DE', 'pt-BR', 'es-419', 'zh-Hans', 'zh-Hant-TW'])
      expect(() => withLanguage(base, tag, true)).not.toThrow()
  })
  it('keep the words of each capture, and show them in the pictures of that language only', () => {
    expect(german.languages!['de-DE']).toMatchObject({
      tagline: 'Kenne deinen Boden',
      words: { one: { headline: 'Erstens', subline: 'und mehr' }, two: { headline: 'Zweitens' } },
    })
    expect(german.assets[0]).toMatchObject({ headline: 'First', subline: 'and more' })
    const seen = versionOf(german, { language: 'de-DE' })
    expect(seen.missing).toEqual([])
    expect(seen.product.tagline).toBe('Kenne deinen Boden')
    expect(Object.values(texts(seen.product))).toEqual(expect.arrayContaining(['Erstens', 'und mehr', 'Zweitens']))
    expect(Object.values(texts(seen.product))).not.toContain('First')
    expect(Object.values(texts(german))).toEqual(expect.arrayContaining(['First', 'Second']))
  })
  it('name every word that is missing, so a picture never shows those of another language', () => {
    const fr = withLanguage(german, 'fr', true)
    const half = applyChangeIn(fr, { language: 'fr' }, { captures: { 'one.png': { headline: 'Premier' } } })
    expect(versionOf(half, { language: 'fr' }).missing).toEqual([
      'the tagline in fr',
      'the subline of one.png in fr',
      'the headline of two.png in fr',
    ])
    // Nothing there, on purpose, is no missing word.
    const none = applyChangeIn(
      half,
      { language: 'fr' },
      { tagline: 'Connais ton sol', captures: { 'one.png': { subline: '' } } },
    )
    expect(versionOf(none, { language: 'fr' }).missing).toEqual(['the headline of two.png in fr'])
    expect(versionOf(none, { language: 'fr' }).product.assets[0]).not.toHaveProperty('subline')
  })
  it('change only words', () => {
    expect(() => applyChangeIn(german, { language: 'de-DE' }, { brand: { primary: '#000000' } })).toThrow(
      /without --language/,
    )
    expect(() => applyChangeIn(german, { language: 'de-DE' }, { kits: { 'chrome-web-store': {} } })).toThrow()
    expect(() => applyChangeIn(german, { language: 'de-DE' }, { captures: { 'one.png': { fit: 'fill' } } })).toThrow(
      /only the words/,
    )
  })
  it("leave out the kit's own words, which are in the project's language, and say so", () => {
    const own = applyChange(german, {
      kits: { 'chrome-web-store': { template: 'horizon', words: { 'head.1': 'Mine' } } },
    })
    expect(Object.values(texts(own))).toContain('Mine')
    const seen = versionOf(own, { language: 'de-DE' })
    expect(Object.values(texts(seen.product))).not.toContain('Mine')
    expect(Object.values(texts(seen.product))).toContain('Erstens')
    expect(seen.notes.join()).toMatch(/words of its own/)
  })
  it('show a capture in that language in the place of the one it translates', () => {
    const de = shot('x', 9, { name: 'one.png' })
    const main = capturedIn(german, 'one.png')
    const withShot = withLanguageCapture(german, 'de-DE', main, de)
    expect(screens(withShot)).toContain(main.hash)
    const seen = versionOf(withShot, { language: 'de-DE' }).product
    expect(screens(seen)).toContain(de.hash)
    expect(screens(seen)).not.toContain(main.hash)
    // The same capture, so slots, device and words stay with it.
    expect(seen.assets[0]).toMatchObject({ id: 'one', name: 'one.png', hash: de.hash, headline: 'Erstens' })
    expect(filesOf(withShot)).toContain(de.file)
    expect(() => capturedIn(german, 'three.png')).toThrow(/no screenshot called three.png/)
    expect(() => withLanguageCapture(german, 'de-DE', main, { ...de, orientation: 'portrait' })).toThrow(/same screen/)
  })
  it('go with the capture they belong to when it leaves', () => {
    const de = withLanguageCapture(german, 'de-DE', capturedIn(german, 'one.png'), shot('x', 9))
    const left = applyChange(de, { remove: ['one.png'] })
    expect(left.languages!['de-DE']!.captures).toEqual({})
    expect(left.languages!['de-DE']!.words).not.toHaveProperty('one')
  })
})

describe('variants', () => {
  const made = applyChange(german, { variants: { bold: { about: 'Benefit first' }, calm: {} } })
  const bold = applyChangeIn(
    made,
    { variant: 'bold' },
    {
      kits: { 'chrome-web-store': { template: 'horizon', theme: { ground: '#101010' } } },
      captures: { 'one.png': { headline: 'Grow more' } },
    },
  )
  it('hold only what differs from the project', () => {
    expect(bold.variants!.bold).toEqual({
      about: 'Benefit first',
      documents: { 'chrome-web-store': expect.objectContaining({ templateId: 'horizon' }) },
      words: { one: { headline: 'Grow more' } },
      languages: {},
    })
    expect(bold.documents).toEqual(german.documents)
    expect(bold.assets).toEqual(german.assets)
    expect(bold.variants!.calm).toEqual({ about: '', documents: {}, words: {}, languages: {} })
  })
  it('are seen as the project with their changes', () => {
    const seen = versionOf(bold, { variant: 'bold' }).product
    expect(seen.documents['chrome-web-store']!.theme.horizon).toEqual({ ground: '#101010' })
    expect(seen.assets[0]).toMatchObject({ headline: 'Grow more', subline: 'and more' })
    expect(Object.values(texts(seen))).toContain('Grow more')
    expect(versionOf(bold, { variant: 'calm' }).product).toEqual(bold)
  })
  it("forget words that are the project's again", () => {
    const back = applyChangeIn(bold, { variant: 'bold' }, { captures: { 'one.png': { headline: 'First' } } })
    expect(back.variants!.bold!.words).toEqual({})
  })
  it('need their own words in a language where they changed some', () => {
    const seen = versionOf(bold, { variant: 'bold', language: 'de-DE' })
    expect(seen.missing).toEqual(['the headline of one.png in de-DE, as variant bold has its own'])
    const done = applyChangeIn(
      bold,
      { variant: 'bold', language: 'de-DE' },
      { captures: { 'one.png': { headline: 'Mehr ernten' } } },
    )
    expect(done.variants!.bold!.languages).toEqual({ 'de-DE': { one: { headline: 'Mehr ernten' } } })
    const de = versionOf(done, { variant: 'bold', language: 'de-DE' })
    expect(de.missing).toEqual([])
    expect(de.product.assets[0]).toMatchObject({ headline: 'Mehr ernten', subline: 'und mehr' })
    expect(de.product.documents['chrome-web-store']!.theme.horizon).toEqual({ ground: '#101010' })
  })
  it('change only store and launch kits and words', () => {
    expect(() => applyChangeIn(made, { variant: 'bold' }, { brand: { primary: '#000000' } })).toThrow(
      /without --variant/,
    )
    expect(() => applyChangeIn(made, { variant: 'bold' }, { kits: { mockups: {} } })).toThrow(/store and launch kits/)
    expect(() => applyChangeIn(made, { variant: 'nope' }, { captures: {} })).toThrow(/no variant "nope"/)
    expect(() => applyChange(made, { variants: { 'Bold Claims': {} } })).toThrow(/small letters/)
  })
  it('join changes made in two places at once', () => {
    const other = applyChange(made, { variants: { calm: { about: 'Quiet' } } })
    const { value, clash } = mergedProduct(made, bold, other)
    expect(clash).toBe(false)
    expect(value.variants!.bold!.words).toEqual({ one: { headline: 'Grow more' } })
    expect(value.variants!.calm!.about).toBe('Quiet')
  })
})

describe('versions asked for', () => {
  const p = applyChange(withLanguage(german, 'fr', true), { variants: { bold: {}, calm: {} } })
  it('are every language by every variant', () => {
    expect(versionsAsked(p, undefined, undefined)).toEqual([{}])
    expect(versionsAsked(p, ['all'], undefined)).toEqual([{}, { language: 'de-DE' }, { language: 'fr' }])
    expect(versionsAsked(p, ['main,fr'], ['bold'])).toEqual([{ variant: 'bold' }, { language: 'fr', variant: 'bold' }])
    expect(versionsAsked(p, undefined, ['all'])).toEqual([{ variant: 'bold' }, { variant: 'calm' }])
    expect(versionsAsked(p, ['fr'], ['main', 'calm'])).toEqual([
      { language: 'fr' },
      { language: 'fr', variant: 'calm' },
    ])
    expect(() => versionsAsked(p, ['it'], undefined)).toThrow(/no language "it"/)
    expect(() => versionsAsked(base, undefined, ['all'])).toThrow(/no variants/)
  })
  it("each have a folder of their own below the kit's", () => {
    expect(folderFor('play-store', {}, p)).toBe('play-store')
    expect(folderFor('play-store', { language: 'de-DE' }, p)).toBe('play-store/de-DE')
    expect(folderFor('play-store', { variant: 'bold' }, p)).toBe('play-store/variants/bold')
    expect(folderFor('play-store', { variant: 'bold', language: 'fr' }, p)).toBe('play-store/variants/bold/fr')
    // The project's own language, named, is the kit's own folder.
    const named = applyChange(p, { language: 'en-US' })
    expect(folderFor('play-store', { language: 'en-US' }, named)).toBe('play-store')
    expect(versionInWords(named, { language: 'en-US', variant: 'bold' })).toBe('variant bold')
    expect(() => withLanguage(named, 'en-US', true)).toThrow(/own language/)
  })
})

describe('letters of other scripts', () => {
  it('are named where no bundled font writes them', () => {
    const ja = applyChangeIn(
      withLanguage(base, 'ja', true),
      { language: 'ja' },
      {
        tagline: '土を知る',
        captures: { 'one.png': { headline: '初め', subline: '' }, 'two.png': { headline: '次' } },
      },
    )
    const seen = planOf(versionOf(ja, { language: 'ja' }).product)
    expect(seen.issues.find((i) => i.rule === 'script')?.message).toMatch(/初 め 次/)
    const ru = applyChangeIn(
      withLanguage(base, 'ru', true),
      { language: 'ru' },
      {
        tagline: 'Знай свою почву',
        captures: { 'one.png': { headline: 'Первое', subline: '' }, 'two.png': { headline: 'Ἀρχή Việt' } },
      },
    )
    expect(planOf(versionOf(ru, { language: 'ru' }).product).issues.some((i) => i.rule === 'script')).toBe(false)
  })
})
