import { messagePage } from '../../../message/page.ts'
import type { PageGraphAxis } from '../axis.ts'
import type { PageGraphCard } from '../card.ts'
import { pageGraphColor } from '../color.ts'
import type { PageGraphOption } from '../option.ts'
import type { PageGraphRange } from '../range.ts'
import type { PageGraphView } from '../view.ts'

type PluginOption = NonNullable<PageGraphOption['plugins']>
type Scale = NonNullable<NonNullable<PageGraphOption['scales']>[string]>

const FONT = { family: 'monospace', size: 10 }
const FONT_LEGEND = { family: 'monospace', size: 11 }
const LABEL_ROTATION = 45

function createGrid(hasGrid: boolean): NonNullable<Scale['grid']> {
  if (hasGrid) {
    return { color: pageGraphColor.grid }
  }
  return { drawOnChartArea: false }
}

function createScaleTime(): Scale {
  return {
    grid: createGrid(true),
    ticks: {
      color: pageGraphColor.tick,
      font: FONT,
      maxRotation: LABEL_ROTATION,
    },
  }
}

function createScale(
  { color, hasGrid, id, position, text }: PageGraphAxis,
  decimals: number,
  range: readonly PageGraphRange[]
): Scale {
  const frozen = range.find(({ axis }) => axis === id)
  return {
    ...(frozen !== undefined && { max: frozen.max, min: frozen.min }),
    grid: createGrid(hasGrid),
    position,
    ticks: {
      color,
      font: FONT,
      format: {
        maximumFractionDigits: decimals,
        minimumFractionDigits: decimals,
      },
      precision: decimals,
    },
    title: { color, display: true, font: { size: FONT.size }, text },
  }
}

function createPlugin({ entry }: PageGraphView): PluginOption {
  type Point = Readonly<{ dataIndex: number }>
  function readCommit(point: readonly Point[]): string {
    const commit = point.map(({ dataIndex }) => entry.at(dataIndex)?.commit)
    return commit.at(0) ?? messagePage.tooltip.commitMissing
  }
  return {
    legend: { labels: { color: pageGraphColor.legend, font: FONT_LEGEND } },
    tooltip: {
      callbacks: { footer: readCommit },
      footerFont: { family: FONT.family, weight: 'normal' },
    },
  }
}

export function createPageGraphOption(
  { axis, decimals }: PageGraphCard,
  view: PageGraphView,
  range: readonly PageGraphRange[] = []
): PageGraphOption {
  type HoverElement = Readonly<{ index: number }>
  type Hover = readonly [event: unknown, element: readonly HoverElement[]]
  function showNeedle(...[, element]: Hover): undefined {
    view.needle.show(element.at(0)?.index)
  }
  return {
    animation: false,
    ...(range.length > 0 && { events: [] }),
    interaction: { intersect: true, mode: 'index' },
    onHover: showNeedle,
    plugins: createPlugin(view),
    responsive: true,
    scales: Object.fromEntries([
      ['x', createScaleTime()],
      ...axis.map((each): [string, Scale] => [
        each.id,
        createScale(each, decimals, range),
      ]),
    ]),
  }
}
