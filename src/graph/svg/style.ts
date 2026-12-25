export const graphSvgStyle = `
  .surface { fill: #ffffff; }
  text { fill: #666666; font: 12px system-ui, sans-serif; }
  .title, .value { fill: #191919; font-weight: 600; }
  .title { font-size: 14px; }
  .grid { stroke: #e5e5e5; }
  .line { fill: none; stroke-linejoin: round; }
  .key, .line { stroke-linecap: round; stroke-width: 2; }
  .all .line, .all .key { stroke: #257de0; }
  .all .area, .all .dot { fill: #257de0; }
  .code .line, .code .key { stroke: #f47230; }
  .code .dot { fill: #f47230; }
  .area { fill-opacity: 0.1; }
  .dot { stroke: #ffffff; stroke-width: 2; }
  @media (prefers-color-scheme: dark) {
    .surface { fill: #191919; }
    text { fill: #9c9c9c; }
    .title, .value { fill: #efefef; }
    .grid { stroke: #333333; }
    .all .line, .all .key { stroke: #338ced; }
    .all .area, .all .dot { fill: #338ced; }
    .code .line, .code .key { stroke: #e76624; }
    .code .dot { fill: #e76624; }
    .dot { stroke: #191919; }
  }
`
