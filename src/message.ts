import { formatNumber } from './number/format.ts'
import type { SnapshotGrowthUnusual } from './snapshot/growth/unusual.ts'

type MessageAverage = Readonly<{
  bytePerFile: string
  bytePerLine: string
  linePerFile: string
}>

type MessageTest = Readonly<{
  byte: string
  entry: string
  file: string
  line: string
}>

type MessageTotal = Readonly<{
  byte: string
  byteAllocated: string
  byteOnDisk: string
  entry: string
  file: string
  line: string
}>

type MessageFolder = Readonly<{
  count: number
  path: string
}>

type MessageInit = Readonly<{
  include: readonly MessageFolder[]
  omitted: readonly MessageFolder[]
}>

function describeCodeFile(count: number): string {
  if (count === 1) {
    return '1 code file'
  }
  return `${String(count)} code files`
}

function describeFolder(folder: readonly MessageFolder[]): string[] {
  return folder.map(
    ({ count, path }) => `  ${path} (${describeCodeFile(count)})`
  )
}

function describeOmitted(folder: readonly MessageFolder[]): string[] {
  if (folder.length === 0) {
    return []
  }
  return ['', 'It leaves out:', ...describeFolder(folder)]
}

type MessageBackfill = Readonly<{
  commit: readonly string[]
  earlier: number
}>

function describeEarlier(count: number): string[] {
  if (count === 0) {
    return []
  }
  return [
    `Earlier commits, holding nothing the config measures: ${String(count)}.`,
  ]
}

