import { sha256 } from './hash'
import { caseStudy, participantNames } from './kit'
import {
  candidateResultKey, candidateStorageKey, clearConsensusResults, collectEvidence, draftProduction, prepareCandidate, productionIntakeTip,
  serializeRecord, signProduction, validateProduction, withheldResultKey,
} from './production'
export { candidateResultKey } from './production'

export const validators=['A','B','C','D'] as const
export type Validator=typeof validators[number]
export type Address=Validator | 'Client'
export type FaultScenario='normal' | 'one' | 'two'
export type Phase='Request' | 'Pre-Prepare' | 'Prepare' | 'Commit' | 'Reply'
export const prepareThreshold=2, commitThreshold=3, replyThreshold=2

export const faultScenarios={
  normal:'All four validators respond',
  one:'Validator D withholds messages',
  two:'Validators C and D withhold messages',
} as const

interface Proposal {
  view:number
  sequence:number
  digest:string
  blockIndex:number
  previousHash:string
  batchId:string
  transactionId:string
  timestamp:string
  actor:string
  body:string
  evidenceId:string
  evidenceHash:string
  method:'traditional' | 'modern'
}

export interface ConsensusMessage {
  phase:Phase
  from:Address
  to:Address
  view:number
  sequence:number
  digest:string
  authenticated:boolean
}

const primary:Validator='A'
const backups=validators.filter(id=>id!==primary)
const hashPattern=/^[0-9a-f]{64}$/

function record(value:unknown):value is Record<string,unknown> {
  return value!==null && typeof value==='object' && !Array.isArray(value)
}

export async function verifyConsensusCandidate(saved:unknown):Promise<Proposal | null> {
  if (!record(saved) || typeof saved.digest!=='string' || !hashPattern.test(saved.digest) || !record(saved.body)) return null
  const {body,digest}=saved
  const {index,timestamp,previousHash,transactions}=body
  if (typeof index!=='number' || typeof timestamp!=='string' || !Number.isFinite(Date.parse(timestamp)) ||
    typeof previousHash!=='string' || !Array.isArray(transactions) || transactions.length!==1 || !record(transactions[0])) return null
  const {draft,signature}=transactions[0]
  if (!record(draft) || !record(signature) || draft.version!==1 || draft.type!=='Production' ||
    draft.batchId!==caseStudy.batch || draft.intakeReference!==caseStudy.receipt || draft.actor!==participantNames.slaughterHouse ||
    typeof draft.id!=='string' || !draft.id || typeof draft.evidenceId!=='string' ||
    typeof draft.evidenceHash!=='string' || !hashPattern.test(draft.evidenceHash) ||
    (draft.method!=='traditional' && draft.method!=='modern') ||
    draft.quantity!==caseStudy.chickens || draft.unit!=='chickens' || signature.mode!=='Simulated' || signature.signer!==draft.actor) return null
  const canonicalBody=serializeRecord(body)
  const [tip,bodyDigest,payloadDigest]=await Promise.all([
    productionIntakeTip(),sha256(canonicalBody),sha256(serializeRecord(draft)),
  ])
  if (index!==tip.index+1 || digest!==bodyDigest || signature.payloadDigest!==payloadDigest) return null
  if (previousHash!==tip.hash && previousHash!==(await productionIntakeTip(true)).hash) return null
  return {
    view:0,sequence:index,blockIndex:index,digest,previousHash,timestamp,body:canonicalBody,
    transactionId:draft.id,batchId:caseStudy.batch,actor:participantNames.slaughterHouse,
    evidenceId:draft.evidenceId,evidenceHash:draft.evidenceHash,method:draft.method,
  }
}

export async function readConsensusCandidate() {
  const raw=sessionStorage.getItem(candidateStorageKey)
  if (!raw) return {status:'missing'} as const
  let saved:unknown
  try {saved=JSON.parse(raw)} catch {return {status:'invalid'} as const}
  const proposal=await verifyConsensusCandidate(saved)
  return proposal ? {status:'ready',proposal} as const : {status:'invalid'} as const
}

