import { sha256 } from './hash'
import { caseStudy, participantNames } from './kit'

export type Method='traditional' | 'modern'
export type EvidenceExample='complete' | 'missing' | 'changed' | 'unavailable'
export type CheckStatus='Pass' | 'Fail' | 'Review' | 'Later'
export type Check={id:string, label:string, status:CheckStatus, detail:string}

export const contractModules=[
  {id:'SC01',name:'Registration',description:'Checks the organisation, unique batch ID, origin and positive quantity.'},
  {id:'SC02',name:'Certification',description:'Checks issuer trust, signature, certificate coverage, validity and revocation.'},
  {id:'SC03',name:'Production',description:'Checks the source flock, authorised roles, applicable certificate, signed checker approval, branch evidence and quantity reconciliation.'},
  {id:'SC04',name:'Processing',description:'Checks the verified source, processor, segregation evidence and parent-to-child packaging records.'},
  {id:'SC05',name:'Transportation',description:'Checks authorised custody transfer, shipment ID, monitoring and hold or recall status.'},
  {id:'SC06',name:'Storage and Retail',description:'Checks verified incoming stock, the authorised receiver, receipt quantity, storage evidence and hold or recall status.'},
  {id:'SC07',name:'Violation and Recall',description:'Checks authority to report and apply a hold, release or recall while preserving prior history.'},
] as const

export interface ProductionCertificate {
  id:string
  site:string
  activity:string
  validFrom:string
  validUntil:string
  status:'Active' | 'Revoked'
  trustedIssuer:boolean
  signatureValid:boolean
}

export const productionCertificate={
  id:'Certificate 2411',site:caseStudy.certificate.site,activity:caseStudy.certificate.activity,
  validFrom:'2026-01-01T00:00:00Z',validUntil:'2027-01-01T00:00:00Z',status:'Active',
  trustedIssuer:true,signatureValid:true,
} as const satisfies ProductionCertificate

const dispatchBlock={index:2,timestamp:'2026-11-28T01:00:00Z',id:'Dispatch 2411',batch:caseStudy.batch} as const
const genesisBlock={index:0,timestamp:'2026-11-27T23:00:00Z',previousHash:'0'.repeat(64),network:'POH classroom ledger'} as const
const registrationBlock={index:1,timestamp:'2026-11-28T00:00:00Z',id:'Registration 2411',batch:caseStudy.batch,
  supplier:participantNames.supplier,count:caseStudy.chickens} as const
const intakeBlock={
  index:3,timestamp:'2026-11-28T02:00:00Z',
  receipt:caseStudy.receipt,batch:caseStudy.batch,receiver:participantNames.slaughterHouse,count:caseStudy.chickens,
} as const
const priorRecordIds:readonly string[]=[registrationBlock.id,dispatchBlock.id,intakeBlock.receipt]
const eventTime='2026-11-28T04:00:00Z'
const proposalTime='2026-11-28T04:05:00Z'

export function serializeRecord(record:unknown):string {
  return JSON.stringify(record,(_key,value:unknown)=>{
    if (value===null || typeof value!=='object' || Array.isArray(value)) return value
    return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b ? -1 : a>b ? 1 : 0))
  })
}

export async function collectEvidence(method:Method,example:EvidenceExample) {
  const record={
    id:'Evidence 2411',batchId:caseStudy.batch,intakeReference:caseStudy.receipt,
    method,received:caseStudy.chickens,recordedOutput:caseStudy.chickens,checkerApproved:true,
    report:method==='traditional' ? {type:'Signed manual inspection',signed:example!=='missing'} :
      {type:'Verified monitoring record',deviceRegistered:true,verified:example!=='missing',humanAttested:true},
  }
  const digest=await sha256(serializeRecord(record))
  return {record,digest,example}
}

export type ProductionEvidence=Awaited<ReturnType<typeof collectEvidence>>

export function draftProduction(actor:string,evidence:ProductionEvidence) {
  return {
    version:1,id:'Production 2411',type:'Production',batchId:caseStudy.batch,actor,
    method:evidence.record.method,quantity:caseStudy.chickens,unit:'chickens',
    certificateId:productionCertificate.id,intakeReference:caseStudy.receipt,
    evidenceId:evidence.record.id,evidenceHash:evidence.digest,timestamp:eventTime,
  } as const
}

