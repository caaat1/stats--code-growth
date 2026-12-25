import { messagePage } from '../../message/page.ts'

import { pageGraphCardList } from './card/list.ts'
import { PageGraphChart } from './chart.ts'
import { pageGraphData } from './data.ts'
import { findPageGraphElement } from './element/find.ts'
import { PageGraphNeedle } from './needle.ts'
import { renderPageGraphSummaryList } from './summary/list/render.ts'
import { readPageGraphTallyList } from './tally/list/read.ts'
import { isPageGraphTestIncluded } from './test/included/is.ts'
import { storePageGraphTestPick } from './test/pick/store.ts'

const { entry, project, scope } = pageGraphData

document.title = messagePage.title(project)
findPageGraphElement('#asOf', HTMLElement).textContent =
  entry.at(-1)?.label ?? messagePage.top.dataMissing
findPageGraphElement('#project', HTMLElement).textContent = project
findPageGraphElement('#scope', HTMLElement).textContent = scope

const view = { entry, needle: new PageGraphNeedle() }
const chart = pageGraphCardList.map((each) => new PageGraphChart(each, view))

const input = findPageGraphElement('#test', HTMLInputElement)

function showTally(): undefined {
  const tally = readPageGraphTallyList(entry, input.checked)
  for (const each of chart) {
    each.showTally(tally)
  }
  renderPageGraphSummaryList(tally)
}

const hasTestTally = entry.some(({ withoutTest }) => withoutTest !== undefined)
input.disabled = !hasTestTally
input.checked = !hasTestTally || isPageGraphTestIncluded()
input.addEventListener('change', () => {
  storePageGraphTestPick(input.checked)
  showTally()
})
showTally()
