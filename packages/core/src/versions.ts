/**
 * Languages and variants. Each is a version of the project that holds only what differs from it: other words, captures
 * of the product in another language, other kit settings. A version is seen as a whole project, so planning, checking and
 * drawing take it as they take any project, and what is changed in it is kept as a difference again.
 */
import {
  type Asset,
  type Language,
  LanguageTag,
  type Product,
  type Variant,
  VariantName,
  type Words,
} from '@storelit/schema'
import { same } from './merge'
import { stop } from './refuse'
import { captionField } from './words'

/** Which version of a project: a language, a variant, or both. Neither is the project as it is. */
export interface Version {
  language?: string
  variant?: string
}
/** What the export folders call the project's own language when it was not named. */
export const MAIN = 'main'
/** Where the variants of a kit are kept below its folder of exports. */
export const VARIANTS = 'variants'

/** A version, and what it lacks to be exported. */
export interface SeenVersion {
  product: Product
  /** Words that are not there in this language, so its pictures would show the wrong ones or none. */
  missing: string[]
  /** What is worth knowing, and is no fault. */
  notes: string[]
}

export const languagesOf = (product: Product): string[] => Object.keys(product.languages ?? {}).sort()
export const variantsOf = (product: Product): string[] => Object.keys(product.variants ?? {}).sort()
/** Whether a language is the project's own, in which its words and captures are. */
export const isOwnLanguage = (product: Product, language: string | undefined) =>
  language === undefined || language === MAIN || language === product.language

const readLanguage = (tag: string) => {
  const read = LanguageTag.safeParse(tag)
  return read.success ? read.data : stop(`"${tag}": ${read.error.issues[0]?.message}`)
}
const languageNamed = (product: Product, tag: string): Language =>
  product.languages?.[tag] ??
  stop(
    `This project has no language "${tag}". ${
      languagesOf(product).length ? `It has: ${languagesOf(product).join(', ')}.` : 'It has none yet.'
    } Words in it are given with --language ${tag}, captures with "add --language ${tag}".`,
  )
const variantNamed = (product: Product, name: string): Variant =>
  product.variants?.[name] ??
  stop(
    `This project has no variant "${name}". ${
      variantsOf(product).length ? `It has: ${variantsOf(product).join(', ')}.` : 'It has none yet.'
    } Make one with {"variants": {"${name}": {"about": "what it tries"}}}.`,
  )

const FIELDS = ['headline', 'subline'] as const
/**
 * The capture with these words. A field that `words` does not hold keeps the capture's own where `keep` says so, and
 * is left out where not. An empty one says nothing there, on purpose.
 */
function withWords(asset: Asset, words: Words | undefined, keep: boolean): Asset {
  const { headline: _, subline: __, ...rest } = asset
  const out: Asset = rest
  for (const f of FIELDS) {
    const said = words?.[f] ?? (keep ? asset[f] : undefined)
    if (said) out[f] = said
  }
  return out
}
/** The file of `other` in the place of `asset`: the same capture, which pictures already name, showing other pixels. */
const showing = (asset: Asset, other: Asset): Asset => ({
  ...asset,
  hash: other.hash,
  file: other.file,
  mime: other.mime,
  width: other.width,
  height: other.height,
  orientation: other.orientation,
})

/** The project as one version of it is: what every command then plans, checks and draws. */
export function versionOf(product: Product, { language, variant }: Version): SeenVersion {
  const missing: string[] = []
  const notes: string[] = []
  let seen: Product = product
  const changed = variant ? variantNamed(product, variant) : undefined
  if (changed)
    seen = {
      ...seen,
      documents: { ...seen.documents, ...changed.documents },
      assets: seen.assets.map((a) => withWords(a, changed.words[a.id], true)),
    }
  if (isOwnLanguage(product, language)) return { product: seen, missing, notes }
  const tag = readLanguage(language!)
  const other = languageNamed(product, tag)
  if (product.tagline && other.tagline === undefined) missing.push(`the tagline in ${tag}`)
  const own = changed?.languages[tag] ?? {}
  const shown = new Set(product.assets.filter((a) => a.kind === 'screenshot').map((a) => a.id))
  seen = {
    ...seen,
    tagline: other.tagline ?? '',
    assets: seen.assets.map((a) => {
      if (!shown.has(a.id)) return a
      const main = product.assets.find((m) => m.id === a.id)!
      // Words that the variant changed need its own in this language: the project's would test something else.
      const words: Words = {}
      for (const f of FIELDS) {
        const said = own[a.id]?.[f] ?? (changed?.words[a.id]?.[f] !== undefined ? undefined : other.words[a.id]?.[f])
        if (said !== undefined) words[f] = said
        else if (main[f] || a[f])
          missing.push(
            `the ${f} of ${a.name} in ${tag}${changed?.words[a.id]?.[f] !== undefined ? `, as variant ${variant} has its own` : ''}`,
          )
      }
      const capture = other.captures[a.id]
      return withWords(capture ? showing(a, capture) : a, words, false)
    }),
    // A kit's own words are in the project's language. Its pictures show the words of the captures in this one.
    documents: Object.fromEntries(
      Object.entries(seen.documents).map(([kit, doc]) => {
        const left = Object.entries(doc.texts).filter(([key, words]) => !(captionField(key) && words))
        if (left.length < Object.keys(doc.texts).length)
          notes.push(
            `${kit} has words of its own, which are in the project's language. In ${tag} it shows those of the captures.`,
          )
        return [kit, { ...doc, texts: Object.fromEntries(left) }]
      }),
    ),
  }
  const untranslated = product.assets.filter((a) => a.kind === 'screenshot' && !other.captures[a.id])
  if (untranslated.length && Object.keys(other.captures).length)
    notes.push(
      `In ${tag} ${untranslated.map((a) => a.name).join(', ')} still show the screens in the project's language.`,
    )
  else if (untranslated.length)
    notes.push(`No captures in ${tag} yet: its pictures show the screens in the project's language.`)
  return { product: seen, missing, notes }
}

