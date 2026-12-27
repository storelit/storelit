import { kitsFor, productTypes } from '@storelit/kits'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { api, type ProjectEntry } from '../api'
import { isWeb } from '../edition'
import { useStore } from '../store'
import { ago } from './ago'
import { FolderField, KeptIn, Moved, useFolders } from './Folders'
import { Icon } from './Icon'
import { useUndoKeys, when } from './parts'
import { AREAS, areaPath, Page, Shell } from './Shell'
import { signOf, TypePicker } from './TypePicker'

const labelOf = new Map(productTypes.map((t) => [t.id, t.label]))
/** Past this many, the list can be searched. */
const MANY = 6

/** A product without a logo is known by its first letter. */
const Letter = ({ name }: { name: string }) => (
  <span className="text-lg font-semibold text-dim">{name.trim()[0]?.toUpperCase() ?? '?'}</span>
)

/** The logo and a few screenshots of a project, to know it by. */
function Cover({ entry }: { entry: ProjectEntry }) {
  const files = entry.cover ?? []
  const [urls, setUrls] = useState<(string | null)[]>([])
  const names = files.map((f) => f.file).join()
  // biome-ignore lint/correctness/useExhaustiveDependencies: the list is made anew each time, its names are not
  useEffect(() => {
    let made: string[] = []
    let gone = false
    // A picture that cannot be read is left out here. The project itself says what is wrong.
    void Promise.all(files.map((f) => api.asset(entry.id, f).catch(() => null))).then((blobs) => {
      if (gone) return
      const all = blobs.map((b) => (b ? URL.createObjectURL(b) : null))
      made = all.filter((u) => u !== null)
      setUrls(all)
    })
    return () => {
      gone = true
      for (const url of made) URL.revokeObjectURL(url)
    }
  }, [entry.id, names])
  const logo = entry.logo ? urls[0] : null
  const shots = (entry.logo ? urls.slice(1) : urls).filter((u) => u !== null).slice(0, 3)
  const waiting = files.length > 0 && !urls.length
  return (
    <div
      aria-hidden="true"
      className="relative aspect-[16/9] overflow-hidden border-b border-edge bg-linear-to-b from-sunk to-back"
    >
      {shots.length > 0 ? (
        <div className="absolute inset-x-3 top-4 -bottom-px flex items-end justify-center gap-2">
          {shots.map((url) => (
            <img
              key={url}
              src={url}
              alt=""
              className="h-[92%] w-auto max-w-[70%] min-w-0 rounded-t-lg border border-b-0 border-edge object-cover object-top shadow-md transition-transform duration-300 group-hover:-translate-y-1"
            />
          ))}
        </div>
      ) : (
        !waiting && <p className="absolute inset-0 grid place-items-center text-xs text-dim">No screenshots yet</p>
      )}
      {waiting && <span className="absolute inset-4 animate-pulse rounded-lg bg-control/60" />}
      <span className="absolute bottom-3 left-3 grid size-11 place-items-center overflow-hidden rounded-[22%] border border-edge bg-panel shadow-sm">
        {logo ? <img src={logo} alt="" className="size-full object-contain" /> : <Letter name={entry.name} />}
      </span>
    </div>
  )
}

