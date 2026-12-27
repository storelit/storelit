const soon = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const dated = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
/** Each unit, and how many of it make the next one. */
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['minute', 60],
  ['hour', 24],
  ['day', 7],
  ['week', 5],
]
/** How long ago, in words, up to about a month. After that the date says more. */
export function ago(date: Date, from = Date.now()) {
  let n = (date.getTime() - from) / 60_000
  if (Math.abs(n) < 1) return soon.format(0, 'second')
  for (const [unit, next] of UNITS) {
    if (Math.abs(n) < next) return soon.format(Math.trunc(n), unit)
    n /= next
  }
  return dated.format(date)
}
