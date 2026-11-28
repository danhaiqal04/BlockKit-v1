import { originalReceipt } from './receipt'

export type HistoryExample = 'linked' | 'gap'
export const batch = {
  id:originalReceipt.batchId, origin:'FARM-001', receivedAt:originalReceipt.receiver,
  count:originalReceipt.receivedBirds, unit:'birds', parent:'Original flock',
} as const

const records = [
  {id:'EV-REG-001', title:'Batch registered', from:batch.origin, to:batch.origin, time:'2026-11-27T00:00:00Z'},
  {id:'EV-HAND-001', title:'Dispatch recorded', from:batch.origin, to:batch.receivedAt, time:'2026-11-27T02:30:00Z'},
  {id:originalReceipt.id, title:'Receipt recorded', from:batch.origin, to:batch.receivedAt, time:originalReceipt.recordedAt},
] as const

export function historyFor(example:HistoryExample) {
  const visible = records.filter(record => example === 'linked' || record.id !== 'EV-HAND-001')
  const linked = visible.some(record => record.id === 'EV-HAND-001' && record.to === originalReceipt.receiver)
  return {records:visible, linked, custodian:linked ? batch.receivedAt : 'Unconfirmed handover'}
}