/** What a change to a version may hold. Anything else belongs to the whole project. */
export function refuseForVersion(change: unknown, { language, variant }: Version, product: Product) {
  if (typeof change !== 'object' || change === null) return
  const other = !isOwnLanguage(product, language)
  const allowed = other ? ['captures', 'tagline'] : ['captures', 'kits']
  for (const key of Object.keys(change))
    if (!allowed.includes(key))
      stop(
        other
          ? `In another language only the words change: "captures" with their headline and subline, and "tagline". "${key}" belongs to the project, so set it without --language.`
          : `A variant changes "kits" and the words in "captures". "${key}" belongs to the project, so set it without --variant.`,
      )
  if (other && variant && 'tagline' in change)
    stop('A variant has the tagline of its language. Set it with --language alone.')
  const captures = (change as { captures?: unknown }).captures
  if (typeof captures === 'object' && captures)
    for (const [file, said] of Object.entries(captures))
      for (const key of Object.keys((said as object) ?? {}))
        if (key !== 'headline' && key !== 'subline')
          stop(
            `captures.${file}.${key}: a version changes only the words of a capture. Set "${key}" without --language or --variant.`,
          )
}

/** What a change to a version says outright: words by the id of their capture, and the tagline. */
export interface VersionWords {
  words: Record<string, Words>
  tagline?: string
}
/**
 * The project with what was changed in a version kept as that version's: `before` is the version as it was seen, `after`
 * the same with the change made, and `said` the words that the change gave, also where they are the same as before.
 * Only words and kits are kept, as `refuseForVersion` lets nothing else through.
 */
export function keptIn(
  product: Product,
  version: Version,
  before: Product,
  after: Product,
  said: VersionWords,
): Product {
  const { language, variant } = version
  const other = !isOwnLanguage(product, language)
  const withSaid = (words: Record<string, Words>) => {
    const out = { ...words }
    for (const [id, w] of Object.entries(said.words)) out[id] = { ...out[id], ...w }
    return out
  }
  if (!variant) {
    const tag = readLanguage(language!)
    const was = languageNamed(product, tag)
    const next: Language = {
      ...was,
      words: withSaid(was.words),
      ...(said.tagline !== undefined ? { tagline: said.tagline } : {}),
    }
    return { ...product, languages: { ...product.languages, [tag]: next } }
  }
  const was = variantNamed(product, variant)
  let next: Variant = was
  if (other) {
    const tag = readLanguage(language!)
    languageNamed(product, tag)
    next = { ...next, languages: { ...next.languages, [tag]: withSaid(was.languages[tag] ?? {}) } }
  } else {
    const words = withSaid(was.words)
    // Words that are the project's again are no difference any more.
    for (const id of Object.keys(said.words)) {
      const main = product.assets.find((m) => m.id === id)!
      const kept: Words = {}
      for (const f of FIELDS) {
        const w = words[id]?.[f]
        if (w !== undefined && w !== (main[f] ?? '')) kept[f] = w
      }
      if (Object.keys(kept).length) words[id] = kept
      else delete words[id]
    }
    const documents = { ...was.documents }
    for (const [kit, doc] of Object.entries(after.documents))
      if (!same(doc, before.documents[kit])) documents[kit] = doc
    next = { ...next, words, documents }
  }
  return { ...product, variants: { ...product.variants, [variant]: next } }
}

/** The project with a language added, or taken out with null. Its captures' files stay in the project's folder. */
export function withLanguage(product: Product, tag: string, add: boolean): Product {
  const read = readLanguage(tag)
  if (add && isOwnLanguage(product, read)) stop(`${read} is the project's own language.`)
  const { [read]: _, ...rest } = product.languages ?? {}
  const languages = add ? { ...rest, [read]: product.languages?.[read] ?? { words: {}, captures: {} } } : rest
  return withoutEmpty({ ...product, languages })
}
/** The project with a variant made or changed, or taken out with null. */
export function withVariant(product: Product, name: string, about: string | null): Product {
  const read = VariantName.safeParse(name)
  if (!read.success) stop(`"${name}": ${read.error.issues[0]?.message}`)
  const { [name]: was, ...rest } = product.variants ?? {}
  const variants =
    about === null ? rest : { ...rest, [name]: { documents: {}, words: {}, languages: {}, ...was, about } }
  return withoutEmpty({ ...product, variants })
}
/** The project with its own language named, or unnamed with null. */
export function withOwnLanguage(product: Product, tag: string | null): Product {
  const { language: _, ...rest } = product
  if (tag === null) return rest
  const read = readLanguage(tag)
  if (product.languages?.[read]) stop(`${read} is one of the project's other languages. Take it out first.`)
  return { ...rest, language: read }
}
/** Without empty lists of languages and variants, which an older version of the app would not read. */
function withoutEmpty(product: Product): Product {
  const { languages, variants, ...rest } = product
  return {
    ...rest,
    ...(languages && Object.keys(languages).length ? { languages } : {}),
    ...(variants && Object.keys(variants).length ? { variants } : {}),
  }
}

