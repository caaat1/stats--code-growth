export function normalizeSourceNewline(source: string): string {
  return source.replaceAll('\r\n', '\n')
}
