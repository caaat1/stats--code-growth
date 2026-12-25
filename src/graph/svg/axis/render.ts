import { renderXmlElement } from '../../../xml/element/render.ts'
import { graphSvgFrame } from '../frame.ts'
import type { GraphSvgScale } from '../scale.ts'

const BASELINE_DROP = 4
const COMPACT_FROM = 10_000
const DATE_COUNT = 5
const DATE_DROP = 20
const TEXT_GAP = 8

function formatTick(tick: number, max: number): string {
  if (max < COMPACT_FROM) {
    return tick.toLocaleString('en-US')
  }
  return tick.toLocaleString('en-US', {
    maximumFractionDigits: 1,
    notation: 'compact',
  })
}

function renderTick({ readY, tick }: GraphSvgScale): string[] {
  const { left, right } = graphSvgFrame
  const max = tick.at(-1) ?? 0
  return tick.flatMap((each) => {
    const position = readY(each)
    return [
      renderXmlElement('path', [
        ['class', 'grid'],
        ['d', `M${String(left)} ${String(position)}H${String(right)}`],
      ]),
      renderXmlElement(
        'text',
        [
          ['x', left - TEXT_GAP],
          ['y', position + BASELINE_DROP],
          ['text-anchor', 'end'],
        ],
        formatTick(each, max)
      ),
    ]
  })
}

function pickIndex(count: number): number[] {
  const step = (count - 1) / (DATE_COUNT - 1)
  const picked = Array.from({ length: DATE_COUNT })
    .keys()
    .map((index) => Math.round(index * step))
  return [...new Set(picked)]
}

function renderDate(
  date: readonly string[],
  { readX }: GraphSvgScale
): string[] {
  const seen = new Map(
    pickIndex(date.length)
      .toReversed()
      .map((index) => [date.at(index) ?? '', index])
  )
  return seen
    .entries()
    .map(([each, index]) =>
      renderXmlElement(
        'text',
        [
          ['x', readX(index)],
          ['y', graphSvgFrame.bottom + DATE_DROP],
          ['text-anchor', 'middle'],
        ],
        each
      )
    )
    .toArray()
    .toReversed()
}

export function renderGraphSvgAxis(
  date: readonly string[],
  scale: GraphSvgScale
): string[] {
  return [...renderTick(scale), ...renderDate(date, scale)]
}
