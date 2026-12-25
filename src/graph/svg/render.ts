import { message } from '../../message.ts'
import type { SnapshotFile } from '../../snapshot/file.ts'
import { renderXmlElement } from '../../xml/element/render.ts'
import { escapeXmlText } from '../../xml/text/escape.ts'

import { renderGraphSvgAxis } from './axis/render.ts'
import { graphSvgFrame } from './frame.ts'
import { positionGraphSvgLabel } from './label/position.ts'
import { createGraphSvgLineList } from './line/list/create.ts'
import { renderGraphSvgLine } from './line/render.ts'
import type { GraphSvgLine } from './line.ts'
import { createGraphSvgScale } from './scale/create.ts'
import type { GraphSvgScale } from './scale.ts'
import { graphSvgStyle } from './style.ts'

const CORNER_RADIUS = 6
const HEADING_LEFT = 16
const SUBTITLE_TOP = 44
const TITLE_TOP = 26

const { length: DATE_LENGTH } = 'YYYY-MM-DD'

function renderHeading(title: string, count: number): string[] {
  return [
    renderXmlElement(
      'text',
      [
        ['class', 'title'],
        ['x', HEADING_LEFT],
        ['y', TITLE_TOP],
      ],
      title
    ),
    renderXmlElement(
      'text',
      [
        ['x', HEADING_LEFT],
        ['y', SUBTITLE_TOP],
      ],
      message.graph.subtitle(count)
    ),
  ]
}

function renderLine(
  line: readonly GraphSvgLine[],
  scale: GraphSvgScale
): string[] {
  const label = positionGraphSvgLabel(
    line.map(({ value }) => scale.readY(value.at(-1) ?? 0))
  )
  return line.map((each, index) =>
    renderGraphSvgLine(each, scale, label.at(index) ?? 0)
  )
}

function renderSurface(): string {
  return renderXmlElement('rect', [
    ['class', 'surface'],
    ['width', '100%'],
    ['height', '100%'],
    ['rx', CORNER_RADIUS],
  ])
}

export function renderGraphSvg(
  project: string,
  snapshotFile: readonly SnapshotFile[]
): string {
  const { height, width } = graphSvgFrame
  const snapshot = snapshotFile.map((each) => each.snapshot)
  const scale = createGraphSvgScale(snapshot.map(({ total }) => total.line))
  const date = snapshotFile.map((each) => each.filename.slice(0, DATE_LENGTH))
  const title = escapeXmlText(message.graph.title(project))
  const part = [
    renderXmlElement('title', [], title),
    renderXmlElement('style', [], graphSvgStyle),
    renderSurface(),
    ...renderHeading(title, snapshotFile.length),
    ...renderGraphSvgAxis(date, scale),
    ...renderLine(createGraphSvgLineList(snapshot), scale),
  ]
  const image = renderXmlElement(
    'svg',
    [
      ['xmlns', 'http://www.w3.org/2000/svg'],
      ['viewBox', `0 0 ${String(width)} ${String(height)}`],
      ['width', width],
      ['height', height],
      ['role', 'img'],
    ],
    `\n${part.join('\n')}\n`
  )
  return `${image}\n`
}
