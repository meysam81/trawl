# Contributing

Thanks for looking. Trawl is a small project with one maintainer, so a little coordination saves
both of us time.

- **Bugs:** open an issue with the page (or a snippet of its HTML), what you expected and what
  Trawl found. A fix is welcome as a pull request.
- **Features:** open an issue first. Not every idea fits, and it is better to find out before you
  write the code.
- **Security:** never in a public issue. See [SECURITY.md](SECURITY.md).

## Build it

You need [bun](https://bun.sh).

```sh
bun install
bun run start      # dev build with hot reload
bun run build      # production build in dist/
bun run typecheck  # tsc --noEmit
bun run check      # oxlint, then knip for unused exports and dependencies
bun test
```

Load `dist/` in Chrome: open `chrome://extensions`, turn on Developer mode and choose
**Load unpacked**.

MX lookups go to Cloudflare first. To build with Google's resolver first:

```sh
VITE_DNS_PRIMARY=google bun run build
```

## How the code is laid out

```text
Popup ──→ Lib modules ←── Dashboard
               ↑
Service worker ←→ Content script
```

Data flows through `src/lib`: `schemas.ts` (the Zod schemas every other module derives its types
from) → `extract.ts` → `intelligence.ts` → `storage.ts` → `export.ts`, with `discovery.ts` and
`page-intelligence.ts` beside them. Every read from and write to storage is validated with Zod;
invalid data is logged and skipped.

## Pull requests

- Keep a pull request to one change, with tests for what it changes.
- Run `bun run typecheck`, `bun run check` and `bun test` before you push.
- Write commit messages as [Conventional Commits](https://www.conventionalcommits.org)
  (`fix: ...`, `feat: ...`): releases and the changelog are generated from them.

## License

By contributing you agree that your contribution is licensed under the [MIT license](LICENSE),
the license of this project.
