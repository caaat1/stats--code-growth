function capitalize(word: string): string {
  return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`
}

function joinPascal(word: readonly string[]): string {
  return word.map((each) => capitalize(each)).join('')
}

function readWord(path: string): readonly string[] {
  return path
    .replace(/^src\//v, '')
    .replace(/\.ts$/v, '')
    .split('/')
    .filter((each) => !/^[A-Z]$/v.test(each))
    .map((each) => each.replaceAll(/[\(\)]/gv, ''))
}

export function deriveEntityName(kind: string, path: string): string {
  const word = readWord(path)
  if (kind === 'function') {
    return `${word.at(-1) ?? ''}${joinPascal(word.slice(0, -1))}`
  }
  if (kind === 'const') {
    return `${word.at(0) ?? ''}${joinPascal(word.slice(1))}`
  }
  return joinPascal(word)
}