function ProductCard({ p, act }: { p: ProjectEntry; act(work: Promise<unknown>): void }) {
  /** Only here does taking one off the list delete it, once that is confirmed. */
  const [leaving, setLeaving] = useState(false)
  const broken = p.missing || !!p.problem
  const kinds = (p.types ?? []).map((t) => labelOf.get(t) ?? t)
  const changed = p.changed ? new Date(p.changed) : undefined
  return (
    <li
      data-testid="project"
      className={`group relative grid min-w-0 grid-rows-[auto_1fr_auto] overflow-hidden rounded-xl border bg-panel transition-shadow focus-within:border-pick ${broken ? 'border-bad/60' : 'border-edge hover:border-line hover:shadow-lg'}`}
    >
      {broken ? (
        <div
          aria-hidden="true"
          className="grid aspect-[16/9] place-items-center border-b border-edge bg-sunk text-sm text-bad"
        >
          <Icon name="folder" className="size-8" />
        </div>
      ) : (
        <Cover entry={p} />
      )}
      <div className="grid min-w-0 content-start gap-1.5 px-4 pt-3 pb-3">
        {broken ? (
          <b className="truncate text-bad">
            {p.name}
            {p.missing && ' · folder not found'}
          </b>
        ) : (
          // The whole card leads to the project. The buttons below lie above that.
          <a
            className="truncate font-semibold after:absolute after:inset-0 after:z-1 after:rounded-xl after:content-[''] hover:text-pick"
            href={`#/p/${p.id}`}
          >
            {p.name}
          </a>
        )}
        {p.tagline && <p className="-mt-1 truncate text-sm text-dim">{p.tagline}</p>}
        {p.problem && <p className="text-xs text-bad">{p.problem}</p>}
        {(kinds.length > 0 || !!p.captures) && (
          <p className="flex flex-wrap gap-1 pt-0.5">
            {(p.types ?? []).map((t, i) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-full bg-control px-2 py-0.5 text-[11px] font-medium"
              >
                <Icon name={signOf(t)} className="size-3 text-dim" />
                {kinds[i]}
              </span>
            ))}
            {!!p.captures && (
              <span className="rounded-full border border-edge px-2 py-0.5 text-[11px] text-dim">
                {p.captures} {p.captures === 1 ? 'capture' : 'captures'}
              </span>
            )}
          </p>
        )}
        <p className="text-xs break-all text-dim">
          {changed && (
            <time dateTime={p.changed} title={when.format(changed)}>
              Changed {ago(changed)}
            </time>
          )}
          {changed && p.folder && ' · '}
          {p.folder}
        </p>
      </div>
      <div className="relative z-2 flex items-center gap-1 border-t border-edge px-2 py-1.5">
        {!broken && (
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-dim hover:bg-control hover:text-text"
            title="Makes a second project beside this one, with the same files and settings"
            aria-label={`Copy ${p.name}`}
            onClick={() => act(api.copy(p.id))}
          >
            <Icon name="copy" className="size-4" />
            Copy
          </button>
        )}
        <span className="grow" />
        {isWeb ? (
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-dim hover:bg-control hover:text-bad"
            aria-label={`Delete ${p.name}`}
            aria-expanded={leaving}
            onClick={() => setLeaving(!leaving)}
          >
            <Icon name="trash" className="size-4" />
            Delete…
          </button>
        ) : (
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-dim hover:bg-control hover:text-text"
            title="The folder and its files are kept"
            onClick={() => act(api.forget(p.id))}
          >
            Remove from list
          </button>
        )}
      </div>
      {isWeb && leaving && (
        <div className="relative z-2 grid gap-2 border-t border-edge bg-sunk px-4 py-3 text-sm">
          <p>
            Delete “{p.name}” with its screenshots and exports? They are only in this browser, so nothing brings them
            back.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setLeaving(false)}>
              Keep it
            </button>
            <button type="button" className="btn text-bad" onClick={() => act(api.forget(p.id))}>
              Delete for good
            </button>
          </div>
        </div>
      )}
      {p.missing && (
        <div className="relative z-2 px-4 pb-3">
          <Moved id={p.id} act={act} />
        </div>
      )}
    </li>
  )
}

