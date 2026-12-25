export const messagePage = {
  axis: {
    byte: 'bytes',
    bytePerEntry: 'bytes/entry',
    bytePerFile: 'bytes/file',
    bytePerLine: 'bytes/line',
    entry: 'entries',
    file: 'files',
    line: 'lines',
    linePerEntry: 'lines/entry',
    linePerFile: 'lines/file',
  },
  line: {
    byteAllocated: 'bytes allocated (nominal 4 KiB)',
  },
  problem: {
    elementMissing: (selector: string): string => `The page has no ${selector}`,
  },
  summary: {
    byte: 'byte',
    byteAllocated: 'byte allocated (nominal 4 KiB)',
    bytePerEntry: 'byte / entry',
    bytePerFile: 'byte / file',
    bytePerLine: 'byte / line',
    entry: 'entry',
    file: 'file',
    line: 'line',
    linePerEntry: 'line / entry',
    linePerFile: 'line / file',
  },
  title: (project: string): string => `${project} stats`,
  tooltip: {
    commitMissing: 'not committed yet',
  },
  top: {
    dataMissing: 'no data yet',
  },
} as const
