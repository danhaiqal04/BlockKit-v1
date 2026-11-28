import { caseStudy, participantNames, type KitId } from './kit'
import type { Method } from './production'
import type { WalkthroughActions } from './components/RecordDetails'

export const foundationSources={
  manual:['Domestic Halal Certification Manual · 2020 edition','https://jaips.perlis.gov.my/phocadownload/MPPHM%20Domestik%202020%20JAKIM-JAIN.pdf'],
  amendment:['JAKIM · Amended domestic manual (effective April 2026)','https://www.halal.gov.my/pdf/pekeliling/PPSHMBIL1-2026.pdf'],
  cert:['JAKIM · SPHM e-Cert and MYeHALAL','https://www.islam.gov.my/en/media-statement/4704-kenyataan-media-ketua-pengarah-jabatan-kemajuan-islam-malaysia-berkenaan-pelaksanaan-sijil-pengesahan-halal-malaysia-sphm-secara-elektronik-e-cert'],
  mechanical:['JAKIM · Mechanical slaughter guidance','https://www.islam.gov.my/en/guideline/471-garis-panduan-mengenai-pengeluaran-penyediaan-pengendalian-dan-penyimpanan-makanan-halal'],
  dvs:['DVS · Slaughterhouse management','https://www.dvs.gov.my/index.php/pages/view/1437'],
  moh:['KKM · Food Safety and Quality Programme','https://www.moh.gov.my/info-korporat/maklumat-bahagian/program-keselamatan-dan-kualiti-makanan'],
  kpdn:['KPDN · Halal enforcement (p. 49)','https://www.kpdn.gov.my/images/2025/laporan-tahunan/KPDN-AR2024.pdf'],
} as const

export type ActorArt='farm' | 'plant' | 'depot' | 'authority' | 'processor' | 'truck' | 'cold' | 'shop' | 'phone' | 'checker' | 'monitor' | 'package'
type Row=readonly [string,string]
type Source=keyof typeof foundationSources
type Piece={name:string,caption:string,art:KitId | ActorArt,detail:string,fields?:readonly Row[],sources?:readonly Source[]}

