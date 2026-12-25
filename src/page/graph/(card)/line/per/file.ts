import { messagePage } from '../../../../../message/page.ts'
import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import type { PageGraphCard } from '../../../card.ts'
import { pageGraphColor } from '../../../color.ts'
import { pageGraphLineWidth } from '../../../line/width.ts'

export const pageGraphCardLinePerFile: PageGraphCard = {
  axis: [
    {
      color: pageGraphColor.line,
      hasGrid: false,
      id: 'y',
      position: 'right',
      text: messagePage.axis.linePerFile,
    },
    {
      color: pageGraphColor.entry,
      hasGrid: true,
      id: 'y1',
      position: 'left',
      text: messagePage.axis.linePerEntry,
    },
  ],
  canvas: '#c2',
  decimals: ratioDecimal.line,
  line: [
    {
      axis: 'y1',
      color: pageGraphColor.entry,
      label: messagePage.axis.linePerEntry,
      read: ({ linePerEntry }) => linePerEntry,
      width: pageGraphLineWidth.entry,
    },
    {
      axis: 'y',
      color: pageGraphColor.line,
      label: messagePage.axis.linePerFile,
      read: ({ linePerFile }) => linePerFile,
      width: pageGraphLineWidth.file,
    },
  ],
}