/** What a new person sees: the three steps from nothing to pictures for the stores. */
function FirstTime() {
  const steps = [
    ['Name it', 'Say what you are shipping: an app, an extension, a website.'],
    ['Drop its captures', 'Screenshots and a logo. Their sizes say which device each is for.'],
    [
      isWeb ? 'Export store kits' : 'Export kits and more',
      isWeb ? 'Pick a template for each store and download a ZIP.' : 'Store kits, mockups and films, as files.',
    ],
  ]
  return (
    <section
      aria-label="Getting started"
      className="grid justify-items-center gap-6 rounded-2xl border border-dashed border-line px-6 py-12 text-center"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-picked text-pick">
        <Icon name="kits" className="size-7" />
      </span>
      <div className="grid gap-1.5">
        <h2 className="text-lg font-semibold">Start with your first product</h2>
        <p className="max-w-md text-sm text-dim">None yet. A new product takes a name, its screenshots and a logo.</p>
      </div>
      <ol className="grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3">
        {steps.map(([title, note], i) => (
          <li key={title} className="grid content-start gap-1 rounded-xl bg-panel p-4">
            <span className="grid size-6 place-items-center rounded-full bg-control text-xs font-semibold tabular-nums">
              {i + 1}
            </span>
            <b className="mt-1 text-sm font-semibold">{title}</b>
            <span className="text-xs text-dim">{note}</span>
          </li>
        ))}
      </ol>
      <a className="btn btn-go h-10 gap-1.5 px-5 text-sm" href="#/new">
        <Icon name="plus" className="size-4" />
        Make your first product
      </a>
    </section>
  )
}

/** While the list is read. */
const Waiting = () => (
  <ul aria-label="Loading products" className="grid grid-cols-[repeat(auto-fill,minmax(16.5rem,1fr))] gap-4">
    {[0, 1, 2].map((i) => (
      <li key={i} className="overflow-hidden rounded-xl border border-edge bg-panel">
        <div className="aspect-[16/9] animate-pulse bg-sunk" />
        <div className="grid gap-2 p-4">
          <span className="h-4 w-2/3 animate-pulse rounded bg-control" />
          <span className="h-3 w-1/2 animate-pulse rounded bg-control" />
        </div>
      </li>
    ))}
  </ul>
)

type Order = 'changed' | 'name'

export function Home() {
  const fail = useStore((s) => s.fail)
  const [projects, setProjects] = useState<ProjectEntry[] | null>(null)
  const [order, setOrder] = useState<Order>('changed')
  const [find, setFind] = useState('')
  const load = () => api.list().then(setProjects).catch(fail)
  // biome-ignore lint/correctness/useExhaustiveDependencies: load once
  useEffect(() => void load(), [])
  /** Does something to the list and shows it anew. */
  const act = (work: Promise<unknown>) =>
    void work.then(() => {
      useStore.setState({ error: '' })
      return load()
    }, fail)

  const { buttons, above } = useFolders()
  const shown = useMemo(() => {
    const words = find.trim().toLowerCase()
    return (projects ?? [])
      .filter((p) => !words || [p.name, p.tagline, p.folder].some((w) => w?.toLowerCase().includes(words)))
      .sort((a, b) =>
        order === 'name' ? a.name.localeCompare(b.name) : (b.changed ?? '').localeCompare(a.changed ?? ''),
      )
  }, [projects, order, find])
  const count = projects?.length ?? 0

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-3">
        <div className="min-w-0 grow">
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="mt-0.5 text-sm text-dim">
            {count > 0 && `${count} ${count === 1 ? 'product' : 'products'} · `}
            {isWeb
              ? 'Store pictures for each one, made in this browser.'
              : 'Store kits, mockups and films for each one.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 [&>.btn]:h-9 [&>.btn]:px-3.5 [&>.btn]:text-[13px]">
          {buttons}
          <a className="btn btn-go gap-1.5" href="#/new">
            <Icon name="plus" className="size-4" />
            New product
          </a>
        </div>
      </div>
      {above}
      {projects === null ? (
        <Waiting />
      ) : !projects.length ? (
        <FirstTime />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {count > MANY && (
              <label className="relative max-w-xs min-w-48 grow">
                <Icon
                  name="search"
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-dim"
                />
                <input
                  type="search"
                  className="field h-9 py-0 pl-8"
                  aria-label="Find a product"
                  placeholder="Find a product"
                  value={find}
                  onChange={(e) => setFind(e.target.value)}
                />
              </label>
            )}
            <span className="grow" />
            <fieldset className="seg" aria-label="Order">
              {(
                [
                  ['changed', 'Last changed'],
                  ['name', 'Name'],
                ] as const
              ).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={order === id} onClick={() => setOrder(id)}>
                  {label}
                </button>
              ))}
            </fieldset>
          </div>
          {shown.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(16.5rem,1fr))] gap-4">
              {shown.map((p) => (
                <ProductCard key={p.id} p={p} act={act} />
              ))}
              {!find.trim() && (
                <li className="grid min-h-48">
                  <a
                    href="#/new"
                    className="grid place-content-center justify-items-center gap-2 rounded-xl border-2 border-dashed border-line text-sm text-dim hover:border-pick hover:text-pick"
                  >
                    <Icon name="plus" className="size-6" />
                    Start another product
                  </a>
                </li>
              )}
            </ul>
          ) : (
            <p className="text-sm text-dim">No product matches “{find.trim()}”.</p>
          )}
        </>
      )}
    </div>
  )
}

