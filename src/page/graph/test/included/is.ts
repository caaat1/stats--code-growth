import { pageGraphTestPick } from '../pick.ts'

function readPick(): string | null | undefined {
  return document.defaultView?.localStorage.getItem(pageGraphTestPick.key)
}

export function isPageGraphTestIncluded(): boolean {
  try {
    return readPick() !== pageGraphTestPick.excluded
  } catch {
    return true
  }
}