export type ProductionDraft=ReturnType<typeof draftProduction>

export async function signProduction(draft:ProductionDraft) {
  const payloadDigest=await sha256(serializeRecord(draft))
  return {draft,signature:{mode:'Simulated',signer:draft.actor,payloadDigest}} as const
}

export type SignedProduction=Awaited<ReturnType<typeof signProduction>>

export function check(id:string,label:string,pass:boolean,success:string,failure:string):Check {
  return {id,label,status:pass ? 'Pass' : 'Fail',detail:pass ? success : failure}
}

const proposalRules:readonly Check[]=[
  {id:'CR08',label:'Previous hash matches local tip',status:'Later',detail:'Checked when the candidate is prepared.'},
  {id:'CR09',label:'Candidate digest',status:'Later',detail:'Checked when the candidate is prepared.'},
  {id:'CR10',label:'Prepared commit quorum',status:'Later',detail:'Checked by the validators during PBFT.'},
]

export async function validateProduction(request:SignedProduction,evidence:ProductionEvidence,cert:ProductionCertificate=productionCertificate) {
  const {draft,signature}=request
  const retrieved=evidence.example==='unavailable' ? null :
    evidence.example==='changed' ? {...evidence.record,recordedOutput:90} : evidence.record
  const retrievedDigest=retrieved && await sha256(serializeRecord(retrieved))
  const payloadDigest=await sha256(serializeRecord(draft))
  const sourceMatches=draft.batchId===intakeBlock.batch && draft.intakeReference===intakeBlock.receipt
  const authorised=draft.actor===participantNames.slaughterHouse
  const certificateMatches=draft.certificateId===cert.id && cert.trustedIssuer && cert.signatureValid && cert.status==='Active' &&
    cert.site===caseStudy.certificate.site && cert.activity==='Poultry slaughter' &&
    Date.parse(draft.timestamp)>=Date.parse(cert.validFrom) && Date.parse(draft.timestamp)<Date.parse(cert.validUntil)
  const business:Check[]=[
    check('SC03.1','Source batch',sourceMatches,'Batch 2411 and Receipt 1042 match the intake record.','The selected batch or intake reference does not match.'),
    check('SC03.2','Authorised production role',authorised,'The Slaughter House is authorised in this example.','This participant cannot submit a production event.'),
    check('SC03.3','Applicable certificate',certificateMatches,'The sample certificate covers this plant, activity and event date.','The certificate fails the classroom trust, scope or validity check.'),
  ]
  if (!retrieved) {
    business.push({id:'SC03.4',label:'Evidence availability',status:'Review',detail:'The record could not be retrieved. Its integrity, approval, counts and method checks have to wait.'})
  } else {
    const report=retrieved.report
    business.push(
      check('SC03.4','Evidence fingerprint',draft.evidenceId===retrieved.id && draft.evidenceHash===retrievedDigest,'The retrieved document matches the fingerprint in the transaction.','The retrieved evidence differs from the fingerprint in the transaction.'),
      check('SC03.5','Signed checker approval',retrieved.checkerApproved,'The classroom record includes the checker’s signed approval.','The checker’s approval is missing.'),
      check('SC03.6','Quantity reconciliation',retrieved.received===intakeBlock.count && retrieved.recordedOutput===draft.quantity,'The production count agrees with the submitted quantity and the intake record.','The recorded quantity differs from the submitted quantity or intake count.'),
      draft.method==='traditional'
        ? check('SC03.7','Traditional inspection report',report.type==='Signed manual inspection' && report.signed===true,'The manual inspection report is signed.','A signed manual inspection report is required.')
        : check('SC03.7','Modern monitoring evidence',report.type==='Verified monitoring record' && report.deviceRegistered===true && report.verified===true && report.humanAttested===true,'Registered equipment, verified monitoring and human attestation are recorded.','Registered equipment, verified monitoring and human attestation are required.'),
    )
  }
  const reportAvailable=retrieved!==null
  const protocol:Check[]=[
    check('CR01','Request format',draft.version===1 && Boolean(draft.id && draft.type && draft.actor && draft.batchId && draft.evidenceId && draft.certificateId) && /^[0-9a-f]{64}$/.test(draft.evidenceHash) && Number.isInteger(draft.quantity) && draft.quantity>0,'Required fields and the evidence hash are present.','Required fields, quantity or hash format are invalid.'),
    check('CR02','Participant signature',signature.signer===draft.actor && signature.payloadDigest===payloadDigest,'The simulated signature matches this signer and payload fingerprint.','The simulated signature does not match the signer or payload.'),
    check('CR03','Identity and permission',authorised,'The classroom identity is registered for production.','This identity lacks production permission.'),
    check('CR04','Unique transaction ID',!priorRecordIds.includes(draft.id),'The production ID is unused in the classroom ledger.','The transaction ID already exists.'),
    check('CR05','Allowed transition',sourceMatches && draft.type==='Production','The documented intake allows a production proposal.','The registered batch is missing its intake or the event type is invalid.'),
    check('CR06','Timestamp policy',Date.parse(draft.timestamp)>=Date.parse(intakeBlock.timestamp) && Date.parse(draft.timestamp)<=Date.parse(proposalTime),'The production timestamp follows intake and precedes the proposal.','The event timestamp is outside the classroom window.'),
    {id:'CR07',label:'Deterministic contract result',status:reportAvailable ? 'Pass' : 'Review',
      detail:reportAvailable ? 'The same inputs give the same SC03 result and reasons.' : 'SC03 needs the evidence before it can complete its checks.'},
    ...proposalRules,
  ]
  const checks=[...business,...protocol]
  const outcome=checks.some(item=>item.status==='Fail') ? 'Rejected' :
    checks.some(item=>item.status==='Review') ? 'Held for review' : 'Eligible'
  return {outcome,business,protocol,retrievedDigest,payloadDigest} as const
}

