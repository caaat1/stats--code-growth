type Area = Readonly<{ bottom: number; top: number }>

type Scale = Readonly<{ getPixelForValue: (value: number) => number }>

type Pen = Readonly<
  Pick<
    CanvasRenderingContext2D,
    'beginPath' | 'lineTo' | 'moveTo' | 'restore' | 'save' | 'stroke'
  >
>

export type PageGraphNeedleFrame = Readonly<{
  chartArea: Area
  ctx: Pen
  scales: Readonly<Record<string, Scale>>
}>
