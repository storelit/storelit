import { z } from 'zod'
import { DEVICE_IDS, SCREENS } from './devices'

export * from './color'
export * from './devices'
export * from './marked'

export const APP_NAME = 'Storelit'
export const SCHEMA_VERSION = 3

export const Id = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,63}$/i)
export const AssetPlatform = z.enum(['android', 'ios'])
export type AssetPlatform = z.infer<typeof AssetPlatform>

/** Files a project takes, by the end of their name. Some systems do not say what a file is, but the name does. */
export const FILE_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
}
export const typeOfFile = (name: string): string | undefined =>
  FILE_TYPES[/\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? '']
/** For messages about a file that is none of them. */
export const FILE_NAMES = 'PNG, JPEG, WebP, GIF, SVG, MP4, WebM or MOV'

/** `art` is material of the product for templates of its own: a part of its interface, an illustration, an icon. */
export const AssetKind = z.enum(['logo', 'screenshot', 'recording', 'art'])
export type AssetKind = z.infer<typeof AssetKind>
/** Whether a file shows the product in use, and so belongs on a device. */
export const isCapture = (a: { kind: AssetKind }) => a.kind === 'screenshot' || a.kind === 'recording'
/** How a capture lies on a screen of another shape: all of it with bars beside it, or over all of the screen and trimmed. */
export const Fit = z.enum(['whole', 'fill'])
export type Fit = z.infer<typeof Fit>

export const Asset = z.strictObject({
  id: Id,
  kind: AssetKind,
  orientation: z.enum(['portrait', 'landscape', 'square']),
  /** Set by the drop area, only for products that ship both Android and iOS. */
  platform: AssetPlatform.optional(),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
  file: z.string().regex(/^[0-9a-f]{64}\.(png|jpg|webp|gif|svg|mp4|webm|mov)$/),
  name: z.string(),
  mime: z.string(),
  width: z.number().int().nonnegative(),
  height: z.number().int().nonnegative(),
  /** What a screenshot shows, in the words every kit uses until it has its own. */
  headline: z.string().optional(),
  /** The smaller line below the headline. */
  subline: z.string().optional(),
  /** The kind of screen it came from, where someone said so. Otherwise its size and the product tell. */
  screen: z.enum(SCREENS).optional(),
  /**
   * The device it is for. Mockups and films show it there first, and on others of that kind that have none. Files from
   * before devices had captures of their own have none, and go on every device of their kind.
   */
  device: z.enum(DEVICE_IDS).optional(),
  /** Of a piece: the capture it was cut from, and where it is on that: left, top, width and height as fractions. */
  from: Id.optional(),
  at: z.tuple([z.number(), z.number(), z.number().positive(), z.number().positive()]).optional(),
  /** How it lies on a device whose screen has another shape, where someone said so. Otherwise that shape decides. */
  fit: Fit.optional(),
})
export type Asset = z.infer<typeof Asset>

/** How a solid device or logo is turned, in degrees. All zero faces the viewer. */
export const Pose = z.strictObject({
  /** Positive turns its face to the right. */
  yaw: z.number().default(0),
  /** Positive leans it back, as if lying on a table. */
  pitch: z.number().default(0),
  /** Turns it in its own plane before the other two. */
  spin: z.number().default(0),
})
export type Pose = z.infer<typeof Pose>

/** How far a folding phone is open, in degrees: 0 is shut, 180 flat. */
export const Fold = z.number().min(0).max(180)

export const LayerEdit = z.strictObject({
  dx: z.number().default(0),
  dy: z.number().default(0),
  scale: z.number().default(1),
  /** Width and height on their own, for words and shapes. */
  stretchX: z.number().default(1),
  stretchY: z.number().default(1),
  rotation: z.number().default(0),
  hidden: z.boolean().default(false),
  /** Replaces the colour of words, a shape or the plate of a logo. */
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  /** Replaces the angle of a solid layer, or makes a flat one solid. null makes it flat. */
  pose: Pose.nullable().optional(),
  /** Another device in place of the template's. */
  device: z.enum(DEVICE_IDS).optional(),
  /** Of a folding phone. Without it, one is shut or flat. */
  fold: Fold.optional(),
})
export type LayerEdit = z.infer<typeof LayerEdit>
export const NO_EDIT: LayerEdit = LayerEdit.parse({})

/** Everything the user changed in one kit. Keys are stable ids, never positions in a list. */
export const KitDocument = z.strictObject({
  templateId: z.string(),
  /** Theme changes, per template. */
  theme: z.record(z.string(), z.record(z.string(), z.union([z.string(), z.number()]))).default({}),
  /** Frame ids switched off. */
  disabled: z.array(z.string()).default([]),
  /** Slot id to asset id. null means left empty on purpose. Absent means filled automatically. */
  slots: z.record(z.string(), z.string().nullable()).default({}),
  texts: z.record(z.string(), z.string()).default({}),
  /** Whether screenshots are on their devices. Without them each stays exactly where it is, only the device goes. */
  devices: z.boolean().default(true),
  /** Template id, then artifact/scene/layer. Position edits belong to the template they were made on. */
  layers: z.record(z.string(), z.record(z.string(), LayerEdit)).default({}),
  /** Template id, then artifact/scene: layer ids from back to front, when the user moved one. */
  order: z.record(z.string(), z.record(z.string(), z.array(z.string()))).default({}),
})
export type KitDocument = z.infer<typeof KitDocument>