export type Validation=Awaited<ReturnType<typeof validateProduction>>

export async function productionHistory(legacyDispatch=false) {
  const bodies=[genesisBlock,registrationBlock,dispatchBlock,intakeBlock]
  const blocks:{index:number,timestamp:string,body:Record<string,unknown>,digest:string,previousHash:string | null}[]=[]
  for (const entry of bodies) {
    // Earlier staged runs used Dispatch 2411 as their first hash anchor.
    const previousHash=legacyDispatch && entry.index===2 ? null : blocks.at(-1)?.digest ?? genesisBlock.previousHash
    const body=previousHash===null ? entry : {...entry,previousHash}
    blocks.push({index:entry.index,timestamp:entry.timestamp,body,previousHash,digest:await sha256(serializeRecord(body))})
  }
  return blocks
}

export async function productionIntakeTip(legacyDispatch=false) {
  const intake=(await productionHistory(legacyDispatch))[intakeBlock.index]
  return {index:intake.index,hash:intake.digest}
}

export async function prepareCandidate(request:SignedProduction,validation:Validation) {
  if (validation.outcome!=='Eligible' || request.signature.signer!==request.draft.actor ||
    request.signature.payloadDigest!==validation.payloadDigest || await sha256(serializeRecord(request.draft))!==validation.payloadDigest) return null
  const tip=await productionIntakeTip()
  const previousHash=tip.hash
  const body={index:tip.index+1,timestamp:proposalTime,previousHash,transactions:[request]}
  const digest=await sha256(serializeRecord(body))
  const protocol=[...validation.protocol.slice(0,7),
    check('CR08','Previous hash matches local tip',body.previousHash===previousHash,'The candidate references the classroom intake block digest.','The previous hash does not match the local tip.'),
    check('CR09','Candidate digest',digest===await sha256(serializeRecord(body)),'SHA-256 matches the canonical candidate body.','The candidate body does not match its digest.'),
    proposalRules[2],
  ]
  return {body,digest,protocol} as const
}

export type Candidate=NonNullable<Awaited<ReturnType<typeof prepareCandidate>>>

export const candidateStorageKey='poh.production-candidate.v1'
export const candidateResultKey='poh.consensus-result.v1'
export const withheldResultKey='poh.consensus-withheld.v1'

export function clearConsensusResults() {
  sessionStorage.removeItem(candidateResultKey)
  sessionStorage.removeItem(withheldResultKey)
}

export function stageCandidate(candidate:Candidate | null) {
  try {
    clearConsensusResults()
    if (candidate) sessionStorage.setItem(candidateStorageKey,serializeRecord(candidate))
    else sessionStorage.removeItem(candidateStorageKey)
  } catch {
    // The candidate is still available in the open walkthrough if storage is disabled.
  }
}
