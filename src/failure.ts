import { commitThreshold, consensusSnapshot, makeConsensusSample, simulateConsensus, type FaultScenario } from './consensus'
import { type FailureScenarioId, type HoldDecision } from './failureScenarios'
import { sha256 } from './hash'
import { caseStudy, participantNames } from './kit'
import { committedBlocks, loadLedgerSample, verifyBlockCopy } from './ledger'
import {
  check, collectEvidence, draftProduction, productionCertificate, productionHistory,
  serializeRecord, signProduction, validateProduction, type Check,
} from './production'

type Ledger=Awaited<ReturnType<typeof productionHistory>>
type LedgerBlock=Ledger[number]
type Votes=ReturnType<typeof simulateConsensus>['replicas']

export interface FailureResult {
  status:string
  tone:'pass' | 'caution' | 'rejected'
  summary:string
  checks:readonly Check[]
  previousTip:LedgerBlock
  ledger:Ledger
  batchStatus:'Intake recorded' | 'Production recorded' | 'On hold' | 'Recalled'
  transferBlocked:boolean
  replicas?:Votes
  digests?:{saved:string,calculated:string}
}

function rejection(ledger:Ledger,checks:readonly Check[],summary:string):FailureResult {
  return {status:'Request rejected',tone:'rejected',summary,checks,previousTip:ledger.at(-1)!,ledger,
    batchStatus:'Intake recorded',transferBlocked:false}
}

async function checkRequest(id:'forged' | 'expired' | 'manual' | 'sensor' | 'unauthorised',ledger:Ledger) {
  const method=id==='sensor' ? 'modern' : 'traditional'
  const evidence=await collectEvidence(method,(id==='manual' || id==='sensor') ? 'missing' : 'complete')
  const actor=id==='unauthorised' ? participantNames.distributor : participantNames.slaughterHouse
  const request=await signProduction(draftProduction(actor,evidence))
  const cert={...productionCertificate,
    validUntil:id==='expired' ? '2026-11-01T00:00:00Z' : productionCertificate.validUntil,
    trustedIssuer:id!=='forged',signatureValid:id!=='forged',
  }
  const validation=await validateProduction(request,evidence,cert)
  const checks=[...validation.business,...validation.protocol].filter(item=>item.status==='Fail' || item.id==='CR02')
  if (validation.outcome!=='Rejected') throw new Error('Expected the classroom request to be rejected')
  const reasons={
    forged:'The issuer and credential signature fail the certificate checks. Production 2411 remains outside the ledger.',
    expired:'The certificate expired before the event time. Production 2411 remains outside the ledger.',
    manual:'SC03 could not accept the traditional submission without its signed inspection report.',
    sensor:'SC03 could not accept the unverified monitoring record.',
    unauthorised:'CR03 blocks the Distributor from submitting a production event. The classroom signature itself matches.',
  }
  return rejection(ledger,checks,reasons[id])
}

async function checkRound(id:'one' | 'two' | 'dishonest',ledger:Ledger):Promise<FailureResult> {
  const proposal=await makeConsensusSample()
  if (!proposal) throw new Error('Could not verify the classroom candidate')
  const scenario:FaultScenario=id==='dishonest' ? 'normal' : id
  const round=simulateConsensus(proposal,scenario)
  const copies=round.replicas.filter(replica=>replica.committed).length
  const dishonest=id==='dishonest'
  const checks=[check('CR10','Prepared replicas with matching commits',round.accepted,
    `${copies} replicas each met the threshold of ${commitThreshold} distinct commits. The client received ${round.replyCount} matching replies.`,
    'The responding peers did not get prepared. No prepared peer could send enough matching commits.')]
  if (dishonest) {
    checks.unshift(
      check('SC03','Recorded evidence passed',true,'The authorised report and transaction agree on 100 chickens.',''),
      check('CR02','Simulated participant signature',true,'The signature fingerprint matches the submitted record.',''),
    )
    checks.push({id:'External',label:'Independent inspection',status:'Review',detail:'The independent count was 95 chickens. The network received only the report stating 100.'})
  }
  return {
    status:dishonest ? 'False report recorded' : round.accepted ? 'Block applied' : 'Block withheld',
    tone:dishonest || !round.accepted ? 'caution' : 'pass',
    summary:dishonest ? 'The record entered the sandbox ledger. In this example the separate inspection later exposed the false count.' :
      round.accepted ? `${copies} of 4 validators applied Block 04. Validator D stays at Block 03.` : 'All four local copies stay at Block 03.',
    checks,previousTip:ledger.at(-1)!,ledger:committedBlocks({history:ledger,proposal,result:consensusSnapshot(round),source:'Classroom sample'}),
    batchStatus:round.accepted ? 'Production recorded' : 'Intake recorded',transferBlocked:false,replicas:round.replicas,
  }
}

