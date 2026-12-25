import { pageGraphTestPick } from '../pick.ts'

function store(isIncluded: boolean): undefined {
  const { excluded, key } = pageGraphTestPick
  if (isIncluded) {
    document.defaultView?.localStorage.removeItem(key)
  } else {
    document.defaultView?.localStorage.setItem(key, excluded)
  }
}

export function storePageGraphTestPick(
  isIncluded: boolean
): 'refused' | 'stored' {
  try {
    store(isIncluded)
    return 'stored'
  } catch {
    return 'refused'
  }
}
