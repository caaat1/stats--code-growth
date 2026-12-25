import type { PageGraphDataset } from '../dataset.ts'
import type { PageGraphLine } from '../line.ts'

const DASH = { gap: 3, stroke: 6 }
const FILL_OPACITY = '22'
const TENSION = 0.3

export function createPageGraphDataset({
  axis,
  color,
  isDashed = false,
  label,
  width,
}: PageGraphLine): PageGraphDataset {
  return {
    backgroundColor: `${color}${FILL_OPACITY}`,
    borderColor: color,
    ...(isDashed && { borderDash: [DASH.stroke, DASH.gap] }),
    ...(width !== undefined && { borderWidth: width }),
    cubicInterpolationMode: 'monotone',
    data: [],
    label,
    tension: TENSION,
    yAxisID: axis,
  }
}
