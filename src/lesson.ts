import type { HistoryExample } from './batch'
import type { CredentialExample } from './certificate'
import type { ReceiptExample } from './receipt'

export const modules = [
  'Introduction', 'Halal poultry supply chain', 'Traditional vs modern',
  'Meet the BlocKit', 'Overall Digital BlocKit', 'Transaction & smart contract', 'PBFT consensus',
  'Blockchain ledger', 'Contract failure & fraud',
] as const

export const moduleCount=String(modules.length).padStart(2,'0')

export const certificateFace = {
  marking: 'DEMO',
  credentialId: 'CERT-DEMO-001',
  activity: 'Poultry slaughter',
} as const

export const introduction = {
  page: 1,
  models: ['M01', 'M03', 'M04'],
  projectTitle: 'Blockchain-Based Halal Poultry Supply Chain Management for Traceability and Fraud Prevention in Malaysia',
} as const

export type ModelId = typeof introduction.models[number]
export type Panel = 'step' | 'choose' | ModelId
// The plinths, routes and nameplates share these tabletop coordinates (x, z).
export const models = {
  M01: {name:'Poultry batch card', short:'Batch card', tone:'batch', position:[-1.50,2.85], footprint:[2.64,1.40]},
  M03: {name:'Fictional halal certificate', short:'Halal certificate', tone:'evidence', position:[-2.12,-1.96], footprint:[2.26,1.50]},
  M04: {name:'Receipt transaction', short:'Receipt transaction', tone:'transaction', position:[3.22,-0.84], footprint:[2.54,1.52]},
} as const

export type Examples = {certificate:CredentialExample, receipt:ReceiptExample, history:HistoryExample}
const normal: Examples = {certificate:'registered', receipt:'original', history:'linked'}
export interface LessonStep {
  label: string
  title: string
  explanation: string
  noteTitle: string
  note: string
  focus: ModelId
  flow: 'batch' | 'credential' | 'handover' | 'references'
  path: string
  examples: Examples
}

export const steps: readonly LessonStep[] = [
  {
    label:'Supply chain', title:'Follow one flock',
    explanation:'At FARM-001, a batch of 100 birds receives the ID CHK-001. The receiving slaughterhouse uses that same ID on its receipt.',
    noteTitle:'Domestic poultry route',
    note:'Farm → Slaughterhouse → Processor → Carrier and cold store → Retailer → Consumer',
    focus:'M01', flow:'batch', path:'Batch ID travels to the receipt', examples:normal,
  },
  {
    label:'Record risks', title:'A stamp can be copied',
    explanation:'A copied stamp looks convincing even when the simulated issuer signature fails. A receipt can also keep its batch ID after someone edits the count.',
    noteTitle:'Try the comparison',
    note:'Inspect the certificate to compare signatures. Open the transaction to see how changing 100 birds to 90 changes the evidence digest.',
    focus:'M03', flow:'credential', path:'Certificate reference on the receipt', examples:{...normal,certificate:'unauthenticated',receipt:'altered'},
  },
  {
    label:'Record gaps', title:'Find the missing handover',
    explanation:'The farm has a registration and the slaughterhouse has a receipt. One copy of the history is missing the dispatch between them.',
    noteTitle:'What can be inferred?',
    note:'The receiver reported arrival. The surviving records alone cannot establish the handover. Compare both histories on the batch card.',
    focus:'M01', flow:'handover', path:'Farm dispatch to receiving record', examples:{...normal,history:'gap'},
  },
  {
    label:'Meet POH', title:'Link the evidence',
    explanation:'Proof of Halal (POH) proposes a shared blockchain history that farms, slaughterhouses and auditors can cross-check. Each receipt links to a batch, a credential and a fingerprint of its evidence.',
    noteTitle:'From checks to agreement',
    note:'In the proposed network, replicas check the rules and agree on a candidate block through simulated PBFT. Only a successful commit updates shared batch state.',
    focus:'M04', flow:'references', path:'Batch and certificate references converge on one transaction', examples:normal,
  },
  {
    label:'Verification limits', title:'What can a match prove?',
    explanation:'A matching digest tells the reader that the receipt bytes match the reference. A trusted signature identifies which issuer attested to a credential.',
    noteTitle:'Outside the record',
    note:'A dishonest checker can sign an inaccurate count. Matching records cannot establish which birds arrived or confirm physical halal status. That still requires inspection and reliable tagging.',
    focus:'M04', flow:'references', path:'Two source references in the checked receipt', examples:normal,
  },
]
