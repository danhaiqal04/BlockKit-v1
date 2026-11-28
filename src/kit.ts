import type { WalkthroughActions } from './components/RecordDetails'

export type KitTone = 'batch' | 'evidence' | 'transaction' | 'ledger' | 'neutral'
export type KitId = 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08' | 'M09' | 'M10' | 'M11' | 'M12'
export type BoardPoint = readonly [number, number]
export function onBoard([across, depth]: BoardPoint): [number, number] {
  return [(across + depth) * Math.SQRT1_2, (depth - across) * Math.SQRT1_2]
}

export const participantNames = {
  supplier:'Supplier',
  slaughterHouse:'Slaughter House',
  distributor:'Distributor',
} as const

export const caseStudy = {
  company:'Dindings Poultry Processing',
  location:'Sitiawan, Perak',
  source:'https://www.mfm.com.my/about-us/company-background/expansion-diversification-by-the-late-mr-teh-liang-teik/',
  batch:'Batch 2411',
  receipt:'Receipt 1042',
  chickens:100,
  certificate:{site:'Slaughter House receiving plant',activity:'Poultry slaughter',validity:'Jan to Dec 2026'},
} as const

interface Piece {
  label:string
  tone:KitTone
  role:string
  handling:string
}

export const kit: Record<KitId, Piece> = {
  M01:{label:'Batch ID tag',tone:'batch',role:'Batch 2411 identifies the same flock from the Supplier’s farm through delivery at the Slaughter House.',handling:'Follow the tag number whenever a record refers to the flock.'},
  M02:{label:'Signing wallet',tone:'batch',role:'The Slaughter House signs its intake receipt with a protected key. A public key is used to check that signature.',handling:'The wallet signs a receipt that already references its supporting records.'},
  M03:{label:'Halal certificate',tone:'evidence',role:'The sample certificate states the site, activity and validity period for the later business check.',handling:'Read the certificate scope alongside the receiving evidence.'},
  M04:{label:'Intake receipt',tone:'transaction',role:'Receipt 1042 records the arrival at the Slaughter House and references the batch tag, the certificate and the count record.',handling:'Follow this receipt from signing through the pending tray and into the ledger.'},
  M05:{label:'Pending tray',tone:'transaction',role:'Signed receipts wait here for review. The flock’s recorded custody changes when the event is committed.',handling:'The submitted receipt moves from the tray to the checks.'},
  M06:{label:'Contract checks',tone:'batch',role:'The applicable business module checks the certificate scope and the batch and evidence references.',handling:'Check eligibility before placing the receipt in a candidate block.'},
  M07:{label:'Protocol rules',tone:'evidence',role:'The ten protocol rules govern request validity, candidate validity and commitment.',handling:'Apply the rules for the current phase of the receipt.'},
  M08:{label:'Validator peers',tone:'ledger',role:'Four peers independently check a candidate and exchange simulated PBFT messages. A prepared replica requires three distinct matching commits.',handling:'Follow the messages between the four peers before adding the block.'},
  M09:{label:'Candidate block',tone:'ledger',role:'The candidate holds the eligible receipt and a link to the previous block. It is ready for independent verification.',handling:'Follow the same candidate into the peer agreement step.'},
  M10:{label:'Linked ledger',tone:'ledger',role:'Each arrow points from a committed block to the earlier block named by its previous hash. The illustration shows one copy of the ledger.',handling:'Use the flock ID to find the recorded arrival.'},
  M11:{label:'Receiving count',tone:'evidence',role:'The Slaughter House’s receiving team records the count of 100 chickens against the batch tag.',handling:'File the count in the evidence store and refer to it on the receipt.'},
  M12:{label:'Evidence store',tone:'ledger',role:'The full count record stays off-chain. Its reference and fingerprint can travel with the receipt.',handling:'Follow the evidence reference to the intake receipt.'},
}
export const kitIds=Object.keys(kit) as KitId[]

export const protocolRules=[
  ['CR01','Request format','Check that the record has all required fields.'],
  ['CR02','Participant signature','Check that the signature matches the submitted record.'],
  ['CR03','Identity and permission','Check that the sender is registered and allowed to submit this event.'],
  ['CR04','Unique transaction ID','Reject a transaction ID that has already been recorded.'],
  ['CR05','Allowed transition','Check that the event can follow the current batch status.'],
  ['CR06','Timestamp policy','Check the record’s time against the agreed rules.'],
  ['CR07','Consistent contract result','Make sure all validators get the same result when they apply the same business checks to the same inputs.'],
  ['CR08','Previous block hash','Check that the candidate links to the current end of the ledger.'],
  ['CR09','Candidate hash','Check that the block’s digital fingerprint matches its contents.'],
  ['CR10','Prepared commit quorum','A prepared validator must receive three matching commits from different validators.'],
] as const

export type KitLink=readonly [from:KitId,to:KitId]
export interface BoardStep {
  title:string
  pieces:readonly KitId[]
  links:readonly KitLink[]
}

export function buildKitHistory(steps:readonly BoardStep[]) {
  return steps.map((_,index)=>{
    const visible=steps.slice(0,index+1)
    return {
      pieces:[...new Set(visible.flatMap(step=>step.pieces))],
      links:visible.flatMap(step=>step.links),
    }
  })
}

