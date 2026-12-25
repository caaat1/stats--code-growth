import { messagePage } from '../../../message/page.ts'

export function findPageGraphElement<T_Element extends Element>(
  selector: string,
  kind: abstract new () => T_Element
): T_Element {
  const found = document.querySelector(selector)
  if (found instanceof kind) {
    return found
  }
  throw new Error(messagePage.problem.elementMissing(selector))
}
