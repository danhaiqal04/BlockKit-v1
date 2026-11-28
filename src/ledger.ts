import { consensusSnapshot, makeConsensusSample, readConsensusCandidate, simulateConsensus, verifyConsensusCandidate } from './consensus'
import { sha256 } from './hash'
import { candidateResultKey, productionHistory, serializeRecord, withheldResultKey } from './production'

type Proposal=NonNullable<Awaited<ReturnType<typeof verifyConsensusCandidate>>>
type History=Awaited<ReturnType<typeof productionHistory>>
type Snapshot=ReturnType<typeof consensusSnapshot>

export interface LedgerReview {
  history:History
  proposal:Proposal | null
  result:Snapshot | null
  source:'Page 06 candidate' | 'Page 07 outcome' | 'Classroom sample' | null
  notice?:string
}

function parseStored(raw:string):unknown {
  try { return JSON.parse(raw) } catch { return null }
}

export async function readLedgerReview():Promise<LedgerReview> {
  const history=await productionHistory()
  try {
    const candidate=await readConsensusCandidate()
    const proposal=candidate.status==='ready' ? candidate.proposal : null
    const sessionHistory=async (saved:Proposal)=>saved.previousHash===history.at(-1)?.digest ? history : productionHistory(true)

    for (const [key,scenarios] of [[candidateResultKey,['normal','one']],[withheldResultKey,['two']]] as const) {
      const stored=sessionStorage.getItem(key)
      if (!stored) continue
      const snapshot=parseStored(stored)
      const verified=await verifyConsensusCandidate(snapshot)
      if (!verified || (proposal && proposal.digest!==verified.digest)) continue
      for (const scenario of scenarios) {
        const result=consensusSnapshot(simulateConsensus(verified,scenario))
        if (serializeRecord(result)===serializeRecord(snapshot)) {
          return {history:await sessionHistory(verified),proposal:verified,result,source:'Page 07 outcome'}
        }
      }
    }
    if (proposal) return {history:await sessionHistory(proposal),proposal,result:null,source:'Page 06 candidate'}
    return {history,proposal:null,result:null,source:null,
      notice:candidate.status==='invalid' ? 'The saved candidate failed verification.' : undefined}
  } catch {
    return {history,proposal:null,result:null,source:null,notice:'This browser session could not be read.'}
  }
}

export async function loadLedgerSample():Promise<LedgerReview> {
  const [history,proposal]=await Promise.all([productionHistory(),makeConsensusSample()])
  if (!proposal) throw new Error('Classroom proposal verification failed')
  return {history,proposal,result:consensusSnapshot(simulateConsensus(proposal,'normal')),source:'Classroom sample'}
}

export function committedBlocks({history,proposal,result}:LedgerReview):History {
  if (!proposal || !result || !result.replicas.some(replica=>replica.applied)) return history
  return [...history,{
    index:proposal.blockIndex,timestamp:proposal.timestamp,digest:proposal.digest,previousHash:proposal.previousHash,body:result.body,
  }]
}

export async function verifyBlockCopy(proposal:Proposal,altered:boolean) {
  const body=JSON.parse(proposal.body)
  if (altered) body.transactions[0].draft.quantity-=1
  const digest=await sha256(serializeRecord(body))
  return {digest,matches:digest===proposal.digest}
}

export const blockNames=['Genesis','Farm registration','Dispatch','Intake receipt','Production'] as const
