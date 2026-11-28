import type { Method } from './production'

const methodKey='poh.evidence-method.v1'

export function readEvidenceMethod():Method {
  try { return sessionStorage.getItem(methodKey)==='modern' ? 'modern' : 'traditional' }
  catch { return 'traditional' }
}

export function rememberEvidenceMethod(method:Method) {
  try { sessionStorage.setItem(methodKey,method) }
  catch { /* The selected method still works in the current lesson. */ }
}
