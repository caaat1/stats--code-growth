# codebase-growth

Track how a codebase grows. A Git hook takes one size snapshot per commit and keeps it in the repo, and a page plots the whole history, so every step in a curve points at the commit that made it.

Line counters tell you how big a project is today. codebase-growth tells you how it got there: when it doubled, whether files are getting bigger or just more numerous, and how much of it is tests.

![The lines in this repo over its history, with and without tests](https://raw.githubusercontent.com/caaat1/stats--codebase-growth/HEAD/stats/general/graph.svg)

That is this repo's own chart, redrawn by its own hook.

## What it measures

Bytes, lines, files and entries (files plus folders), and the ratios between them: bytes per file, lines per file, bytes per line. Tests are tallied apart, so the page can show the history with or without them.

## Set up

It needs Git and Node 22.20 or later within 22, or 24.8 or later.

```sh
npm install --save-dev codebase-growth
npx codebase-growth init
```

That finds the folders holding code, writes them into `stats/general/config.json`, and lists what it took and what it left out, for you to correct. Then stage your files and take a first snapshot, which prints the path of the page to open:

```sh
git add src stats
npx codebase-growth
```

Then add the hook, so each commit records itself. With [husky](https://typicode.github.io/husky/), add this line to `.husky/pre-commit`; without it, put the line in `.git/hooks/pre-commit`:

```sh
npx --no-install codebase-growth pre-commit || true
```

The step only acts when a commit stages something measured, stages exactly the files it writes, and never blocks a commit. It skips while the snapshots folder holds changes you haven't staged, so the page never shows a snapshot the commit lacks.

When a commit adds far more code than is usual for the project, the step says so, which is the moment to notice a generated file or a copied folder that slipped in:

```text
This commit adds 10,661 lines; a typical one here adds 193.
```

It speaks up at ten times the typical step and 200 lines or more. Typical is the median of the steps that grew among the last 20, so it stays quiet until at least ten of them have.

A snapshot measures what is staged in Git, not what the folder holds: it describes exactly the commit it joins, whatever edits you leave out of it, and comes out the same on every machine. So run `git add` before taking a first snapshot of new files. Files Git ignores never count, and neither do empty folders, which Git doesn't record.

## Fill in the past

```sh
npx codebase-growth backfill
```

That adds a snapshot for every commit before your first one that changed what the config measures, read straight from Git, with nothing checked out. It follows the main line, so a merged branch is one step. The snapshots are staged with the page, for you to review and commit; the ones you already have stay as they are.

It measures by today's config: commits from when the code lived in another folder have nothing to measure, and it tells you how many there are. Each snapshot keeps the name of its commit, which a later rebase leaves out of date.

## Show it in your README

Every render also draws `stats/general/graph.svg`, a still picture of the lines over the whole history, with and without tests, in the reader's light or dark theme. One line in your README shows it, and the hook keeps it current:

```md
![Lines over time](stats/general/graph.svg)
```

Where the README is also shown outside the repo, as on npm, give the full address instead: `https://raw.githubusercontent.com/<owner>/<repo>/HEAD/stats/general/graph.svg`.

## What it keeps in your repo

Everything goes in `stats/general/`, and all of it is meant to be committed:

- `data/` holds one JSON file per snapshot, the only source for everything else.
- `latest.md` shows the newest snapshot as tables, with the change since the one before.
- `graph.html` is the page; open it from disk, with nothing installed. Hovering a point shows its commit.
- `graph/` holds what the page loads.
- `graph.svg` is the chart for your README.
- `config.json` is yours: what to measure.

The page loads Chart.js from jsDelivr, so viewing it needs a network connection.

## Configure

`codebase-growth init` writes a first `config.json`, and never replaces one. It holds:

```json
{
  "$schema": "../../node_modules/codebase-growth/schema/config.json",
  "include": ["src", "lib/**/*.ts"],
  "exclude": ["src/generated"],
  "project": "my-project",
  "test": ["**/*.test.*", "**/*.spec.*", "src/fixture"]
}
```

Every key is optional (`include` is `src` when left out), and an unknown key is an error rather than silently ignored. `project` is the name that titles the page, by default the project's folder name; state it if your checkouts sit in folders named differently, or each render in another one renames it. Patterns are relative to the project root. A bare folder takes in everything inside it. Dotfiles and dot-folders are always left out.

The project root is the nearest folder, from where you run it upwards, that holds a `stats/general/config.json`; without one, the nearest that holds a `package.json`, which is also where `init` puts a config; without that, the root of the Git repository, which it never looks above. So a project in any language works, and so does a package inside a larger repository.

## Commands

| Command                          | What it does                                                  |
| -------------------------------- | ------------------------------------------------------------- |
| `codebase-growth init`           | Write a config that measures the folders holding code         |
| `codebase-growth`                | Take a snapshot of what is staged and render                  |
| `codebase-growth collect`        | Take a snapshot only                                          |
| `codebase-growth render`         | Render `latest.md`, the chart and the page from the snapshots |
| `codebase-growth backfill`       | Add and stage snapshots of the commits before the first one   |
| `codebase-growth check`          | Exit 1 if what's rendered doesn't match the snapshots, for CI |
| `codebase-growth drop <file>...` | Take snapshots out of the history, re-render and stage        |
| `codebase-growth pre-commit`     | The hook's step                                               |

Any of them takes `--dir <folder>` to keep the stats somewhere other than `stats/general`.

Run `npx codebase-growth render` once after upgrading: a new version can bring a new page, and `check` fails until yours matches it.

`drop` sends a snapshot to the Recycle Bin on Windows. Elsewhere it uses `git rm`, so it only takes a tracked snapshot, which Git can bring back.

## Prettier

If your project has Prettier, generated files follow your config, so regenerating them doesn't break your format check. Without it they're written as they are. Prettier is an optional peer dependency.

## Use it from code

```ts
import { collectStats, readStats, renderStats } from 'codebase-growth'

const stats = await readStats(process.cwd())
await collectStats(stats, new Date())
await renderStats(stats)
```

## Code layout

The source follows the path grammar of its author, Konstantin Golov, which makes every name derivable from where it sits, and [a test](test/name.test.ts) holds it to that:

- Every folder and file below `src/` gives a word to the name, from the general to the specific: `src/snapshot/file.ts` is `SnapshotFile`.
- A function leads with its verb, the file's own name: `src/total/subtract.ts` is `subtractTotal`.
- `(x)/y` reads "y is an x", so `latest/md/(heading)/count.ts` is a kind of heading. A plain `x/y` belongs to x.
- Each test sits beside what it tests, as `x.test.ts`.

The package's exports hide all of this from anyone only using it.

## License

[MIT](LICENSE) © Konstantin Golov
