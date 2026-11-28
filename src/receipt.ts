import { certificateFace } from './lesson'
import { sampleEvent } from './certificate'
import { sha256 } from './hash'

export type ReceiptExample = 'original' | 'altered'
export const originalReceipt = {
  id: 'EV-DEMO-001', batchId: 'CHK-001', receiver: sampleEvent.premises,
  receivedBirds: 100, recordedAt: sampleEvent.time,
}
export const transaction = {
  id:'TX-DEMO-001', type:'Poultry receipt', batchId:originalReceipt.batchId, certificateId:certificateFace.credentialId,
  evidenceId:originalReceipt.id, actor:'SLH-001', time:originalReceipt.recordedAt,
  // Fixed reference in the example transaction, computed from the original UTF-8 receipt.
  evidenceHash:'9957dded9b4bb62210e7a73e1f7236342e59e9d132f6b40bb572da4d209775c5',
}

export function receiptFor(example: ReceiptExample) {
  return example === 'original' ? originalReceipt : {...originalReceipt, receivedBirds:90}
}

export async function receiptDigest(example: ReceiptExample) {
  const {id,batchId,receiver,receivedBirds,recordedAt} = receiptFor(example)
  return sha256(JSON.stringify({id,batchId,receiver,receivedBirds,recordedAt}))
}
