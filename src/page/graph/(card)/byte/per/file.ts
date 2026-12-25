import { messagePage } from '../../../../../message/page.ts'
import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import type { PageGraphCard } from '../../../card.ts'
import { pageGraphColor } from '../../../color.ts'
import { pageGraphLineWidth } from '../../../line/width.ts'

export const pageGraphCardBytePerFile: PageGraphCard = {
  axis: [
    {
      color: pageGraphColor.byte,
      hasGrid: false,
      id: 'y',
      position: 'right',
      text: messagePage.axis.bytePerFile,
    },
    {
      color: pageGraphColor.entry,
      hasGrid: true,
      id: 'y1',
      position: 'left',
      text: messagePage.axis.bytePerEntry,
    },
  ],
  canvas: '#c1',
  decimals: ratioDecimal.byte,
  line: [
    {
      axis: 'y1',
      color: pageGraphColor.entry,
      label: messagePage.axis.bytePerEntry,
      read: ({ bytePerEntry }) => bytePerEntry,
      width: pageGraphLineWidth.entry,
    },
    {
      axis: 'y',
      color: pageGraphColor.byte,
      label: messagePage.axis.bytePerFile,
      read: ({ bytePerFile }) => bytePerFile,
      width: pageGraphLineWidth.file,
    },
  ],
}