interface Step {
  label:string
  title:string
  components:readonly (readonly [id:KitId,description:string])[]
  links:readonly KitLink[]
  path:string
  actions:WalkthroughActions
}
const steps:readonly Step[] = [
  {label:'Batch',title:'Label the batch',components:[
    ['M01','The number on this tag helps the Slaughter House check which group of chickens arrived.'],
  ],links:[],path:`${caseStudy.batch} · ${caseStudy.chickens} chickens`,
    actions:[
      [`${participantNames.supplier} (Company A)`,`uses the ${kit.M01.label} to mark ${caseStudy.chickens} chickens as one group called ${caseStudy.batch}.`],
      [`${participantNames.slaughterHouse} (Company B)`,'gets this batch from the Supplier in the next step.'],
    ]},
  {label:'Evidence',title:'Record the receiving count',components:[
    ['M01','Shows the receiving team which group of chickens arrived.'],
    ['M03','Shows the site and work covered by the sample certificate.'],
    ['M11','Records how many chickens arrived.'],
    ['M12','Keeps the full count record so the receipt can link to it.'],
  ],links:[['M01','M11'],['M11','M12']],
    path:'Supplier → receiving count → evidence store',
    actions:[
      ['Slaughter House (Company B)','uses the Batch ID tag to record the Receiving count of 100 chickens for Batch 2411.'],
      ['Evidence store','keeps that count. The Halal certificate is linked to the receipt in Step 3, Sign.'],
    ]},
  {label:'Sign',title:'Sign the intake receipt',components:[
    ['M03','Provides the certificate number for the receipt.'],
    ['M12','Provides the count record’s ID and digital fingerprint.'],
    ['M02','Holds the Slaughter House’s signing key.'],
    ['M04','Records the delivery and links to its evidence.'],
  ],links:[['M03','M04'],['M12','M04'],['M02','M04']],
    path:'Supporting records + signature → receipt',
    actions:[
      ['Slaughter House (Company B)','makes Intake receipt 1042 with the batch ID, Halal certificate reference and saved count.'],
      ['Signing wallet','adds the Slaughter House’s signature to the receipt.'],
    ]},
  {label:'Queue',title:'Submit the signed receipt',components:[
    ['M04','Shows who signed the record of the delivery.'],
    ['M05','Holds receipts that are waiting for checks.'],
  ],links:[['M04','M05']],path:'Signed receipt → pending tray',
    actions:[
      ['Slaughter House (Company B)','sends the signed Intake receipt to POH.'],
      ['Pending tray','holds Receipt 1042 until POH checks it.'],
    ]},
  {label:'Propose',title:'Check the receipt and propose a block',components:[
    ['M05','Hands the waiting receipt to the checks.'],
    ['M06','Checks what the certificate covers and whether the evidence matches the receipt.'],
    ['M07','Checks the required information, signature and sender’s permission.'],
    ['M09','Holds the receipt that passed and links to the earlier block.'],
  ],links:[['M05','M06'],['M06','M09'],['M07','M09']],
    path:'Business checks + protocol rules → candidate',
    actions:[
      ['Contract checks','review the delivery evidence in Receipt 1042.'],
      ['Protocol rules','check whether POH can accept the receipt.'],
      ['Candidate block','is ready for the validators when the receipt passes both checks.'],
    ]},
  {label:'Agree',title:'Check the proposed block',components:[
    ['M09','Gives all four validators the same block to check.'],
    ['M08','Check the block separately and send messages to each other.'],
  ],links:[['M09','M08']],path:'Candidate → four validator peers',
    actions:[
      ['Validator peers','each check the same Candidate block and exchange messages.'],
      ['PBFT in this example','requires a validator to prepare the block, then collect matching commit messages from three different validators.'],
    ]},
  {label:'Append',title:'Add the agreed block',components:[
    ['M08','Each validator adds the block to its own copy after committing it.'],
    ['M10','Keeps the arrival record in order with the earlier blocks.'],
  ],links:[['M08','M10']],path:'Committed block → linked ledger',
    actions:[
      ['Validator peers','add the agreed block to their own copies of the Linked ledger.'],
      ['Linked ledger','shows an arrow from the new block back to the previous block. That link uses the previous block’s digital fingerprint, called a hash.'],
    ]},
  {label:'Trace',title:'Trace the batch back to the Supplier',components:[
    ['M10','Shows the saved record of the delivery.'],
    ['M01','Matches the delivery to the group of chickens sent by the Supplier.'],
  ],links:[['M10','M01']],path:'Linked ledger → Supplier',
    actions:[
      ['Distributor (Company C)','buys processed chicken and looks up Batch 2411 in the Linked ledger.'],
      ['Batch ID tag','connects the delivery record to the Supplier. The record shows that the Slaughter House received 100 chickens.'],
    ]},
]

export const kitSteps=steps.map(step=>({...step,pieces:step.components.map(([id])=>id)}))

export const kitHistory=buildKitHistory(kitSteps)

export function kitSnapshot(step:number) {
  return {
    signed:step >= 2, queued:step === 3, candidate:step === 4 || step === 5, voting:step === 5,
    applied:step >= 6, receipt:step >= 6 ? 'Receipt recorded' : 'Receipt pending',
  } as const
}