const Color = z.string().regex(/^#[0-9a-fA-F]{6}$/)

/** Everything the user changed in the cinematics. A device's or slot's key is `name@film id`, so it stays with its film. */
export const FilmDocument = z.strictObject({
  filmId: z.string().default(''),
  /** Picture formats that are not exported. */
  skip: z.array(z.string()).default([]),
  /** How exported light is made: `traced` follows it and takes about a second a frame, `quick` guesses it. */
  quality: z.enum(['traced', 'quick']).default('traced'),
  /** Size of exported films: full HD, or twice as many pixels along each side. */
  resolution: z.enum(['1080p', '4k']).default('1080p'),
  /** Pictures a second in exported films. */
  fps: z.union([z.literal(30), z.literal(60)]).default(30),
  /** Film id to colours by name. */
  theme: z.record(z.string(), z.record(z.string(), Color)).default({}),
  /** Film id to the way its stage is lit. */
  looks: z.record(z.string(), z.string()).default({}),
  devices: z
    .record(
      z.string(),
      z.strictObject({ device: z.enum(DEVICE_IDS).optional(), body: Color.optional(), fold: Fold.optional() }),
    )
    .default({}),
  /** Asset ids. null is left empty on purpose. Absent is filled automatically. */
  slots: z.record(z.string(), z.string().nullable()).default({}),
  /** Second a recording starts at in a slot. It holds for that recording only, not for one that takes its place. */
  starts: z.record(z.string(), z.strictObject({ asset: z.string(), at: z.number().nonnegative() })).default({}),
})
export type FilmDocument = z.infer<typeof FilmDocument>

/**
 * A language as a BCP 47 tag, the way the stores name them: `de-DE`, `pt-BR`, `es-419`, `zh-Hans`. Folders of exports
 * are named by it, so it is kept as the stores write it.
 */
export const LanguageTag = z
  .string()
  .regex(
    /^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|[0-9]{3}))?$/,
    'Give a language as the stores name it, such as de-DE, fr, pt-BR, es-419 or zh-Hans.',
  )
export type LanguageTag = z.infer<typeof LanguageTag>
/** The words about one capture. An empty one says nothing there, on purpose. */
export const Words = z.strictObject({ headline: z.string().optional(), subline: z.string().optional() })
export type Words = z.infer<typeof Words>
/** The project in one more language: its words, and captures of the product in that language. */
export const Language = z.strictObject({
  tagline: z.string().optional(),
  /** Id of a capture to its words in this language. */
  words: z.record(z.string(), Words).default({}),
  /**
   * Id of a capture to one that shows the same screen in this language. It takes that capture's place in every picture of
   * this language, and is seen nowhere else.
   */
  captures: z.record(z.string(), Asset).default({}),
})
export type Language = z.infer<typeof Language>
/** A name of a variant, which is also the name of its folder of exports. */
export const VariantName = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]{0,39}$/, 'Name a variant with small letters, digits and dashes, such as bold-claims.')
/**
 * Another version of the project's store pictures, to test against them or for a listing of its own. It holds only what
 * differs: a kit that it does not name, and words it does not change, are those of the project.
 */
export const Variant = z.strictObject({
  /** What it tries, in a few words, for whoever reads it later. */
  about: z.string().default(''),
  /** Kit id to that kit as this variant has it, whole. */
  documents: z.record(z.string(), KitDocument).default({}),
  /** Id of a capture to its words in the project's own language, where this variant says something else. */
  words: z.record(z.string(), Words).default({}),
  /** Language, then id of a capture, to its words there in this variant. */
  languages: z.record(z.string(), z.record(z.string(), Words)).default({}),
})
export type Variant = z.infer<typeof Variant>

export const Product = z.strictObject({
  id: Id,
  schemaVersion: z.literal(SCHEMA_VERSION),
  /** Goes up on every save, so an old window cannot overwrite newer work. */
  revision: z.number().int().nonnegative(),
  name: z.string().min(1),
  tagline: z.string(),
  /** Product type ids, as declared by the kits. */
  types: z.array(z.string()),
  brand: z.strictObject({ primary: Color, accent: Color, logoAssetId: z.string().optional() }),
  assets: z.array(Asset),
  documents: z.record(z.string(), KitDocument),
  cinematics: FilmDocument,
  /** The language of its words and captures, where someone said. */
  language: LanguageTag.optional(),
  /** More languages, by tag. Absent when there are none, so older versions of the app still read the project. */
  languages: z.record(LanguageTag, Language).optional(),
  /** Variants of the store pictures, by name. Absent when there are none, as above. */
  variants: z.record(VariantName, Variant).optional(),
})
export type Product = z.infer<typeof Product>

/** A product as it begins, before it has any files. */
export const newProduct = (id: string, about: Pick<Product, 'name' | 'tagline' | 'types'>): Product =>
  Product.parse({
    id,
    schemaVersion: SCHEMA_VERSION,
    revision: 0,
    name: about.name,
    tagline: about.tagline,
    types: about.types,
    brand: { primary: '#3b4a5a', accent: '#c2714f' },
    assets: [],
    documents: {},
    cinematics: {},
  })
/** Every file the project keeps, those of captures in its other languages included. */
export const filesOf = (product: Product): string[] => [
  ...new Set([
    ...product.assets.map((a) => a.file),
    ...Object.values(product.languages ?? {}).flatMap((l) => Object.values(l.captures).map((a) => a.file)),
  ]),
]
/** What an original file is called where it is kept: the SHA-256 of what is in it, and its type. */
export const ASSET_NAME = /^[0-9a-f]{64}\.(png|jpg|webp|gif|svg|mp4|webm|mov)$/

export * from './migrate'
