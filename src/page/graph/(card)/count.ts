import { messagePage } from '../../../message/page.ts'
import type { PageGraphCard } from '../card.ts'
import { pageGraphColor } from '../color.ts'
import { pageGraphLineWidth } from '../line/width.ts'

export const pageGraphCardCount: PageGraphCard = {
  axis: [
    {
      color: pageGraphColor.file,
      hasGrid: true,
      id: 'y',
      position: 'left',
      text: messagePage.axis.file,
    },
    {
      color: pageGraphColor.entry,
      hasGrid: false,
      id: 'y3',
      position: 'left',
      text: messagePage.axis.entry,
    },
    {
      color: pageGraphColor.line,
      hasGrid: false,
      id: 'y1',
      position: 'right',
      text: messagePage.axis.line,
    },
    {
      color: pageGraphColor.byte,
      hasGrid: false,
      id: 'y2',
      position: 'right',
      text: messagePage.axis.byte,
    },
  ],
  canvas: '#c0',
  decimals: 0,
  line: [
    {
      axis: 'y',
      color: pageGraphColor.file,
      label: messagePage.axis.file,
      read: ({ file }) => file,
      width: pageGraphLineWidth.file,
    },
    {
      axis: 'y3',
      color: pageGraphColor.entry,
      label: messagePage.axis.entry,
      read: ({ entry }) => entry,
      width: pageGraphLineWidth.entry,
    },
    {
      axis: 'y1',
      color: pageGraphColor.line,
      label: messagePage.axis.line,
      read: ({ line }) => line,
    },
    {
      axis: 'y2',
      color: pageGraphColor.byte,
      label: messagePage.axis.byte,
      read: ({ byte }) => byte,
    },
    {
      axis: 'y2',
      color: pageGraphColor.byte,
      isDashed: true,
      label: messagePage.line.byteAllocated,
      read: ({ byteAllocated }) => byteAllocated,
    },
  ],
}