export async function makeConsensusSample() {
  const evidence=await collectEvidence('traditional','complete')
  const signed=await signProduction(draftProduction(participantNames.slaughterHouse,evidence))
  const validation=await validateProduction(signed,evidence)
  const candidate=await prepareCandidate(signed,validation)
  return verifyConsensusCandidate(candidate)
}

export function matchingMessageCount(
  messages:readonly ConsensusMessage[],phase:Phase,to:Address,proposal:Pick<Proposal,'view' | 'sequence' | 'digest'>,senders:readonly Validator[],
) {
  return new Set(messages.filter(packet=>packet.authenticated && packet.phase===phase && packet.to===to &&
    packet.from!=='Client' && senders.includes(packet.from) && packet.view===proposal.view && packet.sequence===proposal.sequence &&
    packet.digest===proposal.digest && (phase!=='Prepare' || packet.from!==primary)).map(packet=>packet.from)).size
}

export function simulateConsensus<T extends Pick<Proposal,'view' | 'sequence' | 'digest'>>(proposal:T,scenario:FaultScenario) {
  const silent:readonly Validator[]=scenario==='one' ? ['D'] : scenario==='two' ? ['C','D'] : []
  const active=validators.filter(id=>!silent.includes(id))
  const message=(phase:Phase,from:Address,to:Address):ConsensusMessage=>({
    phase,from,to,view:proposal.view,sequence:proposal.sequence,digest:proposal.digest,authenticated:true,
  })
  const broadcast=(phase:Phase,senders:readonly Validator[])=>senders.flatMap(from=>validators.map(to=>message(phase,from,to)))
  const request=[message('Request','Client',primary)]
  const prePrepare=backups.map(to=>message('Pre-Prepare',primary,to))
  const prepareLog=broadcast('Prepare',backups.filter(id=>active.includes(id)))
  const prepared=active.filter(id=>matchingMessageCount(prepareLog,'Prepare',id,proposal,backups)>=prepareThreshold)
  const commitLog=broadcast('Commit',prepared)
  const committed=prepared.filter(id=>matchingMessageCount(commitLog,'Commit',id,proposal,validators)>=commitThreshold)
  const replies=committed.map(from=>message('Reply',from,'Client'))
  const replyCount=matchingMessageCount(replies,'Reply','Client',proposal,validators)
  const replicas=validators.map(id=>({
    id,withholding:silent.includes(id),prepared:prepared.includes(id),committed:committed.includes(id),
    prepares:matchingMessageCount(prepareLog,'Prepare',id,proposal,backups),
    commits:matchingMessageCount(commitLog,'Commit',id,proposal,validators),
  }))
  return {
    proposal,replicas,replyCount,accepted:replyCount>=replyThreshold,
    packets:[request,prePrepare,prepareLog.filter(packet=>packet.to!==packet.from),
      commitLog.filter(packet=>packet.to!==packet.from),replies],
  }
}

export type ConsensusRound=ReturnType<typeof simulateConsensus<Proposal>>

export function replicaTip(proposal:Proposal,applied:boolean) {
  return applied ? {index:proposal.blockIndex,digest:proposal.digest} :
    {index:proposal.blockIndex-1,digest:proposal.previousHash}
}

export function consensusSnapshot(round:ConsensusRound) {
  return {
    digest:round.proposal.digest,blockIndex:round.proposal.blockIndex,batchId:round.proposal.batchId,
    transactionId:round.proposal.transactionId,body:JSON.parse(round.proposal.body) as Record<string,unknown>,
    view:round.proposal.view,sequence:round.proposal.sequence,matchingReplies:round.replyCount,
    replicas:round.replicas.map(({id,committed})=>({id,applied:committed,tip:replicaTip(round.proposal,committed)})),
  }
}

export function stageConsensusResult(round:ConsensusRound | null) {
  try {
    if (!round) return clearConsensusResults()
    const key=round.accepted ? candidateResultKey : withheldResultKey
    sessionStorage.removeItem(round.accepted ? withheldResultKey : candidateResultKey)
    const result=serializeRecord(consensusSnapshot(round))
    if (sessionStorage.getItem(key)!==result) sessionStorage.setItem(key,result)
  } catch {
    // Session storage may be unavailable while the current simulation remains usable.
  }
}