async function checkViolation(history:Ledger,decision:HoldDecision):Promise<FailureResult> {
  const previousTip=history.at(-1)!
  const officer='Slaughter House safety officer'
  const draft={
    id:'Violation 2411',type:'Violation',actor:officer,batchId:caseStudy.batch,
    action:decision,reason:'Contamination reported after production',reference:'Production 2411',timestamp:'2026-11-28T05:00:00Z',
  } as const
  const signature={mode:'Simulated',signer:officer,payloadDigest:await sha256(serializeRecord(draft))} as const
  const authorised=signature.signer===draft.actor && draft.actor===officer && signature.payloadDigest===await sha256(serializeRecord(draft))
  const target=previousTip.body.transactions
  const permitted=Array.isArray(target) && target.some(record=>record.draft?.id===draft.reference && record.draft?.batchId===draft.batchId) &&
    (decision==='Hold' || decision==='Recall')
  const checks=[
    check('SC07.1','Authorised report',authorised,'The registered classroom safety officer signed the report.','The report has no authorised signature.'),
    check('SC07.2','Permitted status change',permitted,`The report targets the recorded production event. ${decision} is allowed for this batch.`,
      'The report could not establish a valid transition for the affected batch.'),
  ]
  if (checks.some(item=>item.status==='Fail')) return {...rejection(history,checks,'The violation report could not proceed.'),batchStatus:'Production recorded'}

  const body={index:previousTip.index+1,timestamp:draft.timestamp,previousHash:previousTip.digest,transactions:[{draft,signature}]}
  const digest=await sha256(serializeRecord(body))
  const round=simulateConsensus({view:0,sequence:body.index,digest},'normal')
  checks.push(check('CR10','Commit quorum',round.accepted,`${round.replyCount} matching replies confirmed the violation event.`,
    'The violation event could not reach commit quorum.'))
  const ledger=round.accepted ? [...history,{index:body.index,timestamp:body.timestamp,previousHash:body.previousHash,digest,body}] : history
  return {
    status:round.accepted ? `Batch ${decision==='Hold' ? 'placed on hold' : 'recalled'}` : 'Violation withheld',
    tone:'caution',summary:round.accepted ? 'Block 05 records the new decision. Block 04 remains intact and further POH distribution is blocked.' :
      'The production history remains unchanged while the violation report is investigated.',
    checks,previousTip,ledger,batchStatus:round.accepted ? decision==='Hold' ? 'On hold' : 'Recalled' : 'Production recorded',
    transferBlocked:round.accepted,replicas:round.replicas,
  }
}

export async function runFailureScenario(id:FailureScenarioId,decision:HoldDecision='Hold'):Promise<FailureResult> {
  if (id==='altered' || id==='contamination') {
    const review=await loadLedgerSample()
    const history=committedBlocks(review)
    if (!review.proposal || history.length!==5) throw new Error('The committed classroom baseline is unavailable')
    if (id==='contamination') return checkViolation(history,decision)

    const copy=await verifyBlockCopy(review.proposal,true)
    return {
      status:copy.matches ? 'Fingerprint matches' : 'Alteration detected',tone:copy.matches ? 'pass' : 'rejected',
      summary:'The sandbox digest differs from the trusted digest. The committed Block 04 stays intact.',
      checks:[check('CR09','Sandbox digest matches the saved block',copy.matches,'Both fingerprints match.','SHA-256 differs after the quantity change.')],
      previousTip:history.at(-1)!,ledger:history,batchStatus:'Production recorded',transferBlocked:false,
      digests:{saved:review.proposal.digest,calculated:copy.digest},
    }
  }
  const ledger=await productionHistory()
  if (id==='one' || id==='two' || id==='dishonest') return checkRound(id,ledger)
  if (id==='duplicate') {
    const exists=ledger.some(block=>block.index===1 && block.body.batch===caseStudy.batch)
    if (!exists) throw new Error('The classroom registration is unavailable')
    return rejection(ledger,[check('SC01','Unique batch ID',!exists,'The batch ID is unused.','Block 01 already records Batch 2411.')],
      'The original registration stays in the ledger. The duplicate submission creates no new registration.')
  }
  return checkRequest(id,ledger)
}
