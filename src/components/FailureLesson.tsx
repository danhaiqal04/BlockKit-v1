import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, PanelRight, RotateCcw } from 'lucide-react'
import FailureBoard, { type FailurePiece } from '../FailureBoard'
import { runFailureScenario, type FailureResult } from '../failure'
import { failureScenarios, type FailureScenarioId, type HoldDecision } from '../failureScenarios'
import { Fields, StepActions } from './RecordDetails'
import { DiagramWithCard, type TabletopCardData } from './TabletopCard'
import Timeline from './Timeline'

const steps=[
  {label:'Setup',title:'Choose a classroom scenario'},
  {label:'Submit',title:'Submit the example for review'},
  {label:'Check',title:'Run the relevant checks'},
  {label:'Explain',title:'Understand the result'},
  {label:'Outcome',title:'Read the resulting ledger state'},
  {label:'Response',title:'Decide what to investigate'},
  {label:'Reset',title:'Finish the scenario'},
] as const

const block=(index:number)=>`Block ${String(index).padStart(2,'0')}`

export default function FailureLesson() {
  const [scenarioId,setScenarioId]=useState<FailureScenarioId>('forged')
  const [decision,setDecision]=useState<HoldDecision>('Hold')
  const [step,setStep]=useState(0)
  const [unlocked,setUnlocked]=useState(1)
  const [submitted,setSubmitted]=useState(false)
  const [result,setResult]=useState<FailureResult | null>(null)
  const [selected,setSelected]=useState<FailurePiece | null>(null)
  const [busy,setBusy]=useState(false)
  const [failed,setFailed]=useState(false)
  const [replay,setReplay]=useState(0)
  const run=useRef(0)
  const chooser=useRef<HTMLSelectElement>(null)
  const scene=useRef<HTMLElement>(null)
  const panel=useRef<HTMLDivElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const feedback=useRef<HTMLDivElement>(null)
  const scenario=failureScenarios[scenarioId]
  const current=steps[step]
  const tip=result?.ledger.at(-1)
  const added=Boolean(result && tip && tip.index>result.previousTip.index)

  useLayoutEffect(()=>{
    panel.current?.scrollTo({top:0})
    if (selected) {
      heading.current?.focus({preventScroll:true})
      if (matchMedia('(max-width:680px)').matches) heading.current?.scrollIntoView({block:'nearest'})
    }
  },[step,selected])

  useLayoutEffect(()=>{ if (submitted || result || failed) feedback.current?.focus() },[submitted,result,failed])
  function reset() {
    run.current++
    setDecision('Hold')
    setStep(0)
    setUnlocked(1)
    setSubmitted(false)
    setResult(null)
    setSelected(null)
    setBusy(false)
    setFailed(false)
    setReplay(0)
  }

  function visit(index:number,pointer=false) {
    if (index<0 || index>unlocked) return
    setStep(index)
    setSelected(null)
    if (result && index>=3 && index<steps.length-1) setUnlocked(value=>Math.max(value,index+1))
    if (pointer && matchMedia('(max-width:680px)').matches) {
      scene.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
    }
  }

  async function evaluate() {
    const token=++run.current
    setBusy(true)
    setFailed(false)
    try {
      const outcome=await runFailureScenario(scenarioId,decision)
      if (token!==run.current) return
      setResult(outcome)
      setUnlocked(3)
    } catch {
      if (token===run.current) setFailed(true)
    } finally {
      if (token===run.current) setBusy(false)
    }
  }

  const inputFields=<Fields rows={scenarioId==='contamination' ? [...scenario.input,['Proposed action',decision]] : scenario.input}/>
  const ruleChecks=result && <ul className="transaction-checks">
    {result.checks.map(item=><li key={item.id}>
      <div><strong>{item.id} · {item.label}</strong><span data-state={item.status}>{item.status}</span></div>
      <p>{item.detail}</p>
    </li>)}
  </ul>
  const peers=result?.replicas && <Fields rows={result.replicas.map(peer=>[
    'Validator '+peer.id,peer.withholding ? 'Silent · tip unchanged' : peer.committed ? `Applied · ${peer.commits} matching commits` : 'No quorum · tip unchanged',
  ])}/>
  const ledgerFields=result && tip && <Fields rows={[
    ['Before',block(result.previousTip.index)],['After',block(tip.index)],['Batch status',result.batchStatus],
    ['New block',added ? block(tip.index) : 'None'],
    ...(result.transferBlocked ? [['Further distribution','Blocked by POH']] as const : []),
  ]}/>
  const proof=result?.digests && <Fields rows={[
    ['Trusted SHA-256',<code>{result.digests.saved}</code>],['Sandbox SHA-256',<code>{result.digests.calculated}</code>],
  ]}/>

  function inspect() {
    switch (selected) {
      case 'Input': return <><StepActions actions={scenario.setup}/>{inputFields}</>
      case 'Submission': return <><p>This example is queued for a check in the sandbox.</p>{inputFields}</>
      case 'Check': return <><StepActions actions={scenario.rule}/>{ruleChecks}{scenario.check==='M08' && peers}{proof}</>
      case 'Peers': return <><p>The four peers independently process the classroom violation decision.</p>{peers}</>
      case 'History': return <>
        <p>{result?.summary}</p>{ledgerFields}
        {tip && <>
          <Fields rows={[
            ['Tip SHA-256',<code>{tip.digest}</code>],['Previous SHA-256',<code>{tip.previousHash}</code>],
          ]}/>
          <details className="inspector-disclosure"><summary>View latest block body</summary>
            <pre className="transaction-json">{JSON.stringify(tip.body,null,2)}</pre>
          </details>
        </>}
      </>
    }
  }

  function stepDetails() {
    switch (step) {
      case 0: return <>
        <StepActions actions={scenario.setup}/>
        {scenarioId==='contamination' && <label className="example-choice">Decision to test
          <select value={decision} onChange={event=>{reset();setDecision(event.target.value as HoldDecision)}}>
            <option value="Hold">Place batch on hold</option><option value="Recall">Recall batch</option>
          </select>
        </label>}
        {inputFields}
      </>
      case 1: return <>
        <StepActions actions={[
          [scenario.subjectLabel,'is the record you send for testing.'],
          ['Submitted example','waits in the classroom sandbox for the next step’s checks.'],
        ]}/>{inputFields}
        {submitted ? <div ref={feedback} tabIndex={-1} className="finding" role="status"><strong>Submitted for review</strong></div> :
          <button className="production-action" onClick={()=>{setSubmitted(true);setUnlocked(2)}}>Submit example</button>}
      </>
      case 2: return <>
        <StepActions actions={[
          [scenario.checkLabel,'checks the record you submitted. Read the results below after running the checks.'],
        ]}/>
        {result ? <div ref={feedback} tabIndex={-1}>
          <p role="status">Checks complete</p>{ruleChecks}{proof}
        </div> : <>
          <button className="production-action" disabled={busy} onClick={evaluate}>{busy ? 'Checking…' : 'Run checks'}</button>
          {failed && <div ref={feedback} tabIndex={-1} role="alert" className="finding caution">The checks could not run. Verify that browser SHA-256 is available and try again.</div>}
        </>}
      </>
      case 3: return <><StepActions actions={scenario.rule}/>{peers}</>
      case 4: return result && <>
        <StepActions actions={[
          ['Sandbox ledger',added && tip ? `shows the new ${block(tip.index)} after ${block(result.previousTip.index)}.` :
            `still ends at ${block(result.previousTip.index)} after this check.`],
        ]}/>
        <div className="finding failure-result" data-tone={result.tone} role="status"><strong>{result.status}</strong><p>{result.summary}</p></div>
        {ledgerFields}
      </>
      case 5: return <StepActions actions={[
        ['What to do next',scenario.response],
        ['What this example shows',scenario.limit],
      ]}/>
      case 6: return <>
        <StepActions actions={[
          ['Reset sandbox','clears this classroom run and takes you back to pick another scenario.'],
        ]}/>
        {result && <div className="finding failure-result" data-tone={result.tone}><strong>{result.status}</strong></div>}
      </>
    }
  }

  const title=selected==='Input' ? scenario.subjectLabel : selected==='Check' ? scenario.checkLabel : selected==='Peers' ? 'Validator peers' :
    selected==='History' ? 'Sandbox ledger' : selected==='Submission' ? 'Submitted example' : step===0 ? scenario.title : current.title
  const readout=step===0 ? 'Ready to submit' : step===1 ? submitted ? 'Submitted for review' : 'Awaiting submission' :
    step<4 ? result ? 'Checks complete' : 'Awaiting checks' : result?.status

  const record:TabletopCardData=step===0 ? {
    title:scenario.subjectLabel,value:scenarioId==='duplicate' ? 'Batch 2411 · Already used' : scenario.input[0][1],
    detail:'This is the example record the checks will use.',piece:scenario.subject,
    illustration:{verticalBatchTag:scenarioId==='duplicate',candidate:scenario.subject==='M09',
      documentFace:scenarioId==='contamination' ? 'VIOLATION' : 'PROD 2411',signed:true},
  } : step===1 ? {
    title:'Submitted example',value:submitted ? 'Ready for review' : 'Waiting to submit',
    detail:'This copy is used in the classroom test.',piece:scenario.subject==='M09' ? scenario.check : 'M05',illustration:{queued:submitted},
  } : step<=3 ? {
    title:scenario.checkLabel,value:result?.status ?? 'Ready to check',detail:'Step details show which checks passed.',
    piece:scenario.check,tone:result?.tone,
    illustration:{appliedPeers:result?.replicas?.filter(peer=>peer.committed).map(peer=>peer.id),
      withholdingPeers:result?.replicas?.filter(peer=>peer.withholding).map(peer=>peer.id)},
  } : {
    title:'Sandbox ledger',value:result?.status ?? 'Waiting for checks',tone:result?.tone,
    detail:tip ? `Last block in this test is ${block(tip.index)}.` : 'The result appears here after the checks.',
    piece:tip ? 'M10' : undefined,illustration:{applied:Boolean(tip && tip.index>=4),ledgerBlocks:result?.ledger.slice(-3)},
  }

  return <div className="work-area">
    <div className="lesson-column">
      <section className="scene card" aria-labelledby="scene-heading" ref={scene}>
        <div className="scene-head kit-scene-head failure-scene-head"><Box size={18}/><h2 id="scene-heading">Failure simulation</h2>
          <label className="failure-picker"><span>Scenario</span>
            <select ref={chooser} value={scenarioId} onChange={event=>{
              reset();setScenarioId(event.target.value as FailureScenarioId)
            }}>
              {Object.entries(failureScenarios).map(([id,item])=><option key={id} value={id}>{item.title}</option>)}
            </select>
          </label>
        </div>
        <DiagramWithCard key={scenarioId} card={record}>
          <FailureBoard scenarioId={scenarioId} step={step} phase={current.label} submitted={submitted}
            result={result} replay={replay} selected={selected} inspect={setSelected}/>
        </DiagramWithCard>
        <div className="scene-readout kit-readout" id="scene-readout">
          <span><span className="step-index">{String(step+1).padStart(2,'0')}</span>{scenario.title}</span>
          <strong data-tone={step>=4 ? result?.tone : undefined}>{readout}</strong>
        </div>
      </section>
      <Timeline items={steps} availableSteps={unlocked+1} gated clock={{step,mode:'paused',elapsed:0,startedAt:0}} visit={visit}
        reset={reset} replay={(step===1 && submitted) || (step>=2 && result) ? ()=>setReplay(value=>value+1) : undefined}
        footer={step===6 ? <span className="small-label">Scenario reviewed</span> : null}/>
    </div>

    <aside className="inspector card kit-inspector" aria-labelledby="failure-inspector-title">
      <div className="panel-heading"><PanelRight size={18}/><h2 id="failure-inspector-title">{selected ? 'Selected details' : 'Step details'}</h2></div>
      <div className="inspect-body" ref={panel}>
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span>
          <span className="eyebrow">Step {String(step+1).padStart(2,'0')} / 07</span></div>
        <h3 ref={heading} tabIndex={-1}>{title}</h3>
        {selected ? inspect() : stepDetails()}
      </div>
      {selected && <button className="inspector-back" onClick={()=>{
        document.getElementById(`failure-inspect-${selected}`)?.focus();setSelected(null)
      }}><ArrowLeft size={15}/>Return to step details</button>}
      <div className="review-turn">
        <button aria-label="Previous walkthrough step" disabled={step===0} onClick={event=>visit(step-1,event.detail>0)}><ArrowLeft size={16}/></button>
        {step<steps.length-1 ? <button disabled={step>=unlocked} onClick={event=>visit(step+1,event.detail>0)}>
          Next · {steps[step+1].label}<ArrowRight size={15}/>
        </button> : <button onClick={()=>{reset();chooser.current?.focus()}}><RotateCcw size={15}/>Reset sandbox</button>}
      </div>
    </aside>
  </div>
}