export const packLot='Pack lot 2411-A'
export const foundationsPieces:Record<PieceId,Piece>={
  farm:{name:participantNames.supplier,caption:'Company A · Farm',art:'farm',detail:'The supplier registers and dispatches the flock. The receiving team uses the same batch ID to record what arrives.',
    fields:[['Fictional farm','FARM-001'],['Batch',caseStudy.batch],['Starting count','100 chickens']]},
  plant:{name:participantNames.slaughterHouse,caption:'Company B · Production',art:'plant',detail:'The Slaughter House receives the flock and records production. The halal checker verifies what can be observed at the plant.',
    fields:[['Intake',caseStudy.receipt],['Plant credential','Certificate 2411 · Sample']]},
  distributor:{name:participantNames.distributor,caption:'Company C · Wholesale',art:'depot',detail:'The distributor receives packaged product and supplies retailers or other downstream buyers.',
    fields:[['Example lot',packLot],['Downstream buyer','Retailer']]},
  authority:{name:'Halal authority',caption:'JAKIM or MAIN/JAIN',art:'authority',detail:'JAKIM or the relevant state Islamic religious council or department (MAIN/JAIN) assesses applications and evidence. Malaysia uses MYeHALAL for certification. POH is a student proposal for how authorised reviewers could access trace records.',
    fields:[['Certification decision','Competent halal authority'],['Potential POH role','Authorised evidence reviewer']],sources:['manual','amendment','cert']},
  certificate:{name:'Facility certificate',caption:'Sample SPHM',art:'M03',detail:'This fictional certificate shows the facility scope. The operator’s individual Tauliah Penyembelih is a separate credential.',
    fields:[['Mock reference','Certificate 2411'],['Activity','Poultry slaughter'],['Scope','Slaughter House receiving plant']]},
  batch:{name:'Flock ID tag',caption:caseStudy.batch,art:'M01',detail:'The tag identifies this flock throughout the demonstration. Its ID connects records for the same batch.',fields:[['Batch',caseStudy.batch],['Declared quantity','100 chickens']]},
  receipt:{name:'Intake receipt',caption:caseStudy.receipt,art:'M04',detail:'This record identifies who received the flock, the batch ID and the recorded count. Its fingerprint changes if those fields are edited.',
    fields:[['Receipt',caseStudy.receipt],['Recorded quantity','100 chickens'],['Receiver',participantNames.slaughterHouse]]},
  processor:{name:'Packing team',caption:'At the Slaughter House',art:'processor',detail:'The packing team links each packaging lot to its source batch. This example keeps packing associated with slaughter at the same premises.',
    fields:[['Parent',caseStudy.batch],['Child',packLot]]},
  package:{name:'Pack lot',caption:'2411-A · Sample label',art:'package',detail:'A lot ID on the packaging lets the distributor, retailer or consumer follow references back to Batch 2411.',
    fields:[['Lot',packLot],['Source batch',caseStudy.batch]]},
  carrier:{name:'Carrier',caption:'Custody handover',art:'truck',detail:'The carrier records pickup and delivery. The parties confirm the lot, sender, receiver and handover times.',
    fields:[['Shipment','Shipment 2411-A'],['Lot',packLot],['Consignee',participantNames.distributor]]},
  cold:{name:'Cold store',caption:'Distributor’s storage',art:'cold',detail:'The storage team links intake, location and condition records to the packaged lot. Staff follow the applicable food safety and handling controls.',
    fields:[['Custodian',participantNames.distributor],['Evidence','Receipt and temperature log']],sources:['moh']},
  retailer:{name:'Retailer',caption:'Sells to consumers',art:'shop',detail:'A retailer receives stock from the distributor and keeps the lot reference for stock checks and any recall.',
    fields:[['Input',packLot],['Supplier',participantNames.distributor]],sources:['moh','kpdn']},
  lookup:{name:'Consumer lookup',caption:'Sample public view',art:'phone',detail:'The consumer enters a lot ID and retrieves a public summary with no staff credentials or private reports.'},
  staff:{name:'Slaughterer',caption:'Sample operator',art:'checker',detail:'The operator’s Tauliah Penyembelih is an individual authorisation. A premises certificate covers a different subject.',
    fields:[['Mock credential','Tauliah example 2411'],['Recorded check','Issuer, expiry and assigned role']],sources:['manual','amendment']},
  checker:{name:'Halal checker',caption:'Human verification',art:'checker',detail:'The on-site checker observes the applicable process, records exceptions and confirms the report used in this mockup. Certification auditors from the competent authority carry out a separate assessment.',sources:['manual','amendment']},
  manual:{name:'Manual report',caption:'Document + counts',art:'M11',detail:'The classroom report stores the daily count, exceptions and who checked them. The operational record can be digitised for traceability.',sources:['manual','amendment']},
  monitor:{name:'Line monitoring',caption:'Device observations',art:'monitor',detail:'Monitoring equipment can support counts and exception flags. The halal checker checks the observations and verifies the report.'},
  submission:{name:'Evidence submission',caption:'Production 2411',art:'M04',detail:'The proposed submission links the batch and authorised roles to supporting records. An encrypted or access-controlled evidence store is a future design option.'},
  store:{name:'Evidence store',caption:'Off-chain documents',art:'M12',detail:'The proposal keeps full documents behind access controls and shares an ID and SHA-256 fingerprint to verify a retrieved document.'},
  rules:{name:'Contract checks',caption:'Evidence eligibility',art:'M06',detail:'The classroom contract checks whether the submitted information meets its stated requirements. Missing evidence can delay or block a proposal.'},
  peers:{name:'Validator peers',caption:'Record agreement',art:'M08',detail:'Validators agree on which eligible records to order and record. This mockup demonstrates PBFT. Choosing the future consensus protocol is a separate design decision.'},
  ledger:{name:'Linked ledger',caption:'Traceable records',art:'M10',detail:'Hash links and shared records make later changes easier to detect. An authorised auditor can still need original evidence and a physical inspection.'},
}

