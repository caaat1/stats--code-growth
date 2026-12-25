# codebase-growth

Track how a codebase grows: one size snapshot per commit, kept in the repo, with a page of trends.

## Commands

- `pnpm install` — the version `packageManager` names; run a package's command with `pnpm exec`, not `npx`
- `pnpm run hooks` — once after cloning, to turn on the Git hooks
- `pnpm run validate` — type-check + lint + format check + tests; must pass before push
- `pnpm test` — the tests alone (they sit beside their entities, `x.test.ts`; helpers in `test/helper/`)
- `pnpm run build` — `dist/`, what ships with `schema/`: the package, and the page in `dist/page/`, whose browser script esbuild bundles from `src/page/graph/`; `prepare` builds it too, the one script a git install runs. npm runs that one for whoever installs from git, so the scripts call each other through `npm run`, and `.npmrc` stays

## Conventions

- Names and folders follow the path grammar described in the README's "Code layout": every name derives from its path, general to specific.
- Generic type parameters use a `T_` prefix (`T_Name`, not `TName`).
- Files and directories starting with `-` are temporary: git-ignored and excluded from tsconfig.
- Keep JSON keys and config lists in ASCII order (`&` < `*` < `-` < `.` < digits < uppercase < lowercase) unless order is load-bearing.
- `verbatimModuleSyntax` is on — use `import type` for type-only imports.
- `moduleDetection: "force"` — every file is a module; global augmentations must use `declare global {}`.