/** One numbered part of the form for a new product. */
const Step = ({ n, title, note, children }: { n: number; title: string; note?: string; children: ReactNode }) => (
  <section aria-labelledby={`step-${n}`} className="card grid gap-4 p-5 max-md:p-4">
    <div className="flex gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-picked text-xs font-semibold text-pick tabular-nums">
        {n}
      </span>
      <div className="min-w-0">
        <h2 id={`step-${n}`} className="text-[15px] leading-7 font-semibold">
          {title}
        </h2>
        {note && <p className="text-xs text-dim">{note}</p>}
      </div>
    </div>
    <div className="grid gap-4 md:pl-10">{children}</div>
  </section>
)

/** The kits that a new product would have, as they are chosen. */
function Coming({ name, tagline, types }: { name: string; tagline: string; types: string[] }) {
  const all = kitsFor(types)
  const own = all.filter((k) => !k.productTypes.includes('any'))
  const anyone = all.filter((k) => k.productTypes.includes('any'))
  const row = (k: (typeof all)[number]) => {
    const kinds = k.artifacts.filter((a) => !a.whenCaptured).length
    return (
      <li key={k.id} className="flex items-center gap-2.5 py-1.5 text-sm">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-sunk text-dim">
          <Icon name="kits" className="size-4" />
        </span>
        <span className="min-w-0 grow truncate">{k.name}</span>
        <span className="shrink-0 text-xs text-dim tabular-nums">
          {kinds} {kinds === 1 ? 'picture' : 'pictures'}
        </span>
      </li>
    )
  }
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-[22%] border border-edge bg-sunk">
          <Letter name={name || '?'} />
        </span>
        <div className="min-w-0">
          <p className={`truncate font-semibold ${name.trim() ? '' : 'text-dim'}`}>{name.trim() || 'Your product'}</p>
          <p className="truncate text-xs text-dim">{tagline.trim() || 'Its one-line description'}</p>
        </div>
      </div>
      <div className="grid gap-1 border-t border-edge pt-3">
        <h3 className="text-xs font-semibold text-dim">Its stores</h3>
        {own.length ? (
          <ul aria-label="Its stores" className="divide-y divide-edge">
            {own.map(row)}
          </ul>
        ) : (
          <p className="py-1.5 text-sm text-dim">Pick what you are shipping to see them.</p>
        )}
      </div>
      {anyone.length > 0 && (
        <div className="grid gap-1">
          <h3 className="text-xs font-semibold text-dim">For every product</h3>
          <ul aria-label="For every product" className="divide-y divide-edge">
            {anyone.map(row)}
          </ul>
        </div>
      )}
    </div>
  )
}

