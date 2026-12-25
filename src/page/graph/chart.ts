import type { GraphTally } from '../../graph/tally.ts'

import type { PageGraphCard } from './card.ts'
import { createPageGraphDataset } from './dataset/create.ts'
import { findPageGraphElement } from './element/find.ts'
import { createPageGraphOption } from './option/create.ts'
import type { PageGraphLibrary } from './library.ts'
import type { PageGraphLine } from './line.ts'
import type { PageGraphNeedleFrame } from './needle/frame.ts'
import type { PageGraphRange } from './range.ts'
import { fitPageGraphTrend } from './trend/fit.ts'
import type { PageGraphView } from './view.ts'

declare const window: Readonly<Record<'Chart', PageGraphLibrary>>

const POINT = { pointHoverRadius: 4, pointRadius: 3 }
const POINT_HIDDEN = { pointHoverRadius: 0, pointRadius: 0 }

function readValue(
  tally: GraphTally | undefined,
  read: PageGraphLine['read']
): number | undefined {
  if (tally === undefined) {
    return undefined
  }
  return read(tally)
}

export class PageGraphChart {
  readonly #card: PageGraphCard

  readonly #chart: InstanceType<PageGraphLibrary>

  #isTrendShown = false

  #tally: readonly (GraphTally | undefined)[] = []

  readonly #view: PageGraphView

  public constructor(card: PageGraphCard, view: PageGraphView) {
    this.#card = card
    this.#view = view
    this.#chart = new window.Chart(
      findPageGraphElement(card.canvas, HTMLCanvasElement),
      {
        data: {
          datasets: card.line.map((each) => createPageGraphDataset(each)),
          labels: view.entry.map(({ label }) => label),
        },
        options: createPageGraphOption(card, view),
        plugins: [
          {
            afterDatasetsDraw: (frame: PageGraphNeedleFrame): undefined => {
              view.needle.draw(frame)
            },
            id: 'needle',
          },
        ],
        type: 'line',
      }
    )
    this.#listen()
  }

  public showTally(tally: readonly (GraphTally | undefined)[]): undefined {
    const wasTrendShown = this.#isTrendShown
    this.showTrend(false)
    this.#tally = tally
    this.#update()
    this.showTrend(wasTrendShown)
  }

  public showTrend(isShown: boolean): undefined {
    if (isShown === this.#isTrendShown) {
      return
    }
    this.#isTrendShown = isShown
    this.#update()
  }

  #listen(): undefined {
    const { canvas } = this.#chart
    const { needle } = this.#view
    needle.subscribe((): undefined => {
      this.#chart.draw()
    })
    canvas.addEventListener('mouseleave', () => {
      needle.show(undefined)
    })
    const trend = canvas.closest('.card')?.querySelector('.trend')
    trend?.addEventListener('mouseenter', () => {
      this.showTrend(true)
    })
    trend?.addEventListener('mouseleave', () => {
      this.showTrend(false)
    })
  }

  #readPoint(): typeof POINT {
    if (this.#isTrendShown) {
      return POINT_HIDDEN
    }
    return POINT
  }

  #readRange(): readonly PageGraphRange[] {
    if (!this.#isTrendShown) {
      return []
    }
    return Object.values(this.#chart.scales).map(({ id, max, min }) => ({
      axis: id,
      max,
      min,
    }))
  }

  #readSeries({ read }: PageGraphLine): (number | undefined)[] {
    const series = this.#tally.map((each) => readValue(each, read))
    if (this.#isTrendShown) {
      return fitPageGraphTrend(series)
    }
    return series
  }

  #update(): undefined {
    const {
      data: { datasets },
    } = this.#chart
    for (const [index, line] of this.#card.line.entries()) {
      Object.assign(datasets.at(index) ?? {}, {
        ...this.#readPoint(),
        data: this.#readSeries(line),
      })
    }
    Object.assign(this.#chart, {
      options: createPageGraphOption(this.#card, this.#view, this.#readRange()),
    })
    this.#chart.update('none')
  }
}
