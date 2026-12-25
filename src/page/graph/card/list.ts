import { pageGraphCardBytePerFile } from '../(card)/byte/per/file.ts'
import { pageGraphCardBytePerLine } from '../(card)/byte/per/line.ts'
import { pageGraphCardCount } from '../(card)/count.ts'
import { pageGraphCardLinePerFile } from '../(card)/line/per/file.ts'
import type { PageGraphCard } from '../card.ts'

export const pageGraphCardList: readonly PageGraphCard[] = [
  pageGraphCardCount,
  pageGraphCardBytePerFile,
  pageGraphCardLinePerFile,
  pageGraphCardBytePerLine,
]
