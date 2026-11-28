import { introduction, models, type ModelId, type Examples, type LessonStep } from './lesson'
import type { Playback } from './useLessonPlayer'
import CertificateBody from './models/CertificateBody'
import BatchCard from './models/BatchCard'
import TransactionDocument from './models/TransactionDocument'
import SceneFlow from './models/SceneFlow'
import TabletopStage from './TabletopStage'
import { batch } from './batch'
import { transaction } from './receipt'
import { issuedCredential } from './certificate'

const modelBodies = {M03:CertificateBody, M01:BatchCard, M04:TransactionDocument}
const details = {M01:batch.id+' · '+batch.count+' birds', M03:issuedCredential.id, M04:transaction.id}
const pieces = introduction.models.map(id => ({
  ...models[id], id, label:models[id].short, detail:details[id],
}))

interface TabletopProps {
  step:LessonStep
  examples:Examples
  clock:Playback
  selected:ModelId | null
  inspect:(id:ModelId)=>void
}

export default function Tabletop({step,examples,clock,selected,inspect}:TabletopProps) {
  return <TabletopStage pieces={pieces} focused={[step.focus]} selected={selected} inspect={inspect}
    label="Diagram with the batch card, fictional halal certificate and receipt transaction"
    fallbackText="Use the named buttons to inspect all three records. Each lesson step is available in the timeline."
    renderPiece={id => {const Body = modelBodies[id]; return <Body/>}}>
    <SceneFlow step={step} examples={examples} clock={clock}/>
  </TabletopStage>
}