export type PieceId='farm'|'plant'|'distributor'|'authority'|'certificate'|'batch'|'receipt'|'processor'|'package'|'carrier'|'cold'|'retailer'|
  'lookup'|'staff'|'checker'|'manual'|'monitor'|'submission'|'store'|'rules'|'peers'|'ledger'
export type FoundationLink=readonly [PieceId,PieceId,'goods'|'record'|'gap']
export interface FoundationStep {
  label:string
  title:string
  actions:WalkthroughActions
  pieces:readonly PieceId[]
  links?:readonly FoundationLink[]
  fields?:readonly Row[]
  note?:string
  sources?:readonly Source[]
}

export const introFoundation:readonly FoundationStep[]=[
  {label:'The route',title:'Follow one batch',pieces:['farm','plant','distributor'],links:[['farm','plant','goods'],['plant','distributor','goods']],
    actions:[
      ['Supplier (Company A)','sends 100 chickens in Batch 2411.'],
      ['Slaughter House (Company B)','receives and processes the chickens.'],
      ['Distributor (Company C)','takes the packed chicken to retailers.'],
    ],
    fields:[['Classroom batch',caseStudy.batch],['Quantity','100 chickens']],
    note:'Chicken is our example. The traceability design could also cover eligible livestock such as cattle or goats, with evidence rules tailored to each species.'},
  {label:'Risks',title:'Spot three record risks',pieces:['certificate','receipt','batch'],
    actions:[
      ['Facility certificate','can look real even when someone has copied it.'],
      ['Intake receipt','can keep the same number even when the chicken count changes.'],
      ['Flock ID tag','helps you look up the batch. A missing handover record leaves a gap in its history.'],
    ],
    fields:[['Certificate','Check issuer and scope'],['Receipt','Compare the fingerprint'],['Batch history','Check each handover']],
    note:'Select the certificate or the receipt to compare sample records.'},
  {label:'Custody gap',title:'Follow the missing handover',pieces:['batch','receipt'],links:[['batch','receipt','gap']],
    actions:[
      ['Flock ID tag and Intake receipt','both show Batch 2411.'],
      ['Dispatch record','shows when the Supplier sent the batch and connects the farm’s record to the Slaughter House’s receipt.'],
    ],
    note:'Compare the two trails to see what can be traced from the stored records.'},
  {label:'Link records',title:'Connect evidence to an event',pieces:['batch','certificate','receipt'],links:[['batch','receipt','record'],['certificate','receipt','record']],
    actions:[
      ['Intake receipt','links the Flock ID tag for Batch 2411 with the Facility certificate reference.'],
      ['Proof of Halal (POH)','uses those links in this student mockup so a reviewer can find the records behind the receipt.'],
    ],
    note:'The official certification process is shown separately on Page 2.'},
  {label:'Limits',title:'What a shared ledger can show',pieces:['rules','peers','ledger'],links:[['rules','peers','record'],['peers','ledger','record']],
    actions:[
      ['Contract checks','check if the submission meets the rules.'],
      ['Validator peers','agree on which records to save and in what order. This agreement is called consensus.'],
      ['Linked ledger','shows what was saved, when and by whom.'],
    ],
    note:'Official certification and physical compliance are assessed by the competent halal authority. A valid fingerprint or consensus result cannot establish what happened on-site.'},
]

