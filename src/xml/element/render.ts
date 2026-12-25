import { escapeXmlText } from '../text/escape.ts'

type Attribute = readonly [name: string, value: number | string]

export function renderXmlElement(
  name: string,
  attribute: readonly Attribute[],
  ...content: readonly string[]
): string {
  const written = attribute.map(
    ([key, value]) => ` ${key}="${escapeXmlText(String(value))}"`
  )
  const start = `<${name}${written.join('')}`
  if (content.length === 0) {
    return `${start}/>`
  }
  return `${start}>${content.join('')}</${name}>`
}
