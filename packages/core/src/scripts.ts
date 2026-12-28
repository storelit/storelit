/**
 * The letters that the bundled fonts write: Latin, Cyrillic, Greek and Vietnamese, through Inter where a font has
 * fewer. A letter of another script, such as Chinese, Japanese, Korean, Arabic or Hindi, would be drawn with a font of
 * the computer, which differs from one to the next.
 */
const WRITTEN: readonly [number, number][] = [
  [0x0000, 0x02ff],
  [0x0370, 0x03ff],
  [0x0400, 0x052f],
  [0x1c80, 0x1c8a],
  [0x1d00, 0x1dbf],
  [0x1e00, 0x1fff],
  [0x2c60, 0x2c7f],
  [0x2de0, 0x2dff],
  [0xa640, 0xa69f],
  [0xa720, 0xa7ff],
]
const written = (c: number) => WRITTEN.some(([from, to]) => c >= from && c <= to)

/** The letters of a text that no bundled font has, each once. */
export function unwritten(text: string): string[] {
  const out = new Set<string>()
  for (const ch of text) if (/\p{L}/u.test(ch) && !written(ch.codePointAt(0)!)) out.add(ch)
  return [...out]
}