export const chainFoundation:readonly FoundationStep[]=[
  {label:'Farm',title:'Register the flock at the farm',pieces:['farm','batch'],links:[['farm','batch','record']],
    actions:[
      ['Supplier (Company A)','registers 100 chickens as Batch 2411.'],
      ['Flock ID tag','gives everyone the same batch number to use when they record a handover.'],
    ],
    fields:[['Recorded custodian','Supplier · FARM-001'],['Record','Registration 2411'],['Count','100 chickens']]},
  {label:'Certification',title:'Where the halal authority fits',pieces:['authority','certificate','plant'],links:[['authority','certificate','record'],['certificate','plant','record']],
    actions:[
      ['Halal authority','reviews the application and checks the site. This is JAKIM or the relevant state authority (MAIN/JAIN).'],
      ['Facility certificate','is issued to the Slaughter House if the application is approved. The chickens travel from the Supplier to the Slaughter House.'],
    ],
    note:'MYeHALAL is Malaysia’s existing certification system. POH proposes a separate evidence and traceability view for authorised reviewers.',sources:['manual','amendment','cert']},
  {label:'Slaughter',title:'Receive and record production',pieces:['farm','plant','receipt'],links:[['farm','plant','goods'],['plant','receipt','record']],
    actions:[
      ['Slaughter House (Company B)','receives Batch 2411 from the Supplier and records its arrival on Intake receipt 1042.'],
      ['Production records','show who did the work, which checks were done and any problems they found.'],
    ],
    note:'DVS oversees veterinary matters such as slaughterhouse management. Halal certification is handled by the competent halal authority.',sources:['dvs','manual']},
  {label:'Packing',title:'Give packaged output a traceable lot',pieces:['batch','processor','package'],links:[['batch','processor','goods'],['processor','package','record']],
    actions:[
      ['Packing team','at the Slaughter House groups the packed chicken as Pack lot 2411-A.'],
      ['Pack lot','links the packs back to Batch 2411 so a reviewer can find where the chicken came from.'],
    ],
    fields:[['Parent','Batch 2411'],['Child',packLot],['Example records','Packing count, segregation and label reference']],sources:['amendment']},
  {label:'Transport',title:'Record the custody transfer',pieces:['processor','carrier','distributor'],links:[['processor','carrier','goods'],['carrier','distributor','goods']],
    actions:[
      ['Carrier','picks up the packs from the Packing team and delivers them to the Distributor.'],
      ['Handover record','shows who sent and received the packs, the lot number, and when and in what condition they arrived.'],
    ],
    fields:[['Shipment','Shipment 2411-A'],['Lot',packLot],['Incoming custodian','Distributor']]},
  {label:'Storage',title:'Record the cold-store arrival',pieces:['carrier','cold','package'],links:[['carrier','cold','goods'],['cold','package','record']],
    actions:[
      ['Carrier','delivers Pack lot 2411-A to the Cold store.'],
      ['Cold store','matches the pack lot to the arrival record and logs where and how it is stored.'],
    ],
    fields:[['Stored lot',packLot],['Example evidence','Storage receipt and temperature log']],sources:['moh']},
  {label:'Retail',title:'Send packaged product to the retailer',pieces:['distributor','retailer','package'],links:[['distributor','retailer','goods'],['retailer','package','record']],
    actions:[
      ['Distributor (Company C)','sends the packed chicken to the Retailer.'],
      ['Retailer','checks the Pack lot number when the stock arrives and saves it for a lookup or recall.'],
    ],
    note:'KKM oversees food safety and hygiene. KPDN enforces halal trade-description and marking rules.',sources:['moh','kpdn']},
  {label:'Consumer',title:'Trace a pack back to its source',pieces:['package','lookup','ledger'],links:[['package','lookup','record'],['lookup','ledger','record']],
    actions:[
      ['Pack lot','shows the number to enter in Consumer lookup. Try 2411-A.'],
      ['Linked ledger','provides a public summary with the source batch and the recorded handovers.'],
    ],
    note:'The lookup is a classroom example. The official certification decision remains with the competent halal authority.',sources:['cert']},
]

