import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, PanelRight } from 'lucide-react'
import { buildKitHistory, caseStudy, kit, participantNames, type BoardStep, type KitId } from '../kit'
import KitTabletop, { type TabletopLesson } from '../KitTabletop'
import {
  collectEvidence, contractModules, draftProduction, prepareCandidate, productionCertificate, serializeRecord,
  signProduction, stageCandidate, validateProduction, type Candidate, type Check, type EvidenceExample, type Method,
  type ProductionDraft, type ProductionEvidence, type SignedProduction, type Validation,
} from '../production'
import type { Playback } from '../useLessonPlayer'
import { readEvidenceMethod, rememberEvidenceMethod } from '../evidencePreference'
import { Fields, StepActions, type WalkthroughActions } from './RecordDetails'
import { DiagramWithCard, type TabletopCardData } from './TabletopCard'
import Timeline from './Timeline'

const steps=[
  {label:'Select batch',title:'Select the batch and participant',pieces:['M01'],links:[],
    actions:[
      ['Supplier','select the farm to use Batch 2411 for the production record. The Batch ID tag is in the detail card.'],
      ['Slaughter House (Company B)','choose it as the company sending the record.'],
    ],path:'Registered flock → production input'},
  {label:'Collect evidence',title:'Collect and fingerprint the evidence',pieces:['M03','M11','M12'],links:[['M01','M11'],['M11','M12']],
    actions:[
      ['Evidence input','choose a manual or monitoring report for Batch 2411.'],
      ['Evidence store','keeps the report. SHA-256 makes a digital fingerprint so POH can check later if the report changed.'],
      ['Halal certificate','shows which site and work the sample certificate covers.'],
    ],path:'Inspection record → evidence store'},
  {label:'Draft transaction',title:'Create the unsigned transaction',pieces:['M04'],links:[['M03','M04'],['M12','M04']],
    actions:[
      ['Transaction','is the production record the Slaughter House is preparing to send. It lists the batch, Intake receipt and Halal certificate references.'],
      ['Evidence store','provides the report ID and digital fingerprint for that record.'],
    ],path:'Certificate and evidence references → transaction'},
  {label:'Sign',title:'Sign with the classroom wallet',pieces:['M02'],links:[['M02','M04']],
    actions:[
      ['Slaughter House (Company B)','uses the Signing wallet to sign the Transaction.'],
      ['Simulated signature','keeps the signer’s name and a digital fingerprint of what was signed.'],
    ],path:'Signing wallet → production transaction'},
  {label:'Submit',title:'Submit to the pending tray',pieces:['M05'],links:[['M04','M05']],
    actions:[
      ['Slaughter House (Company B)','sends its signed Transaction to POH.'],
      ['Pending tray','holds the record until POH checks it.'],
    ],path:'Signed production record → pending tray'},
  {label:'Validate',title:'Run the business and protocol checks',pieces:['M06','M07'],links:[['M05','M06']],
    actions:[
      ['Contract checks','apply the production rules (SC03) to the certificate, counts and evidence.'],
      ['Protocol rules','check the Transaction, including the signature and whether the sender is allowed to submit it.'],
    ],path:'Pending tray → SC03 and request rules'},
  {label:'Form candidate',title:'Prepare a candidate for PBFT',pieces:['M09'],links:[['M06','M09'],['M07','M09']],
    actions:[
      ['Candidate block','holds the Transaction if it passed both checks. POH calculates a SHA-256 fingerprint for the block.'],
      ['Validator peers','check this proposed block in the PBFT lesson on Page 7.'],
    ],path:'Eligible transaction → candidate block'},
] as const satisfies readonly (BoardStep & {label:string,actions:WalkthroughActions,path:string})[]

const labels={M04:'Transaction',M11:'Evidence input'}
const captions={'M01-M11':'Batch ID','M11-M12':'Evidence record','M04-M05':'Signed record'}
const board:TabletopLesson={steps,history:buildKitHistory(steps),labels,captions}
const withheldSteps=[...steps.slice(0,-1),{...steps[6],pieces:[],links:[]}]
const withheldBoard:TabletopLesson={...board,steps:withheldSteps,history:buildKitHistory(withheldSteps)}
const participants=Object.values(participantNames)
const batchQuantity=`${caseStudy.chickens} chickens`
const evidenceExamples={
  complete:'Complete classroom record',missing:'Missing method evidence',changed:'Document changed after signing',unavailable:'Document unavailable during review',
} as const

