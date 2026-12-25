import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { test } from 'node:test'

import { type DOMWindow, JSDOM } from 'jsdom'

import { generateGraphData } from '../../src/graph/data/generate.ts'
import { createGraphEntryList } from '../../src/graph/entry/list/create.ts'
import { findPageDirectory } from '../../src/page/directory/find.ts'
import type { SnapshotFile } from '../../src/snapshot/file.ts'

const CHART_STUB = `
class Chart {
  static instances = {}
  static defaults = { interaction: {} }
  static register() {}
  static getChart() {}
  constructor(canvas, config) {
    this.canvas = canvas
    this.data = config.data
    this.options = config.options
    this.scales = {}
    Chart.instances[canvas.id] = this
  }
  update() {}
  draw() {}
}
window.Chart = Chart
`

const pageDirectory = await findPageDirectory()
const html = await readFile(nodePath.join(pageDirectory, 'graph.html'), 'utf8')
const script = await readFile(
  nodePath.join(pageDirectory, 'graph', 'script.js'),
  'utf8'
)

const tally = {
  newer: {
    test: { byte: 20, byteAllocated: 4096, directory: 0, file: 1, line: 4 },
    total: { byte: 300, byteAllocated: 8192, directory: 1, file: 3, line: 30 },
  },
  older: {
    test: { byte: 10, byteAllocated: 4096, directory: 0, file: 1, line: 2 },
    total: { byte: 100, byteAllocated: 8192, directory: 1, file: 2, line: 10 },
  },
}

const snapshotFile: readonly SnapshotFile[] = [
  { filename: '2026-09-27T15-12-31.json', snapshot: tally.older },
  { filename: '2026-09-28T16-30-00.json', snapshot: tally.newer },
]

type Page = Readonly<{
  input: HTMLInputElement
  readSummaryCount: () => string[][]
  window: DOMWindow
}>

function loadPage(
  file: readonly SnapshotFile[] = snapshotFile,
  stored?: string
): Page {
  const { window } = new JSDOM(html, {
    runScripts: 'outside-only',
    url: 'http://localhost/',
  })
  if (stored !== undefined) {
    window.localStorage.setItem('codebase-growth:some-project:test', stored)
  }
  window.eval(
    [
      CHART_STUB,
      generateGraphData(createGraphEntryList(file), 'some-project', 'src, lib'),
      script,
    ].join('\n')
  )
  const { document } = window
  const input = document.querySelector('#test')
  assert.ok(input instanceof window.HTMLInputElement)
  return {
    input,
    readSummaryCount: () =>
      [...document.querySelectorAll('#summaryCount tr')].map((row) =>
        [...row.querySelectorAll('td')].map((cell) => cell.textContent)
      ),
    window,
  }
}

await test('the page names the project, the scope and the newest snapshot', () => {
  const {
    window: { document },
  } = loadPage()
  assert.equal(document.title, 'some-project stats')
  assert.equal(document.querySelector('#project')?.textContent, 'some-project')
  assert.equal(document.querySelector('#scope')?.textContent, 'src, lib')
  assert.equal(document.querySelector('#asOf')?.textContent, '09/28 16:30')
})

await test('the page carries a favicon of its own, inline so its base href leaves it alone', () => {
  const { window } = loadPage()
  const href =
    window.document.querySelector('link[rel="icon"]')?.getAttribute('href') ??
    ''
  const prefix = 'data:image/svg+xml,'
  assert.ok(href.startsWith(prefix), href)
  const parser = new window.DOMParser()
  const svg = parser.parseFromString(
    decodeURIComponent(href.slice(prefix.length)),
    'image/svg+xml'
  )
  assert.equal(svg.documentElement.tagName, 'svg')
  assert.equal(svg.querySelectorAll('parsererror').length, 0)
  assert.ok(svg.querySelectorAll('path').length > 0)
})

await test('the summary shows the newest values with their trends, the tests in', () => {
  const { input, readSummaryCount } = loadPage()
  assert.equal(input.checked, true)
  assert.deepEqual(readSummaryCount().at(0), ['byte', '300', '+200 ▲'])
})

await test('unchecking the box leaves the tests out, and remembers it per project', () => {
  const { input, readSummaryCount, window } = loadPage()
  input.checked = false
  input.dispatchEvent(new window.Event('change'))
  assert.deepEqual(readSummaryCount().at(0), ['byte', '280', '+190 ▲'])
  assert.equal(
    window.localStorage.getItem('codebase-growth:some-project:test'),
    'excluded'
  )
  const byte: unknown = window.eval(
    "JSON.stringify(Chart.instances.c0.data.datasets.find(({ label }) => label === 'bytes').data)"
  )
  assert.equal(byte, '[90,280]')
})

await test('a stored pick starts the page with the tests out', () => {
  const { input, readSummaryCount } = loadPage(snapshotFile, 'excluded')
  assert.equal(input.checked, false)
  assert.deepEqual(readSummaryCount().at(0), ['byte', '280', '+190 ▲'])
})

await test('the box is disabled while no snapshot tallies its tests apart', () => {
  const { input } = loadPage([
    {
      filename: '2026-09-27T15-12-31.json',
      snapshot: { total: { byte: 100, file: 2, line: 10 } },
    },
  ])
  assert.equal(input.disabled, true)
  assert.equal(input.checked, true)
})

await test('a page with no snapshots says so', () => {
  const {
    window: { document },
  } = loadPage([])
  assert.equal(document.querySelector('#asOf')?.textContent, 'no data yet')
})