export function evidenceFoundation(method:Method):readonly FoundationStep[] {
  const assisted=method==='modern'
  const evidence=assisted ? 'monitor' : 'manual'
  return [
    {label:'People',title:'Identify the people and their credentials',pieces:['staff','checker','certificate'],
      actions:[
        ['Slaughterer','has a personal authorisation called a Tauliah Penyembelih. The Halal checker reviews the work.'],
        ['Facility certificate','covers the Slaughter House site and its approved activity.'],
      ],
      fields:[['Staff record','Tauliah reference, validity and assigned role'],['Plant record','Facility SPHM reference and activity']],
      note:'Show fictional references in POH. Keep copies and personal details available only to authorised reviewers.',sources:['manual','amendment']},
    {label:'Observe',title:assisted ? 'Observe with monitoring assistance' : 'Observe the manual process',pieces:['plant','checker',evidence],links:[['plant','checker','record'],['checker',evidence,'record']],
      actions:assisted ? [
        ['Halal checker','watches the work at the Slaughter House and reviews what the device records.'],
        ['Line monitoring','helps the checker spot things to review.'],
      ] : [
        ['Halal checker','watches the work at the Slaughter House and notes problems in the Manual report.'],
        ['Tasmiyah','is the recitation called for during slaughter in the amended domestic manual. The checker needs to observe what the slaughterer does.'],
      ],
      note:assisted ? 'Mechanical slaughter is a separate method with applicable conditions, including human responsibility. This mockup makes no decision on whether a particular machine or setup qualifies.' :
        'A POH report can say who observed the work and what they saw. The observer checks whether the slaughterer said the tasmiyah. A radio playing the azan only shows what was broadcast.',sources:assisted ? ['manual','amendment','mechanical'] : ['manual','amendment']},
    {label:'Count',title:assisted ? 'Reconcile the device count' : 'Reconcile the manual count',pieces:['batch',evidence,'checker'],links:[['batch',evidence,'record'],[evidence,'checker','record']],
      actions:assisted ? [
        ['Line monitoring','counts the chickens and flags anything unusual.'],
        ['Halal checker','compares the device count with the number received under Batch 2411.'],
      ] : [
        ['Manual report','shows how many chickens came in and how many were processed.'],
        ['Halal checker','matches both counts to Batch 2411 and records rejected items or other problems.'],
      ],
      fields:[['Batch 2411 received','100 chickens'],['Example recorded output','100 chickens'],['Exceptions in this run','None recorded']],sources:['manual','amendment']},
    {label:'Record',title:assisted ? 'Prepare the equipment and monitoring evidence' : 'Prepare the signed inspection report',pieces:[evidence,'store'],links:[[evidence,'store','record']],
      actions:[
        assisted ? ['Line monitoring','provides the equipment reference, what the device saw, when it saw it, and any problems.'] :
          ['Manual report','includes the counts, any problems and a proposed entry for tool condition, who checked it and when.'],
        ['Evidence store',assisted ? 'keeps the monitoring record and the checker’s review.' : 'keeps the signed report.'],
      ],
      note:'The amended domestic manual specifies suitable, sharp slaughter knives. The POH upload fields and the timing of each upload are design proposals for later review.',sources:['manual','amendment']},
    {label:'Attest',title:'Record the checker’s verification',pieces:[evidence,'checker','submission'],links:[[evidence,'checker','record'],['checker','submission','record']],
      actions:[
        ['Halal checker',assisted ? 'reviews the Line monitoring record and signs off in the example.' : 'reviews and signs off on the Manual report in the example.'],
        ['Evidence submission','records who checked it and when. This sign-off is simulated.'],
      ],
      fields:[['Sign-off','Checker’s classroom attestation'],['Evidence branch',assisted ? 'Verified monitoring record' : 'Signed manual inspection report'],['Audit trail','Time, references and exceptions']]},
    {label:'Submit',title:'Review what would be submitted',pieces:['store','submission','rules'],links:[['store','submission','record'],['submission','rules','record']],
      actions:[
        ['Evidence submission','lists Batch 2411 and links to the full record in the Evidence store.'],
        ['Contract checks','show what the submission needs. Use the preview button to create a digital fingerprint for the classroom record.'],
      ],
      note:'The proposed extras explain the future workflow. Page 6 uses the existing smaller simulation payload.'},
    {label:'Review',title:'Route evidence to the matching contract check',pieces:['submission','rules','peers'],links:[['submission','rules','record'],['rules','peers','record']],
      actions:[
        ['Contract checks',assisted ? 'check the monitoring record, registered equipment and the checker’s sign-off.' :
          'check the signed Manual report and compare the recorded counts.'],
        ['Validator peers','get the proposed record after the evidence passes the checks.'],
      ],
      note:'The validator decision orders eligible records. The certification decision belongs to the competent halal authority.'},
  ]
}
