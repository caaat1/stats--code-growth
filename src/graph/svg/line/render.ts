import { formatNumber } from '../../../number/format.ts'
import { renderXmlElement } from '../../../xml/element/render.ts'
import { graphSvgFrame } from '../frame.ts'
import type { GraphSvgLine } from '../line.ts'
import type { GraphSvgScale } from '../scale.ts'

import { renderGraphSvgLinePath } from './path/render.ts'

const BASELINE_DROP = 4
const DOT_RADIUS = 5
const KEY_GAP = 14
const KEY_LENGTH = 12
const TEXT_GAP = 6

function renderArea(
  { key }: GraphSvgLine,
  path: string,
  { readX }: GraphSvgScale
): string[] {
  if (key !== 'all') {
    return []
  }
  const { bottom, right } = graphSvgFrame
  const base = String(bottom)
  const closed = `${path}L${String(right)} ${base}L${String(readX(0))} ${base}Z`
  return [
    renderXmlElement('path', [
      ['class', 'area'],
      ['d', closed],
    ]),
  ]
}

function renderLabel(
  { name }: GraphSvgLine,
  last: number,
  position: number
): string[] {
  const start = graphSvgFrame.right + KEY_GAP
  const end = start + KEY_LENGTH
  return [
    renderXmlElement('path', [
      ['class', 'key'],
      ['d', `M${String(start)} ${String(position)}H${String(end)}`],
    ]),
    renderXmlElement(
      'text',
      [
        ['x', end + TEXT_GAP],
        ['y', position + BASELINE_DROP],
      ],
      renderXmlElement('tspan', [['class', 'value']], formatNumber(last)),
      ` ${name}`
    ),
  ]
}

export function renderGraphSvgLine(
  line: GraphSvgLine,
  scale: GraphSvgScale,
  labelPosition: number
): string {
  const { key, value } = line
  const last = value.at(-1) ?? 0
  const path = renderGraphSvgLinePath(value, scale)
  const part = [
    ...renderArea(line, path, scale),
    renderXmlElement('path', [
      ['class', 'line'],
      ['d', path],
    ]),
    renderXmlElement('circle', [
      ['class', 'dot'],
      ['cx', graphSvgFrame.right],
      ['cy', scale.readY(last)],
      ['r', DOT_RADIUS],
    ]),
    ...renderLabel(line, last, labelPosition),
  ]
  return renderXmlElement('g', [['class', key]], `\n${part.join('\n')}\n`)
}
