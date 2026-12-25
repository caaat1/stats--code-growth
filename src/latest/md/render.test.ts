import assert from 'node:assert/strict'
import { test } from 'node:test'

import type { Snapshot } from '../../snapshot.ts'

import { renderLatestMd } from './render.ts'

const snapshot: Snapshot = {
  total: { byte: 85_945, file: 120, line: 2049 },
}

const snapshotWithDirectory: Snapshot = {
  total: { ...snapshot.total, directory: 30 },
}

const snapshotWithTest: Snapshot = {
  test: { byte: 945, byteAllocated: 8192, directory: 0, file: 20, line: 49 },
  total: {
    byte: 85_945,
    byteAllocated: 491_520,
    directory: 30,
    file: 120,
    line: 2049,
  },
}

function readMdTableCell(md: string, heading: string): string[][] {
  const block = md.split('\n\n')
  return (block.at(block.indexOf(heading) + 1) ?? '')
    .split('\n')
    .filter((row, index) => row !== '' && index !== 1)
    .map((row) =>
      row
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim())
    )
}

await test('renderLatestMd lays out one table per chart pane', () => {
  assert.equal(
    renderLatestMd('some-project', snapshot),
    `${[
      '# some-project stats',
      '## files · entries · lines · bytes',
      [
        '| unit |  count |',
        '| ---- | -----: |',
        '| byte | 85,945 |',
        '| line |  2,049 |',
        '| file |    120 |',
      ].join('\n'),
      '## bytes / file',
      [
        '| ratio       | value |',
        '| ----------- | ----: |',
        '| byte / file |   716 |',
      ].join('\n'),
      '## lines / file',
      [
        '| ratio       | value |',
        '| ----------- | ----: |',
        '| line / file |  17.1 |',
      ].join('\n'),
      '## bytes / line',
      [
        '| ratio       | value |',
        '| ----------- | ----: |',
        '| byte / line |  41.9 |',
      ].join('\n'),
    ].join('\n\n')}\n`
  )
})

await test('renderLatestMd keeps the decimal of a whole line ratio', () => {
  assert.ok(
    renderLatestMd('some-project', {
      total: { byte: 1, file: 120, line: 2040 },
    }).includes('| line / file |  17.0 |\n')
  )
})

await test('renderLatestMd adds a trend column against the previous snapshot', () => {
  assert.equal(
    renderLatestMd('some-project', snapshotWithDirectory, {
      total: { byte: 85_000, file: 121, line: 2049 },
    }),
    `${[
      '# some-project stats',
      '## files · entries · lines · bytes',
      [
        '| unit  |  count |  trend |',
        '| ----- | -----: | -----: |',
        '| byte  | 85,945 | +945 ▲ |',
        '| line  |  2,049 |        |',
        '| file  |    120 |   −1 ▼ |',
        '| entry |    150 |        |',
      ].join('\n'),
      '## bytes / file',
      [
        '| ratio        | value | trend |',
        '| ------------ | ----: | ----: |',
        '| byte / file  |   716 | +14 ▲ |',
        '| byte / entry |   573 |       |',
      ].join('\n'),
      '## lines / file',
      [
        '| ratio        | value |  trend |',
        '| ------------ | ----: | -----: |',
        '| line / file  |  17.1 | +0.2 ▲ |',
        '| line / entry |  13.7 |        |',
      ].join('\n'),
      '## bytes / line',
      [
        '| ratio       | value |  trend |',
        '| ----------- | ----: | -----: |',
        '| byte / line |  41.9 | +0.4 ▲ |',
      ].join('\n'),
    ].join('\n\n')}\n`
  )
})

await test('renderLatestMd adds the entry count and per-entry ratios once directories are counted', () => {
  const rendered = renderLatestMd('some-project', snapshotWithDirectory)
  const total = rendered.split('## bytes / file', 1).at(0) ?? ''
  assert.ok(total.includes('| file  |    120 |'))
  assert.ok(total.includes('| entry |    150 |'))
  assert.ok(rendered.includes('| byte / entry |   573 |'))
  assert.ok(rendered.includes('| line / entry |  13.7 |'))
  assert.equal(
    renderLatestMd('some-project', snapshot).includes('entry'),
    false
  )
})

await test('renderLatestMd sets the tally without tests beside the full one, each with its trend', () => {
  const rendered = renderLatestMd('some-project', snapshotWithTest, {
    test: { byte: 900, byteAllocated: 8192, directory: 0, file: 19, line: 40 },
    total: {
      byte: 85_000,
      byteAllocated: 487_424,
      directory: 30,
      file: 118,
      line: 2000,
    },
  })
  assert.deepEqual(
    readMdTableCell(rendered, '## files · entries · lines · bytes'),
    [
      ['unit', 'with tests', 'trend', 'without tests', 'trend'],
      ['byte', '85,945', '+945 ▲', '85,000', '+900 ▲'],
      [
        'byte allocated (nominal 4 KiB)',
        '491,520',
        '+4,096 ▲',
        '483,328',
        '+4,096 ▲',
      ],
      ['line', '2,049', '+49 ▲', '2,000', '+40 ▲'],
      ['file', '120', '+2 ▲', '100', '+1 ▲'],
      ['entry', '150', '+2 ▲', '130', '+1 ▲'],
    ]
  )
  assert.deepEqual(readMdTableCell(rendered, '## bytes / line'), [
    ['ratio', 'with tests', 'trend', 'without tests', 'trend'],
    ['byte / line', '41.9', '−0.6 ▼', '42.5', '−0.4 ▼'],
  ])
})

await test('renderLatestMd leaves a trend blank where the previous snapshot has nothing', () => {
  const rendered = renderLatestMd('some-project', snapshotWithTest, {
    total: {
      byte: 85_000,
      byteAllocated: 487_424,
      directory: 30,
      file: 118,
      line: 2000,
    },
  })
  assert.deepEqual(
    readMdTableCell(rendered, '## files · entries · lines · bytes').at(1),
    ['byte', '85,945', '+945 ▲', '85,000', '']
  )
  assert.deepEqual(
    readMdTableCell(
      renderLatestMd('some-project', snapshotWithTest),
      '## bytes / file'
    ),
    [
      ['ratio', 'with tests', 'without tests'],
      ['byte / file', '716', '850'],
      ['byte / entry', '573', '654'],
    ]
  )
})

await test('renderLatestMd keeps a row whose count the test tally lacks, its cells without tests blank', () => {
  const rendered = renderLatestMd('some-project', {
    test: { byte: 945, file: 20, line: 49 },
    total: snapshotWithTest.total,
  })
  assert.deepEqual(
    readMdTableCell(rendered, '## files · entries · lines · bytes').slice(2),
    [
      ['byte allocated (nominal 4 KiB)', '491,520', ''],
      ['line', '2,049', '2,000'],
      ['file', '120', '100'],
      ['entry', '150', ''],
    ]
  )
})

await test('the nominal allocation reaches latest.md once measured', () => {
  const total = { ...snapshotWithDirectory.total, byteAllocated: 491_520 }
  assert.ok(
    renderLatestMd('some-project', { total }).includes(
      '| byte allocated (nominal 4 KiB) | 491,520 |'
    )
  )
  assert.equal(
    renderLatestMd('some-project', snapshot).includes('allocated'),
    false
  )
})