interface Flow {
  actor:string
  selectedBatch:boolean
  method:Method
  example:EvidenceExample
  evidence?:ProductionEvidence
  draft?:ProductionDraft
  signed?:SignedProduction
  queued:boolean
  validation?:Validation
  candidate?:Candidate
}

const opening:Flow={actor:'',selectedBatch:false,method:'traditional',example:'complete',queued:false}

function RecordJson({title,record}: {title:string,record:unknown}) {
  return <details className="inspector-disclosure"><summary>{title}</summary>
    <pre className="transaction-json">{JSON.stringify(JSON.parse(serializeRecord(record)),null,2)}</pre>
  </details>
}

function CheckResults({checks}: {checks:readonly Check[]}) {
  return <ul className="transaction-checks">{checks.map(item=><li key={item.id}>
    <div><strong>{item.id} · {item.label}</strong><span data-state={item.status}>{item.status}</span></div>
    <p>{item.detail}</p>
  </li>)}</ul>
}

export default function TransactionLesson() {
  const [step,setStep]=useState(0)
  const [flow,setFlow]=useState<Flow>(()=>({...opening,method:readEvidenceMethod()}))
  const [selected,setSelected]=useState<KitId | null>(null)
  const [contractId,setContractId]=useState<string>('SC03')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const generation=useRef(0)
  const stage=useRef<HTMLElement>(null)
  const detailHeading=useRef<HTMLHeadingElement>(null)

  const {actor,selectedBatch,method,example,evidence,draft,signed,queued,validation,candidate}=flow
  const wrongRole=actor!=='' && actor!==participantNames.slaughterHouse
  const ready=actor===participantNames.slaughterHouse && selectedBatch
  const available=validation ? 7 : queued ? 6 : signed ? 5 : draft ? 4 : evidence ? 3 : ready ? 2 : 1
  const current=steps[step]
  const candidateAllowed=validation?.outcome==='Eligible'
  const activeBoard=candidateAllowed ? board : withheldBoard
  const clock:Playback={step,mode:'paused',elapsed:0,startedAt:0}
  const contract=contractModules.find(item=>item.id===contractId) ?? contractModules[2]

  useLayoutEffect(()=>{
    if (!selected) return
    detailHeading.current?.focus({preventScroll:true})
    if (matchMedia('(max-width:680px)').matches) detailHeading.current?.scrollIntoView({block:'nearest'})
  },[selected])

  function updateInput(fields:Partial<Pick<Flow,'actor' | 'selectedBatch' | 'method' | 'example'>>) {
    if (fields.method) rememberEvidenceMethod(fields.method)
    generation.current++
    stageCandidate(null)
    setBusy(false)
    setError('')
    setFlow(input=>({...opening,actor:input.actor,selectedBatch:input.selectedBatch,method:input.method,example:input.example,...fields}))
  }

  function inspect(id:KitId) {
    if (step===0 && id==='M01' && !selectedBatch) updateInput({selectedBatch:true})
    setSelected(id)
  }

  function returnToStep() {
    setSelected(null)
    document.getElementById('inspect-'+selected)?.focus()
  }

  function visit(index:number,pointer=false) {
    if (index<0 || index>=available || busy) return
    setStep(index)
    setSelected(null)
    setError('')
    if (pointer && matchMedia('(max-width:680px)').matches) {
      stage.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
    }
  }

  function reset() {
    generation.current++
    stageCandidate(null)
    setBusy(false)
    setError('')
    setSelected(null)
    setContractId('SC03')
    setStep(0)
    setFlow({...opening,method:readEvidenceMethod()})
  }

  async function run(action:()=>Promise<Partial<Flow>>) {
    if (busy) return
    const token=++generation.current
    setBusy(true)
    setError('')
    try {
      const fields=await action()
      if (generation.current===token) {
        if (fields.candidate) stageCandidate(fields.candidate)
        setFlow(input=>({...input,...fields}))
      }
    } catch {
      if (generation.current===token) setError('SHA-256 is unavailable. Try again in a secure browser context.')
    } finally {
      if (generation.current===token) setBusy(false)
    }
  }

  const nameFor=(id:KitId)=>activeBoard.labels[id] ?? kit[id].label
  const protocol=candidate?.protocol ?? validation?.protocol
  const evidenceFields=evidence && <>
    <Fields rows={[
      ['Document',evidence.record.id],['Method',evidence.record.method==='traditional' ? 'Traditional' : 'Modern'],
      ['Evidence record',evidence.record.report.type],['Stored SHA-256',<code>{evidence.digest}</code>],
    ]}/>
    <RecordJson title="View evidence document" record={evidence.record}/>
  </>
  const draftFields=draft && <>
    <Fields rows={[
      ['Transaction',draft.id],['Batch',draft.batchId],['Quantity',`${draft.quantity} ${draft.unit}`],
      ['Certificate',draft.certificateId],['Evidence',draft.evidenceId],['Status',step>=3 && signed ? 'Signed (simulated)' : 'Unsigned'],
    ]}/>
    <RecordJson title="View transaction payload" record={draft}/>
  </>
  const signingFields=signed && <Fields rows={[
    ['Signer',signed.signature.signer],['Signature','Simulated'],['Payload SHA-256',<code>{signed.signature.payloadDigest}</code>],
  ]}/>
  const candidateFields=candidate && <>
    <Fields rows={[
      ['Candidate block',candidate.body.index],['Timestamp',candidate.body.timestamp],
      ['Previous hash',<code>{candidate.body.previousHash}</code>],['Candidate SHA-256',<code>{candidate.digest}</code>],['Status','Ready for PBFT'],
    ]}/>
    <RecordJson title="View candidate block body" record={candidate.body}/>
  </>
  const contractPanel=<>
    <label className="example-choice">Contract module
      <select value={contractId} onChange={event=>setContractId(event.target.value)}>
        {contractModules.map(item=><option key={item.id} value={item.id}>{item.id} · {item.name}</option>)}
      </select>
    </label>
    <p>{contract.description}</p>
    {contract.id==='SC03' ? validation && <>
      <CheckResults checks={validation.business}/>
      <details className="inspector-disclosure"><summary>Compare evidence fingerprints</summary>
        <Fields rows={[
          ['Transaction reference',<code>{draft?.evidenceHash}</code>],
          ['Retrieved evidence',validation.retrievedDigest ? <code>{validation.retrievedDigest}</code> : 'Unavailable'],
        ]}/>
      </details>
    </> :
      <p className="model-limit">Reference module. This transaction runs SC03 Production.</p>}
  </>
  const protocolPanel=protocol ? <CheckResults checks={protocol}/> :
    <p>The request checks are available after validation. Candidate and quorum checks appear in their respective phases.</p>

  function componentDetails(id:KitId):ReactNode {
    switch (id) {
      case 'M01': return <Fields rows={[
        ['Batch',caseStudy.batch],['Origin',participantNames.supplier],['Intake count',batchQuantity],['Intake reference',caseStudy.receipt],
      ]}/>
      case 'M02': return signingFields ?? <p>Signs the production payload for the Slaughter House in the classroom simulation.</p>
      case 'M03': return <Fields rows={[
        ['Sample certificate',productionCertificate.id],['Site',productionCertificate.site],['Activity',productionCertificate.activity],['Validity',caseStudy.certificate.validity],
      ]}/>
      case 'M04': return draftFields ?? <p>Holds the production fields and references when the draft is created.</p>
      case 'M05': return <p>{queued ? 'Production 2411 is in the pending tray. It awaits checks and commitment.' : 'The signed record enters the tray when submitted.'}</p>
      case 'M06': return contractPanel
      case 'M07': return protocolPanel
      case 'M09': return candidateFields ?? <p>This block is prepared from the eligible transaction and the classroom ledger tip.</p>
      case 'M11': return evidenceFields ?? <p>The report represents a signed manual inspection or verified monitoring with human attestation.</p>
      case 'M12': return evidenceFields ?? <p>The full evidence document stays in this store. The transaction carries its ID and fingerprint.</p>
      default: return <p>{kit[id].role}</p>
    }
  }

  const selectionMessage=wrongRole ? 'The Slaughter House submits this production example.' :
    !actor ? 'Choose the submitting participant.' : !selectedBatch ? 'Select the Supplier to attach the registered batch.' :
    `${caseStudy.batch} is selected for the Slaughter House’s production record.`

  function stepDetails() {
    switch (step) {
      case 0: return <>
        <label className="example-choice">Submitting participant
          <select value={actor} onChange={event=>updateInput({actor:event.target.value})}>
            <option value="">Choose a participant</option>
            {participants.map(name=><option key={name}>{name}</option>)}
          </select>
        </label>
        <div className={'finding'+(wrongRole ? ' caution' : '')} role="status">
          <strong>{ready ? 'Selection ready' : wrongRole ? 'Participant cannot submit' : 'Selection incomplete'}</strong>
          <p>{selectionMessage}</p>
        </div>
      </>
      case 1: return <>
        <label className="example-choice">Evidence method
          <select disabled={busy} value={method} onChange={event=>updateInput({method:event.target.value as Method})}>
            <option value="traditional">Traditional · Manual inspection</option>
            <option value="modern">Modern · Assisted monitoring</option>
          </select>
        </label>
        <label className="example-choice">Evidence example
          <select disabled={busy} value={example} onChange={event=>updateInput({example:event.target.value as EvidenceExample})}>
            {Object.entries(evidenceExamples).map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {evidenceFields ?? <button className="production-action" disabled={busy} onClick={()=>run(async()=>({evidence:await collectEvidence(method,example)}))}>Collect and hash evidence</button>}
      </>
      case 2: return draftFields ?? <button className="production-action" onClick={()=>evidence && setFlow({...flow,draft:draftProduction(actor,evidence)})}>Create unsigned transaction</button>
      case 3: return signingFields ?? <button className="production-action" disabled={busy} onClick={()=>draft && run(async()=>({signed:await signProduction(draft)}))}>Sign transaction (simulated)</button>
      case 4: return queued ? <p className="production-result">Production 2411 is pending validation.</p> :
        <button className="production-action" onClick={()=>signed && setFlow({...flow,queued:true})}>Submit to pending tray</button>
      case 5: return <>
        {validation ? <div className={'finding'+(candidateAllowed ? '' : ' caution')} role="status">
          <strong>{validation.outcome}</strong>
          <p>{candidateAllowed ? 'The submitted record can be used in a candidate.' :
            validation.outcome==='Held for review' ? 'Retrieve the full evidence before preparing a candidate.' : 'Resolve the failed checks before preparing a candidate.'}</p>
        </div> : <button className="production-action" disabled={busy} onClick={()=>queued && signed && evidence && run(async()=>({validation:await validateProduction(signed,evidence)}))}>Run validation</button>}
        {contractPanel}
        <details className="inspector-disclosure"><summary>Ten protocol rules</summary>{protocolPanel}</details>
      </>
      case 6: return candidateAllowed ? <>
        {candidateFields ?? <button className="production-action" disabled={busy} onClick={()=>signed && validation && run(async()=>({candidate:(await prepareCandidate(signed,validation)) ?? undefined}))}>Prepare candidate</button>}
        {candidate && <details className="inspector-disclosure"><summary>Proposal and commitment rules</summary><CheckResults checks={candidate.protocol.slice(7)}/></details>}
        {candidate && <a className="production-action consensus-link" href="?page=7">Open PBFT consensus <ArrowRight size={14}/></a>}
      </> : <div className="finding caution" role="status"><strong>Candidate withheld</strong><p>{validation?.outcome}. Return to validation to review the reason.</p></div>
    }
  }

  const status=step===0 ? ready ? 'Selection ready' : 'Select batch and participant' :
    step===1 ? evidence ? 'Evidence fingerprint recorded' : 'Evidence to collect' :
    step===2 ? draft ? 'Draft created' : 'Draft to create' : step===3 ? signed ? 'Signed (simulated)' : 'Awaiting signature' :
    step===4 ? queued ? 'Pending validation' : 'Ready to submit' : step===5 ? validation?.outcome ?? 'Awaiting checks' :
    candidate ? 'Ready for PBFT' : candidateAllowed ? 'Candidate to prepare' : 'Candidate withheld'

  const cards:readonly TabletopCardData[]=[
    {title:kit.M01.label,value:`${caseStudy.batch} · ${batchQuantity}`,detail:selectedBatch ? 'Selected for this production record.' : 'Select the Supplier to use this batch.',
      piece:'M01',illustration:{verticalBatchTag:true}},
    {title:labels.M11,value:method==='modern' ? 'Monitoring report' : 'Manual inspection report',
      detail:evidence ? 'The report has a digital fingerprint.' : 'Choose and collect the report for this batch.',piece:'M11'},
    {title:labels.M04,value:draft ? `${draft.id} · Unsigned` : 'Draft to create',
      detail:'Links the batch, receipt and supporting evidence.',piece:'M04',illustration:{documentFace:'PROD 2411'}},
    {title:kit.M02.label,value:signed ? 'Signed in the simulation' : 'Awaiting signature',
      detail:'The Slaughter House signs its production record.',piece:'M02'},
    {title:kit.M05.label,value:queued ? 'Production 2411 · Pending' : 'Ready to submit',
      detail:'Holds the signed record while it waits for checks.',piece:'M05',illustration:{queued}},
    {title:kit.M06.label,value:validation?.outcome ?? 'Waiting for checks',
      detail:'Use Step details to review the business and protocol checks.',piece:'M06',
      tone:validation?.outcome==='Rejected' ? 'rejected' : validation?.outcome==='Held for review' ? 'caution' : undefined},
    {title:kit.M09.label,value:candidate ? `Block ${String(candidate.body.index).padStart(2,'0')} · Ready for PBFT` :
      candidateAllowed ? 'Ready to prepare' : 'Candidate withheld',
      detail:candidateAllowed ? 'The validators check this proposal on Page 07.' : 'Review the checks before preparing a block.',
      piece:candidateAllowed ? 'M09' : undefined,illustration:{candidate:Boolean(candidate)},
      tone:candidateAllowed ? undefined : 'caution'},
  ]

  return <div className="work-area">
    <div className="lesson-column">
      <section className="scene card" ref={stage} aria-labelledby="scene-heading">
        <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="scene-heading">Transaction flow</h2></div>
        <DiagramWithCard card={cards[step]}>
          <KitTabletop clock={clock} selected={selected ?? (step===0 && selectedBatch ? 'M01' : null)} inspect={inspect} fullKit={false}
            lesson={activeBoard} illustration={{documentFace:'PROD 2411',signed:step>=3 && Boolean(signed),queued:step>=4 && queued && (step<6 || !candidate),
              candidate:Boolean(candidate),applied:false,voting:false}}/>
        </DiagramWithCard>
        <div className="scene-readout kit-readout" id="scene-readout">
          <span><span className="step-index">{String(step+1).padStart(2,'0')}</span>{current.path}</span>
          <strong className={candidateAllowed ? 'applied' : undefined}>{status}</strong>
        </div>
      </section>
      <Timeline items={steps} clock={clock} visit={visit} reset={reset} availableSteps={available} gated/>
    </div>

    <aside className="inspector card kit-inspector" aria-labelledby="transaction-inspector-title">
      <div className="panel-heading"><PanelRight size={18}/><h2 id="transaction-inspector-title">{selected ? 'Selected component' : 'Step details'}</h2></div>
      <div className="inspect-body">
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span>
          <span className="eyebrow">{selected ? `${selected} · Component` : `Step ${String(step+1).padStart(2,'0')} / 07`}</span></div>
        {selected ? <>
          <h3 ref={detailHeading} tabIndex={-1}>{selected==='M01' ? caseStudy.batch : nameFor(selected)}</h3>
          {componentDetails(selected)}
          {step===0 && stepDetails()}
        </> : <>
          <h3>{current.title}</h3>
          <StepActions actions={step===6 && !candidateAllowed ? [
            ['Candidate block','can only be created after the Transaction passes the checks.'],
            ['Contract checks and Protocol rules','go back to Validate to see which checks need attention.'],
          ] : current.actions}/>
          {stepDetails()}
        </>}
        {busy && <p role="status">Computing SHA-256…</p>}
        {error && <p className="finding caution" role="alert">{error}</p>}
      </div>
      {selected && <button className="inspector-back" onClick={returnToStep}><ArrowLeft size={15}/>Return to step details</button>}
      <div className="review-turn">
        <button aria-label="Previous walkthrough step" disabled={step===0 || busy} onClick={event=>visit(step-1,event.detail>0)}>
          <ArrowLeft size={16}/>{step===steps.length-1 && 'Previous · Validate'}
        </button>
        {step<steps.length-1 && <button disabled={step+1>=available || busy} onClick={event=>visit(step+1,event.detail>0)}>
          Next · {steps[step+1].label}<ArrowRight size={15}/>
        </button>}
      </div>
    </aside>
  </div>
}
