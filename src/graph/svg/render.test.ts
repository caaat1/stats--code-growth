import assert from 'node:assert/strict'
import { test } from 'node:test'

import { JSDOM } from 'jsdom'

import { message } from '../../message.ts'
import type { SnapshotFile } from '../../snapshot/file.ts'

import { renderGraphSvg } from './render.ts'

function createSnapshotFile(
  filename: string,
  line: number,
  testLine?: number
): SnapshotFile {
  return {
    filename: `${filename}.json`,
    snapshot: {
      ...(testLine !== undefined && {
        test: { byte: 1, file: 1, line: testLine },
      }),
      total: { byte: 1, file: 1, line },
    },
  }
}

type Image = Readonly<{
  codePath: string | undefined
  labelTop: readonly number[]
  lineCount: number
  text: readonly string[]
}>

function readImage(
  project: string,
  snapshotFile: readonly SnapshotFile[]
): Image {
  const source = renderGraphSvg(project, snapshotFile)
  const { window } = new JSDOM(source, { contentType: 'image/svg+xml' })
  const { document } = window
  return {
    codePath: document
      .querySelector(':scope .code .line')
      ?.getAttribute('d')
      ?.toString(),
    labelTop: [...document.querySelectorAll(':scope g > text')].map((each) =>
      Number(each.getAttribute('y'))
    ),
    lineCount: document.querySelectorAll('.line').length,
    text: [...document.querySelectorAll('text')].map(
      (each) => each.textContent
    ),
  }
}

await test('renderGraphSvg names the project, whatever characters it holds', () => {
  const { text } = readImage('a <b> & "c"', [
    createSnapshotFile('2026-11-01T10-00-00', 10),
  ])
  assert.ok(text.includes(message.graph.title('a <b> & "c"')))
})

await test('renderGraphSvg states the newest count with and without tests', () => {
  const image = readImage('some-project', [
    createSnapshotFile('2026-11-01T10-00-00', 1000, 100),
    createSnapshotFile('2026-11-02T10-00-00', 7101, 2746),
  ])
  assert.ok(image.text.includes(`7,101 ${message.graph.withTest}`))
  assert.ok(image.text.includes(`4,355 ${message.graph.withoutTest}`))
})

await test('renderGraphSvg draws one line where the tests are not told apart', () => {
  const image = readImage('some-project', [
    createSnapshotFile('2026-11-01T10-00-00', 10),
    createSnapshotFile('2026-11-02T10-00-00', 20),
  ])
  assert.equal(image.lineCount, 1)
  assert.ok(image.text.includes(`20 ${message.graph.line}`))
})

await test('renderGraphSvg starts the line without tests at the first snapshot that knows it', () => {
  const image = readImage('some-project', [
    createSnapshotFile('2026-11-01T10-00-00', 10),
    createSnapshotFile('2026-11-02T10-00-00', 10, 5),
    createSnapshotFile('2026-11-03T10-00-00', 10, 0),
  ])
  assert.equal(image.codePath, 'M320 150L584 64')
})

await test('renderGraphSvg writes each date once, where it starts', () => {
  const image = readImage('some-project', [
    createSnapshotFile('2026-11-01T10-00-00', 10),
    createSnapshotFile('2026-11-01T11-00-00', 20),
    createSnapshotFile('2026-11-02T10-00-00', 30),
  ])
  assert.deepEqual(
    image.text.filter((each) => each.startsWith('2026')),
    ['2026-11-01', '2026-11-02']
  )
})

await test('renderGraphSvg keeps the two labels apart where the lines meet', () => {
  const image = readImage('some-project', [
    createSnapshotFile('2026-11-01T10-00-00', 1000, 1),
  ])
  assert.equal(image.labelTop.length, 2)
  assert.ok((image.labelTop.at(1) ?? 0) - (image.labelTop.at(0) ?? 0) >= 18)
})

await test('renderGraphSvg draws a project without a single line', () => {
  const source = renderGraphSvg('empty', [
    createSnapshotFile('2026-11-01T10-00-00', 0, 0),
  ])
  assert.doesNotMatch(source, /Infinity|NaN|undefined/v)
})