export function NewProduct() {
  const fail = useStore((s) => s.fail)
  const [name, setName] = useState('')
  const [tagline, setTagline] = useState('')
  const [folder, setFolder] = useState('')
  const [types, setTypes] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const first = useRef<HTMLInputElement>(null)
  useEffect(() => first.current?.focus(), [])
  const ready = !!name.trim() && types.length > 0

  return (
    <form
      className="grid gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        setSending(true)
        api
          .create({ name: name.trim(), tagline: tagline.trim(), types, folder: folder.trim() || undefined })
          .then(({ product, existing }) => {
            if (existing)
              useStore.setState({
                notice: `That folder already holds “${product.name}”, so it was opened. Nothing you typed was applied.`,
              })
            location.hash = `#/p/${product.id}/assets`
          })
          .catch(fail)
          .finally(() => setSending(false))
      }}
    >
      <div className="grid gap-1">
        <a href="#/" className="inline-flex w-fit items-center gap-0.5 text-sm text-dim hover:text-text">
          <Icon name="back" className="size-4" />
          All products
        </a>
        <h1 className="mt-1 text-2xl font-bold">New product</h1>
        <p className="text-sm text-dim">Asked once. Everything here can be changed later under Details.</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-4">
          <Step n={1} title="Name it" note="Both can appear on your pictures.">
            <label className="block text-sm font-semibold">
              Product name
              <input
                ref={first}
                className="field mt-1"
                required
                autoComplete="off"
                placeholder="Trailmap"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div>
              <label className="block text-sm font-semibold">
                One-line description
                <input
                  className="field mt-1"
                  autoComplete="off"
                  aria-describedby="tagline-note"
                  placeholder="Maps that work offline"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
              </label>
              <p id="tagline-note" className="mt-1 text-xs text-dim">
                Optional. Short works best on a picture.
              </p>
            </div>
          </Step>
          <Step
            n={2}
            title="What are you shipping?"
            note="Pick every kind it comes as. This decides which store kits you see."
          >
            <TypePicker types={types} onChange={setTypes} quiet />
          </Step>
          <Step n={3} title={isWeb ? 'Where it is kept' : 'Where to keep it'}>
            <FolderField name={name} value={folder} onChange={setFolder} />
          </Step>
        </div>
        <aside aria-label="What you get" className="card grid gap-5 p-5 lg:sticky lg:top-20">
          <Coming name={name} tagline={tagline} types={types} />
          <div className="grid gap-2 border-t border-edge pt-4">
            <button type="submit" className="btn btn-go h-10 text-sm" disabled={!ready || sending}>
              {sending ? 'Creating…' : 'Create and add assets'}
            </button>
            <p className="text-center text-xs text-dim">
              {ready ? 'Next: drop its screenshots and logo.' : 'Give it a name and pick at least one kind.'}
            </p>
          </div>
        </aside>
      </div>
    </form>
  )
}

/** What was asked when the product was made, and where it is kept. */
export function ProjectPage() {
  const product = useStore((s) => s.product)!
  const folder = useStore((s) => s.folder)
  const { update, fail } = useStore.getState()
  /** A name that is being typed. A product always has one, so an empty field is not taken over. */
  const [name, setName] = useState<string | null>(null)
  useUndoKeys('project')
  return (
    <Shell
      area="overview"
      path={[{ name: AREAS.overview, href: areaPath(product.id, 'overview') }, { name: 'Details' }]}
    >
      <Page narrow>
        <div className="grid gap-10 md:grid-cols-2">
          <div className="space-y-4">
            <label className="block text-sm font-semibold">
              Product name
              <input
                className="field mt-1"
                value={name ?? product.name}
                onChange={(e) => {
                  const typed = e.target.value
                  setName(typed)
                  if (typed.trim()) update((p) => ({ ...p, name: typed.trim() }), 'name')
                }}
                onBlur={() => setName(null)}
              />
            </label>
            <label className="block text-sm font-semibold">
              One-line description
              <input
                className="field mt-1"
                value={product.tagline}
                onChange={(e) => update((p) => ({ ...p, tagline: e.target.value }), 'tagline')}
              />
            </label>
            <p className="text-xs text-dim">
              Both appear on pictures. A new name changes them all{isWeb ? '.' : ', and leaves the folder.'}
            </p>
            <div className="space-y-1 text-sm">
              <KeptIn folder={folder} />
              <button
                type="button"
                className="btn"
                onClick={() =>
                  api
                    .copy(product.id)
                    .then((made) =>
                      useStore.setState({
                        notice: isWeb
                          ? 'The copy is on the first page.'
                          : `Copied to ${made.folder}. It is on the first page.`,
                      }),
                    )
                    .catch(fail)
                }
              >
                Make a copy
              </button>
            </div>
          </div>
          <TypePicker types={product.types} onChange={(types) => update((p) => ({ ...p, types }))} />
        </div>
      </Page>
    </Shell>
  )
}
