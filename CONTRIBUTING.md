# Contributing

Thank you for helping. Storelit is in **maintenance mode** since 0.3.0: it does what it was made for, and it is kept working.

| What                                  | How                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| Something is broken                   | Open a bug report. A pull request with the fix is welcome right away            |
| A store changed its sizes or rules    | Open an issue with a link to the store's own page, or change the kit's data     |
| A new device is on sale               | Open a device request. New line-ups are the one thing that is added as it comes |
| A new feature, template, film or kit  | Open a feature request first, and wait for a yes before you build it            |
| Wording, typing errors, documentation | A pull request is enough                                                        |

A feature that nobody asked for in an issue is not merged, however good it is. That keeps the app small enough to look after.
There is no promise about how soon somebody answers.

For a security problem, see [SECURITY.md](SECURITY.md) instead of opening an issue.

## Set up

You need Node 22 or newer, [pnpm](https://pnpm.io) 12, and Chrome, Chromium, Brave or Edge.

```sh
pnpm install
pnpm start                                      # build, start and open the app
pnpm exec playwright install chromium firefox   # once, for the browser tests
```

The README lists the other commands and what is in which folder. [docs/extending.md](docs/extending.md) says how kits, templates, films,
devices and fonts are made. Nearly all of them are JSON files.

## Before a pull request

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build   # what GitHub checks
pnpm check                                               # all of it, with the browser tests
```

The browser tests draw 3D and films. With a graphics card they take some minutes, without one much longer. If you cannot run them,
say so in the pull request. Do not run `pnpm test` and the browser tests at the same moment: they get in each other's way.

- One subject for each pull request, with a test for what it changes.
- For anything that is seen, add a picture from before and after.
- Work made with a coding agent is fine. You answer for it as for your own: read it, run it, and say what you tried.

## Rules that hold everywhere

[CLAUDE.md](CLAUDE.md) has them in full, for people and agents alike. The ones that come up most:

- **Nothing leaves the computer.** No requests to other machines, no accounts, no analytics.
- **Store rules** live only in `packages/kits`, each with the address of the store's own page and the day it was read.
- **Drawing is repeatable.** `render()` uses no clock and no unseeded randomness.
- **Devices and sets are our own drawings**, made with Blender by the scripts in `scripts/models` and `scripts/sets`, from the sizes that makers
  publish. No logos, no models, files or technical drawings by anyone else.
- **Fonts, pictures and code** need a clear licence that goes with MIT. Do not copy from similar tools.
- **A new dependency** is asked about in the issue first.

`PLAN.md` is the record of how the app was made and why. You do not have to read it for a small change, but its section 0 often
answers "why is it like this?".

## Licence

Storelit is under the [MIT licence](LICENSE). By sending a pull request you agree that your work is published under it, and
say that it is yours to give.

Everyone here keeps to the [code of conduct](CODE_OF_CONDUCT.md).
