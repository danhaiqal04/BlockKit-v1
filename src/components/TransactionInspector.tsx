import { useEffect, useState } from 'react'
import { originalReceipt, receiptDigest, receiptFor, transaction, type ReceiptExample } from '../receipt'
import { Fields, Finding } from './RecordDetails'

export default function TransactionInspector({example, change}: {example:ReceiptExample, change:(value:ReceiptExample)=>void}) {
  const [comparison, setComparison] = useState<{example:ReceiptExample, hash:string | null} | null>(null)
  useEffect(() => {
    let active = true
    receiptDigest(example).then(hash => {if (active) setComparison({example, hash})},
      () => {if (active) setComparison({example, hash:null})})
    return () => {active = false}
  }, [example])
  const hash = comparison?.example === example ? comparison.hash : undefined
  const receipt = receiptFor(example)
  return <>
    <p>The blue envelope holds a receipt transaction. Its signed fields reference the batch, certificate and expected evidence digest. The signature is simulated.</p>
    <label className="example-choice">Evidence copy
      <select value={example} onChange={e => change(e.target.value as ReceiptExample)}>
        <option value="original">Original receipt</option><option value="altered">Altered receipt</option>
      </select>
    </label>
    {hash === undefined ? <p role="status">Computing SHA-256…</p> : hash === null ?
      <Finding pass={false} title="Hash check unavailable">This browser could not compute the evidence digest. Integrity remains unverified.</Finding> :
      <Finding pass={hash === transaction.evidenceHash} title={hash === transaction.evidenceHash ? 'Digest matches' : 'Digest mismatch'}>
        {hash === transaction.evidenceHash ? 'The presented evidence matches the bytes referenced by the transaction.' :
          'The presented count changed from 100 birds to 90. The transaction still references the original evidence.'}
      </Finding>}
    <Fields rows={[
      ['Transaction',transaction.id], ['Actor / event',transaction.actor+' · '+transaction.type],
      ['Event time (UTC)',transaction.time], ['Evidence ID',receipt.id], ['Batch',receipt.batchId],
      ['Certificate',transaction.certificateId], ['Original count',originalReceipt.receivedBirds+' birds'],
      ['Presented count',receipt.receivedBirds+' birds'],
    ]}/>
    <details className="inspector-disclosure"><summary>Compare SHA-256 digests</summary>
      <p>Reference in transaction</p><code>{transaction.evidenceHash}</code>
      <p>Computed from this copy</p><code>{hash ?? 'Unavailable or pending'}</code>
    </details>
    <p className="model-limit">A match establishes consistency with the reference. The original count still depends on the person who recorded it.</p>
  </>
}
