import type { KitId } from './kit'
import type { WalkthroughActions } from './components/RecordDetails'

export type ScenarioInput=readonly (readonly [string,string])[]

interface FailureScenario {
  title:string
  setup:WalkthroughActions
  input:ScenarioInput
  subject:KitId
  subjectLabel:string
  check:KitId
  checkLabel:string
  rule:WalkthroughActions
  response:string
  limit:string
}

export const failureScenarios={
  forged:{
    title:'Forged certificate',subject:'M03',subjectLabel:'Certificate',check:'M06',checkLabel:'Certificate check',
    setup:[
      ['Slaughter House (Company B)','sends a production record with a Certificate that looks right for the site and work.'],
      ['Certificate','comes from an issuer outside the trusted classroom list.'],
    ],
    input:[['Certificate','Certificate 2411'],['Issuer in trusted registry','No'],['Credential signature','Invalid in this example']],
    rule:[
      ['Certificate check (SC02)','checks who issued the Certificate and whether its signature is valid.'],
      ['Production check (SC03.3)','holds this request back because the Certificate fails those checks.'],
    ],
    response:'Ask the authorised issuer to confirm the Certificate. Compare the submitted copy with the one on file.',
    limit:'Check who issued the Certificate even when it looks real.',
  },
  expired:{
    title:'Expired certificate',subject:'M03',subjectLabel:'Certificate',check:'M06',checkLabel:'Date check',
    setup:[
      ['Certificate','comes from a trusted issuer in the example.'],
      ['Slaughter House (Company B)','records work that took place after the Certificate expired.'],
    ],
    input:[['Certificate','Certificate 2411'],['Valid until','1 November 2026, 00:00 UTC'],['Production time','28 November 2026, 04:00 UTC']],
    rule:[
      ['Date check (SC02)','compares the date of the work with the Certificate’s start and end dates.'],
      ['Production check (SC03.3)','fails because this Certificate had expired when the work took place.'],
    ],
    response:'Check which Certificate was valid when the work happened and review the records affected.',
    limit:'For earlier work, you need a Certificate that was valid at the time.',
  },
  duplicate:{
    title:'Duplicate batch ID',subject:'M01',subjectLabel:'Flock ID tag',check:'M06',checkLabel:'Registration check',
    setup:[
      ['Supplier (Company A)','tries to give another group of chickens the same Flock ID tag number, Batch 2411.'],
      ['Block 01','already has a record for that number.'],
    ],
    input:[['Submitting role','Supplier'],['Requested batch','Batch 2411'],['Existing event','Registration 2411 · Block 01']],
    rule:[
      ['Registration check (SC01)','looks for the number in the existing batch records.'],
      ['Duplicate ID','would mix the histories of two different groups of chickens.'],
    ],
    response:'Check whether the record is for the original group. Give a different group its own batch number.',
    limit:'Each batch needs its own number so its history can be found.',
  },
  manual:{
    title:'Missing signed manual report',subject:'M11',subjectLabel:'Manual evidence',check:'M06',checkLabel:'Traditional check',
    setup:[
      ['Slaughter House (Company B)','sends a count of 100 chickens.'],
      ['Manual evidence','is missing the signed inspection report for the traditional method.'],
    ],
    input:[['Method','Traditional inspection'],['Count recorded','100 chickens'],['Signed inspection report','Missing']],
    rule:[
      ['Traditional check (SC03.7)','looks for a signed report from the inspection team.'],
      ['Production request','fails the check because the signed report is missing.'],
    ],
    response:'Ask the inspection team for the signed report. Check that it covers this batch before sending the request again.',
    limit:'The count and the signed report are separate pieces of evidence.',
  },
  sensor:{
    title:'Invalid monitoring evidence',subject:'M11',subjectLabel:'Monitoring evidence',check:'M06',checkLabel:'Modern check',
    setup:[
      ['Slaughter House (Company B)','uses a registered device and includes the human checker’s sign-off.'],
      ['Monitoring evidence','fails the check on the device report.'],
    ],
    input:[['Method','Modern monitoring'],['Equipment','Registered classroom device'],['Monitoring verification','Failed'],['Human attestation','Present']],
    rule:[
      ['Modern check (SC03.7)','needs registered equipment, a report that passes verification and a human sign-off.'],
      ['Device report','fails verification in this example.'],
    ],
    response:'Review the device and its report with the inspection team before sending the evidence again.',
    limit:'Device readings help the human checker review what happened.',
  },
  unauthorised:{
    title:'Unauthorised participant',subject:'M04',subjectLabel:'Production request',check:'M07',checkLabel:'Permission check',
    setup:[
      ['Distributor (Company C)','signs and sends a Production request.'],
      ['Slaughter House (Company B)','is the company allowed to send this type of record in the example.'],
    ],
    input:[['Submitting role','Distributor'],['Requested event','Production 2411'],['Permitted role','Slaughter House']],
    rule:[
      ['Permission check (CR03 and SC03.2)','checks whether the sender is allowed to submit this kind of record.'],
      ['Production request','has a matching signature and fails the permission check.'],
    ],
    response:'Check the sender’s registered role and send the request to the Slaughter House team.',
    limit:'The signature tells you who sent the record. A separate check tells you what they are allowed to send.',
  },
  one:{
    title:'One silent validator',subject:'M09',subjectLabel:'Candidate block',check:'M08',checkLabel:'Validator peers',
    setup:[
      ['Candidate block','passes the checks.'],
      ['Validator D','stays silent. Validators A, B and C keep sending messages.'],
    ],
    input:[['Candidate','Block 04 · Production 2411'],['Responding','Validators A, B and C'],['Silent','Validator D']],
    rule:[
      ['Validator peers (CR10)','each need three matching commit messages from different validators after preparing the block.'],
      ['Validators A, B and C','each get enough messages to save the block and send matching replies.'],
    ],
    response:'Check the three copies with the new block. Bring Validator D back and compare the last block in its copy.',
    limit:'Here the lead validator and the other responding validators follow the rules.',
  },
  two:{
    title:'Two silent validators',subject:'M09',subjectLabel:'Candidate block',check:'M08',checkLabel:'Validator peers',
    setup:[
      ['Candidate block','passes the checks.'],
      ['Validators C and D','stay silent. Only A and B respond.'],
    ],
    input:[['Candidate','Block 04 · Production 2411'],['Responding','Validators A and B'],['Silent','Validators C and D']],
    rule:[
      ['Validator peers','need matching prepare messages from two backups. Only one backup responds.'],
      ['Commit check (CR10)','cannot pass in this run. All four copies stay at Block 03.'],
    ],
    response:'Keep the saved intake record. Find out why C and D stayed silent and follow the network’s recovery steps before retrying.',
    limit:'This example is set up to handle one silent validator. Here, two stay silent.',
  },
  altered:{
    title:'Altered block copy',subject:'M09',subjectLabel:'Sandbox block',check:'M07',checkLabel:'Hash check',
    setup:[
      ['Sandbox block','shows 99 chickens in the test copy of Production 2411.'],
      ['Saved Block 04','shows the original count of 100 chickens.'],
    ],
    input:[['Trusted block','Block 04'],['Committed quantity','100 chickens'],['Sandbox quantity','99 chickens']],
    rule:[
      ['Hash check (CR09)','uses SHA-256 to make a new digital fingerprint from the test block in the same format.'],
      ['Changed count','produces a fingerprint that differs from the saved one.'],
    ],
    response:'Compare the test copy with an authorised validator’s saved record. Find out how the count changed.',
    limit:'The different fingerprint shows a change. Finding who made it takes a separate investigation.',
  },
  contamination:{
    title:'Contamination after approval',subject:'M04',subjectLabel:'Violation report',check:'M06',checkLabel:'SC07 decision',
    setup:[
      ['Slaughter House safety officer','reports contamination after Production 2411 is saved.'],
      ['Violation report','links the new finding to the same batch, Batch 2411.'],
    ],
    input:[['Reporting role','Slaughter House safety officer'],['Report','Violation 2411'],['Earlier event','Production 2411 · Block 04']],
    rule:[
      ['SC07 decision','checks who filed the report and whether this batch can be put on hold or recalled.'],
      ['Validator peers','can record the decision in Block 05 after they agree. The original Production 2411 record stays in the history.'],
    ],
    response:'Stop sending the batch in POH. Separate the affected stock and follow the applicable safety and recall procedures.',
    limit:'People in the supply chain must act on the hold or recall.',
  },
  dishonest:{
    title:'False report from an authorised checker',subject:'M11',subjectLabel:'Signed inspection',check:'M06',checkLabel:'Evidence checks',
    setup:[
      ['Signed inspection','says there were 100 chickens.'],
      ['Independent count','finds 95 chickens in this example.'],
    ],
    input:[['Signed report','100 chickens'],['Independent count','95 chickens'],['Checker','Authorised in the simulation']],
    rule:[
      ['Evidence checks (SC03 and CR02)','see the submitted count of 100 and a matching simulated signature. The false report passes those checks.'],
      ['Independent inspection','finds a different count outside the records POH checked.'],
    ],
    response:'Ask for an independent inspection. Have an authorised person record the correction or file a Violation report.',
    limit:'The ledger shows what was reported and by whom. On-site checks are needed to confirm what happened.',
  },
} as const satisfies Record<string,FailureScenario>

export type FailureScenarioId=keyof typeof failureScenarios
export type HoldDecision='Hold' | 'Recall'
