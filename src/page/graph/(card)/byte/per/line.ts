import { messagePage } from '../../../../../message/page.ts'
import { ratioDecimal } from '../../../../../ratio/decimal.ts'
import type { PageGraphCard } from '../../../card.ts'
import { pageGraphColor } from '../../../color.ts'
import { pageGraphLineWidth } from '../../../line/width.ts'

export const pageGraphCardBytePerLine: PageGraphCard = {
  axis: [
    {
      color: pageGraphColor.bytePerLine,
      hasGrid: true,
      id: 'y',
      position: 'left',
      text: messagePage.axis.bytePerLine,
    },
  ],
  canvas: '#c3',
  decimals: ratioDecimal.bytePerLine,
  line: [
    {
      axis: 'y',
      color: pageGraphColor.bytePerLine,
      label: messagePage.axis.bytePerLine,
      read: ({ bytePerLine }) => bytePerLine,
      width: pageGraphLineWidth.file,
    },
  ],
}
