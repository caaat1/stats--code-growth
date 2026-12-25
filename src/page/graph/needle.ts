import { pageGraphColor } from './color.ts'
import type { PageGraphNeedleFrame } from './needle/frame.ts'

export class PageGraphNeedle {
  #index: number | undefined

  readonly #redraw: (() => undefined)[] = []

  public draw({ chartArea, ctx, scales }: PageGraphNeedleFrame): undefined {
    const position =
      this.#index !== undefined && scales['x']?.getPixelForValue(this.#index)
    if (typeof position !== 'number') {
      return
    }
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(position, chartArea.top)
    ctx.lineTo(position, chartArea.bottom)
    Object.assign(ctx, { lineWidth: 1, strokeStyle: pageGraphColor.needle })
    ctx.stroke()
    ctx.restore()
  }

  public show(index: number | undefined): undefined {
    if (index === this.#index) {
      return
    }
    this.#index = index
    for (const redraw of this.#redraw) {
      redraw()
    }
  }

  public subscribe(redraw: () => undefined): undefined {
    this.#redraw.push(redraw)
  }
}
