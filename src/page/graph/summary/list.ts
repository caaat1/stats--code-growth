import { messagePage } from '../../../message/page.ts'
import { ratioDecimal } from '../../../ratio/decimal.ts'
import type { PageGraphSummary } from '../summary.ts'

export const pageGraphSummaryList: readonly PageGraphSummary[] = [
  {
    body: '#summaryCount',
    row: [
      {
        decimals: 0,
        label: messagePage.summary.byte,
        read: ({ byte }) => byte,
      },
      {
        decimals: 0,
        label: messagePage.summary.byteAllocated,
        read: ({ byteAllocated }) => byteAllocated,
      },
      {
        decimals: 0,
        label: messagePage.summary.line,
        read: ({ line }) => line,
      },
      {
        decimals: 0,
        label: messagePage.summary.file,
        read: ({ file }) => file,
      },
      {
        decimals: 0,
        label: messagePage.summary.entry,
        read: ({ entry }) => entry,
      },
    ],
  },
  {
    body: '#summaryBytePerFile',
    row: [
      {
        decimals: ratioDecimal.byte,
        label: messagePage.summary.bytePerFile,
        read: ({ bytePerFile }) => bytePerFile,
      },
      {
        decimals: ratioDecimal.byte,
        label: messagePage.summary.bytePerEntry,
        read: ({ bytePerEntry }) => bytePerEntry,
      },
    ],
  },
  {
    body: '#summaryLinePerFile',
    row: [
      {
        decimals: ratioDecimal.line,
        label: messagePage.summary.linePerFile,
        read: ({ linePerFile }) => linePerFile,
      },
      {
        decimals: ratioDecimal.line,
        label: messagePage.summary.linePerEntry,
        read: ({ linePerEntry }) => linePerEntry,
      },
    ],
  },
  {
    body: '#summaryBytePerLine',
    row: [
      {
        decimals: ratioDecimal.bytePerLine,
        label: messagePage.summary.bytePerLine,
        read: ({ bytePerLine }) => bytePerLine,
      },
    ],
  },
]
