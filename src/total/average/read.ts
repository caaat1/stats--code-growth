import { ratioDecimal } from '../../ratio/decimal.ts'
import { divideRatio } from '../../ratio/divide.ts'
import type { Total } from '../../total.ts'
import type { TotalAverage } from '../average.ts'

export function readTotalAverage(total: Total): TotalAverage {
  return {
    byte: {
      per: {
        file: divideRatio(total.byte, total.file, ratioDecimal.byte),
        line: divideRatio(total.byte, total.line, ratioDecimal.bytePerLine),
      },
    },
    line: {
      per: {
        file: divideRatio(total.line, total.file, ratioDecimal.line),
      },
    },
  }
}