export const message = {
  drift: {
    graphDataAt: (label: string): string =>
      `graph/data.js differs from data/ at ${label}`,
    graphDataCount: (written: number, expected: number): string =>
      `graph/data.js holds ${String(written)} snapshot(s), ` +
      `data/ ${String(expected)}`,
    graphDataProject: (project: string): string =>
      `graph/data.js does not name the project ${project}`,
    graphDataScope: (scope: string): string =>
      `graph/data.js does not name the scope ${scope}`,
    graphSvg: 'graph.svg differs from the snapshots in data/',
    latestMd: 'latest.md differs from the newest snapshot in data/',
    page: (file: string): string => `${file} differs from this version's page`,
  },
  graph: {
    line: 'lines',
    subtitle: (count: number): string => {
      if (count === 1) {
        return '1 snapshot'
      }
      return `${String(count)} snapshots, evenly spaced`
    },
    title: (project: string): string => `${project}: lines over time`,
    withTest: 'with tests',
    withoutTest: 'without tests',
  },
  output: {
    backfillDone: ({ commit, earlier }: MessageBackfill): string => {
      const [first] = commit
      if (first === undefined) {
        return (
          'Nothing to fill: no commit before the first snapshot changed ' +
          'what the config measures.'
        )
      }
      return [
        `Snapshots added: ${String(commit.length)}, starting at ${first}.`,
        ...describeEarlier(earlier),
        'They are staged with the page: review them, then commit.',
      ].join('\n')
    },
    checkMatching: 'The page, the chart and latest.md match the snapshots.',
    checkRemedy: 'Run codebase-growth render to regenerate them.',
    initDone: (config: string, { include, omitted }: MessageInit): string =>
      [
        `Wrote ${config}`,
        '',
        'It measures everything in:',
        ...describeFolder(include),
        ...describeOmitted(omitted),
        '',
        'Correct the list there if needed. Then stage your files and run ' +
          'codebase-growth.',
      ].join('\n'),
    renderDone: (count: number, page: string): string =>
      `Rendered latest.md, the chart and the page from ${String(count)} ` +
      'snapshot(s); ' +
      `open or reload ${page}`,
    renderEmpty: (folder: string): string =>
      `No snapshots in ${folder} yet: nothing to render; take one first.`,
    statsSkipped: (detail: string): string => `Stats skipped: ${detail}`,
    usage: (): string =>
      [
        'Usage: codebase-growth [command] [--dir <folder>]',
        '',
        'Commands:',
        '  init                Write a config that measures the ' +
          'folders holding code',
        '  run                 Take a snapshot of what is staged ' +
          'and render (the default)',
        '  collect             Take a snapshot only',
        '  backfill            Add snapshots of the commits before ' +
          'the first one',
        '  render              Render latest.md, the chart and the page ' +
          'from the snapshots',
        "  check               Report whether what's rendered " +
          'matches the snapshots',
        '  drop <snapshot>...  Take snapshots out of the history ' +
          'and re-render',
        "  pre-commit          The Git hook's step: snapshot and " +
          'stage, never blocking',
        '',
        'Options:',
        '  --dir <folder>      The stats folder, from the project ' +
          'root (default: stats/general)',
        '  -h, --help          Show this',
        '  -v, --version       Show the version',
        '',
      ].join('\n'),
  },
  preCommit: {
    growthUnusual: ({ line, typical }: SnapshotGrowthUnusual): string =>
      `This commit adds ${formatNumber(line)} lines; ` +
      `a typical one here adds ${formatNumber(typical)}.`,
    nothingStaged:
      'No staged measured or snapshot changes: stats snapshot skipped.',
    rendered: 'Stats re-rendered from the staged snapshots.',
    snapshotTaken: 'Stats snapshot taken and staged.',
    snapshotUnstaged: (data: string): string =>
      `Stats skipped: stage or restore the snapshot changes in ${data} first.`,
  },
  problem: {
    argumentExtra: (command: string, extra: string): string =>
      `${command} takes no arguments: ${extra}`,
    commandUnknown: (command: string): string => `Unknown command: ${command}`,
    configExisting: (path: string): string =>
      `${path} exists already: edit it, or remove it first.`,
    configKeyUnknown: (path: string, key: string, known: string): string =>
      `${path}: unknown key "${key}"; it takes ${known}`,
    configMissing: (path: string): string =>
      `No config at ${path}: codebase-growth init writes one.`,
    configNotJson: (path: string, detail: string): string =>
      `${path} is not valid JSON: ${detail}`,
    configNotList: (path: string, key: string): string =>
      `${path}: "${key}" must be a list of strings`,
    configNotObject: (path: string): string => `${path} must hold an object`,
    configNotString: (path: string, key: string): string =>
      `${path}: "${key}" must be a string`,
    dropEmpty: 'drop names the snapshots to drop',
    fileUnreadable: (path: string, detail: string): string =>
      `${path} can't be read: ${detail}`,
    fileUntracked: (path: string): string =>
      `${path} is not tracked by git, so removing it couldn't be undone: ` +
      'remove it yourself.',
    historyShallow:
      'This clone lacks its older commits: run git fetch --unshallow first.',
    includeEmpty: (include: string, root: string): string =>
      `Git holds no files matching include ${include} under ${root}: ` +
      "stage them with git add, or check the config's include.",
    packageJsonMissing: (start: string): string =>
      `No package.json found above ${start}`,
    packageVersionMissing: (path: string): string =>
      `${path} states no version`,
    prettierUnknown: "The project's Prettier has no format function",
    processFailed: (command: string, detail: string): string =>
      `Command failed: ${command}\n${detail}`,
    projectRootMissing: (start: string): string =>
      `No package.json and no Git repository found above ${start}`,
    snapshotMalformed: (path: string): string => `${path} is not a snapshot`,
    snapshotUnknown: (path: string): string => `No such snapshot: ${path}`,
    snapshotUnstaged: (data: string): string =>
      `Stage or restore the snapshot changes in ${data} first.`,
    suggestionEmpty: (root: string, config: string): string =>
      `Found no folder to suggest under ${root}: write ${config} yourself.`,
  },
  report: {
    average: ({
      bytePerFile,
      bytePerLine,
      linePerFile,
    }: MessageAverage): string => `average
    byte/line ${bytePerLine},
    byte/file ${bytePerFile},
    line/file ${linePerFile}`,
    heading: (project: string): string => `${project} stats`,
    test: ({ byte, entry, file, line }: MessageTest): string => `of which tests
    byte ${byte},
    line ${line},
    file ${file},
    entry ${entry}`,
    total: ({
      byte,
      byteAllocated,
      byteOnDisk,
      entry,
      file,
      line,
    }: MessageTotal): string => `total
    byte ${byte},
    byte allocated (nominal 4 KiB) ${byteAllocated},
    byte on this disk ${byteOnDisk} (this checkout only, never stored),
    line ${line},
    file ${file},
    entry ${entry}`,
  },
} as const
