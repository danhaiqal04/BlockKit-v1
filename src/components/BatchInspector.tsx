import { batch, historyFor, type HistoryExample } from '../batch'
import { Fields, Finding } from './RecordDetails'

export default function BatchInspector({example, change}: {example:HistoryExample, change:(value:HistoryExample)=>void}) {
  const history = historyFor(example)
  return <>
    <p>The batch tag ties records from different organisations to the same flock. Its pattern is a visual marker and its badge gives the recorded bird count.</p>
    <label className="example-choice">Custody history
      <select value={example} onChange={e => change(e.target.value as HistoryExample)}>
        <option value="linked">Linked records</option><option value="gap">Missing handover</option>
      </select>
    </label>
    <Finding pass={history.linked} title={history.linked ? 'Handover linked' : 'Dispatch record missing'}>
      {history.linked ? 'The farm dispatch and the slaughterhouse receipt refer to the same batch and receiving premises.' :
        'A receipt is visible at SLH-001, but the farm dispatch is absent from this copy. The transfer needs follow-up.'}
    </Finding>
    <Fields rows={[
      ['Batch',batch.id],['Origin',batch.origin],['Recorded quantity',batch.count+' '+batch.unit],
      ['Recorded custodian',history.custodian],['Lineage','Original flock · no packaged children'],
    ]}/>
    <ol className="history-list">{history.records.map(record =>
      <li key={record.id}><strong>{record.title}</strong><span>{record.id} · {record.time.slice(11,16)} UTC</span></li>)}</ol>
    <p className="model-limit">A missing handover identifies a gap in the records. Inspections and physical tags help establish which birds were actually transferred.</p>
  </>
}