/**
 * The project with `capture` shown in place of the screenshot `of` in one language. A newer one for the same screenshot
 * replaces the one before.
 */
export function withLanguageCapture(product: Product, tag: string, of: Asset, capture: Asset): Product {
  const read = readLanguage(tag)
  if (isOwnLanguage(product, read)) stop(`${read} is the project's own language: add its captures without --language.`)
  if (of.kind !== 'screenshot') stop(`${of.name} is a ${of.kind}. Only screenshots are shown in other languages.`)
  if (capture.orientation !== of.orientation)
    stop(
      `${capture.name} in ${read} is ${capture.orientation}, and ${of.name} is ${of.orientation}. It must show the same screen.`,
    )
  const was = withLanguage(product, read, true).languages![read]!
  const next: Language = { ...was, captures: { ...was.captures, [of.id]: { ...capture, id: of.id, name: of.name } } }
  return { ...product, languages: { ...product.languages, [read]: next } }
}
/** The screenshot that a file in another language stands in for: the one of the same name. */
export function capturedIn(product: Product, name: string, platform?: string): Asset {
  const all = product.assets.filter((a) => a.kind === 'screenshot' && a.name === name)
  const found = platform ? all.filter((a) => a.platform === platform) : all
  if (found.length === 1) return found[0]!
  if (found.length > 1) stop(`${found.length} screenshots are called ${name}. Add it with --platform.`)
  return stop(
    `The project has no screenshot called ${name}. A capture in another language is added under the name of the one it translates: add that one first, without --language.`,
  )
}
/** Without what languages and variants keep about a file that left the project. */
export function withoutVersionsOf(product: Product, id: string): Product {
  const drop = <T>(r: Record<string, T>) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== id))
  const languages = Object.fromEntries(
    Object.entries(product.languages ?? {}).map(([tag, l]) => [
      tag,
      { ...l, words: drop(l.words), captures: drop(l.captures) },
    ]),
  )
  const variants = Object.fromEntries(
    Object.entries(product.variants ?? {}).map(([name, v]) => [
      name,
      {
        ...v,
        words: drop(v.words),
        languages: Object.fromEntries(Object.entries(v.languages).map(([tag, w]) => [tag, drop(w)])),
      },
    ]),
  )
  return withoutEmpty({ ...product, languages, variants })
}
/** Versions an export or a check is asked for: languages, `all` or `main`, by variants, `all` or `main`. */
export function versionsAsked(
  product: Product,
  languages: readonly string[] | undefined,
  variants: readonly string[] | undefined,
): Version[] {
  const split = (list: readonly string[] | undefined) =>
    list
      ?.flatMap((l) => l.split(','))
      .map((l) => l.trim())
      .filter(Boolean)
  const asked = split(languages)
  const tags = !asked
    ? [undefined]
    : asked.includes('all')
      ? [undefined, ...languagesOf(product)]
      : asked.map((l) => {
          if (isOwnLanguage(product, l)) return undefined
          languageNamed(product, readLanguage(l))
          return l
        })
  const named = split(variants)
  // `main` is the project's own pictures, beside its variants.
  const names = !named
    ? [undefined]
    : [
        ...(named.includes(MAIN) ? [undefined] : []),
        ...(named.includes('all')
          ? variantsOf(product).length
            ? variantsOf(product)
            : stop('This project has no variants yet.')
          : named
              .filter((v) => v !== MAIN)
              .map((v) => {
                variantNamed(product, v)
                return v
              })),
      ]
  const out: Version[] = []
  for (const variant of names)
    for (const language of [...new Set(tags)])
      out.push({ ...(language ? { language } : {}), ...(variant ? { variant } : {}) })
  return out
}
/** Where a version of a kit is exported, below `exports`: `play-store/variants/bold/de-DE`. */
export const folderFor = (kitFolder: string, { language, variant }: Version, product: Product) =>
  [kitFolder, ...(variant ? [VARIANTS, variant] : []), ...(isOwnLanguage(product, language) ? [] : [language!])].join(
    '/',
  )
/** A version in a few words, as in "play-store, variant bold, de-DE". */
export const versionInWords = (product: Product, { language, variant }: Version) =>
  [...(variant ? [`variant ${variant}`] : []), ...(isOwnLanguage(product, language) ? [] : [language!])].join(', ')
