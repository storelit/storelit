import { kitsFor, productTypes } from '@storelit/kits'
import { Icon } from './Icon'

/** A sign for each kind of product. A kind that comes later without one gets the kits' own. */
const SIGNS: Record<string, Parameters<typeof Icon>[0]['name']> = {
  android: 'phone',
  ios: 'phone',
  'chrome-extension': 'puzzle',
  'firefox-addon': 'puzzle',
  web: 'globe',
  desktop: 'desktop',
}
export const signOf = (type: string) => SIGNS[type] ?? 'kits'

/** The stores of one kind of product, without the sites that take every product. */
export const storesOf = (type: string) =>
  kitsFor([type])
    .filter((k) => !k.productTypes.includes('any'))
    .map((k) => k.name)

export function TypePicker({
  types,
  onChange,
  quiet = false,
}: {
  types: string[]
  onChange(types: string[]): void
  /** A heading above already says what this is. */
  quiet?: boolean
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className={quiet ? 'sr-only' : 'mb-1 text-sm font-semibold'}>Kind of product</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {productTypes.map((t) => {
          const stores = storesOf(t.id)
          return (
            <label
              key={t.id}
              className="group relative flex cursor-pointer items-center gap-3 rounded-xl border border-edge bg-panel p-3 hover:border-line has-checked:border-pick has-checked:bg-picked"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sunk text-dim group-has-checked:bg-panel group-has-checked:text-pick">
                <Icon name={signOf(t.id)} />
              </span>
              <span className="min-w-0 grow">
                <span className="block text-sm font-semibold">{t.label}</span>
                {stores.length > 0 && (
                  <span id={`stores-of-${t.id}`} className="block truncate text-xs text-dim">
                    {stores.join(', ')}
                  </span>
                )}
              </span>
              <span className="relative grid size-5 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  aria-label={t.label}
                  aria-describedby={stores.length ? `stores-of-${t.id}` : undefined}
                  className="peer size-5 cursor-pointer appearance-none rounded-full border border-line bg-panel checked:border-pick checked:bg-pick"
                  checked={types.includes(t.id)}
                  onChange={(e) => onChange(e.target.checked ? [...types, t.id] : types.filter((x) => x !== t.id))}
                />
                <Icon
                  name="check"
                  className="pointer-events-none absolute size-3.5 text-white opacity-0 peer-checked:opacity-100"
                />
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
