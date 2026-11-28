import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, PanelRight } from 'lucide-react'
import LedgerBoard, { type LedgerPiece } from '../LedgerBoard'
import { caseStudy, participantNames } from '../kit'
import { blockNames, committedBlocks, loadLedgerSample, readLedgerReview, verifyBlockCopy, type LedgerReview } from '../ledger'
import { Fields, StepActions } from './RecordDetails'
import { DiagramWithCard, type TabletopCardData } from './TabletopCard'
import Timeline from './Timeline'

const steps=[
  {label:'History',title:'Start with the existing ledger',actions:[
    ['Block 00','starts the classroom ledger. The next blocks record the farm registration, dispatch and intake.'],
    ['Arrows','point back to the earlier blocks using their digital fingerprints, called previous hashes.'],
  ],path:'Genesis → Registration → Dispatch → Intake'},
  {label:'Candidate',title:'Review the Page 6 candidate',actions:[
    ['Candidate block','proposes adding Production 2411 as Block 04.'],
    ['Block 03','holds the intake record. The Candidate block points to it by its previous hash.'],
  ],path:'Candidate → Intake block'},
  {label:'Contents',title:'Open the candidate block',actions:[
    ['Candidate block','holds the signed Production record, the time it was created and the link to the previous block.'],
    ['Evidence store','keeps the full report. The Production record holds the report ID and digital fingerprint.'],
  ],path:'Candidate → Production record → Evidence reference'},
  {label:'SHA-256',title:'Verify the block fingerprint',actions:[
    ['Candidate block','has a saved fingerprint. Calculate it again from the block contents in the same order, with the saved fingerprint left out.'],
    ['Sandbox copy','lets you change the count from 100 to 99 and see the fingerprint change.'],
  ],path:'Saved candidate → Sandbox copy'},
  {label:'Consensus',title:'Read the PBFT outcome',actions:[
    ['PBFT outcome','shows the result saved in Page 7 for this Candidate block.'],
    ['Validator copies','show which validators added the block to their own ledger.'],
  ],path:'Candidate → Page 7 outcome'},
  {label:'Append',title:'See where the new block belongs',actions:[
    ['Block 04','appears after Block 03 if the validators agreed to add it.'],
    ['Previous hash','links the new block back to the intake record. You can replay the view to see that link.'],
  ],path:'Block 04 → Previous hash → Block 03'},
  {label:'Replicas',title:'Compare the four local copies',actions:[
    ['Validators A, B, C and D','each keep their own copy of the ledger.'],
    ['Latest block','select a validator to see where its copy ends and the block’s full fingerprint.'],
  ],path:'Validator A · B · C · D'},
  {label:'Trace',title:'Look up Batch 2411',actions:[
    ['Distributor (Company C)','looks up Batch 2411 using the Batch ID tag.'],
    ['Linked ledger','shows the saved records for that batch, including the delivery from the Supplier to the Slaughter House.'],
  ],path:'Batch 2411 → Recorded history'},
] as const

const number=(index:number)=>String(index).padStart(2,'0')
const eventDescriptions=['','Supplier registered the flock.','Supplier dispatched the flock to the Slaughter House.',
  'Slaughter House recorded receiving 100 chickens.','Slaughter House recorded production for this batch.'] as const

function JsonRecord({title,record}:{title:string,record:unknown}) {
  return <details className="inspector-disclosure"><summary>{title}</summary>
    <pre className="transaction-json">{JSON.stringify(record,null,2)}</pre>
  </details>
}

export default function LedgerLesson() {
  const [review,setReview]=useState<LedgerReview | null>(null)
  const [error,setError]=useState(false)
  const [sampleLoading,setSampleLoading]=useState(false)
  const [step,setStep]=useState(0)
  const [selected,setSelected]=useState<LedgerPiece | null>(null)
  const [appended,setAppended]=useState(false)
  const [traced,setTraced]=useState(false)
  const [altered,setAltered]=useState(false)
  const [replay,setReplay]=useState(0)
  const [busy,setBusy]=useState(false)
  const [hashResult,setHashResult]=useState<Awaited<ReturnType<typeof verifyBlockCopy>> | 'unavailable' | null>(null)
  const hashRequest=useRef(0)
  const heading=useRef<HTMLHeadingElement>(null)
  const inspectorBody=useRef<HTMLDivElement>(null)
  const scene=useRef<HTMLElement>(null)
  const outcome=useRef<HTMLDivElement>(null)
  const preview=useRef<HTMLDivElement>(null)

  useEffect(()=>{
    let active=true
    readLedgerReview().then(value=>{if (active) setReview(value)}).catch(()=>{if (active) setError(true)})
    return ()=>{active=false}
  },[])

  useLayoutEffect(()=>{
    inspectorBody.current?.scrollTo({top:0})
    if (selected===null) return
    heading.current?.focus({preventScroll:true})
    if (matchMedia('(max-width:680px)').matches) heading.current?.scrollIntoView({block:'nearest'})
  },[step,selected])

  useLayoutEffect(()=>{ if (hashResult) outcome.current?.focus() },[hashResult])
  useLayoutEffect(()=>{ if (appended || traced) preview.current?.focus() },[appended,traced])

  const current=steps[step]
  const proposal=review?.proposal
  const result=review?.result
  const history=review ? committedBlocks(review) : []
  const batchHistory=history.filter(item=>item.body.batch===caseStudy.batch || item.index===proposal?.blockIndex)
  const appliedCount=result?.replicas.filter(replica=>replica.applied).length ?? 0
  const applied=appliedCount>0
  const state=applied ? 'Committed' : result ? 'Withheld · No quorum' : 'Awaiting Page 7 outcome'
  const intake=review?.history.at(-1)

  function visit(index:number,pointer=false) {
    setStep(index)
    setSelected(null)
    if (pointer && matchMedia('(max-width:680px)').matches) {
      scene.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
    }
  }

  function chooseCopy(change:boolean) {
    hashRequest.current++
    setAltered(change)
    setHashResult(null)
    setBusy(false)
  }

  function reset() {
    visit(0)
    chooseCopy(false)
    setTraced(false)
    setAppended(false)
  }

  async function sample() {
    setSampleLoading(true)
    setError(false)
    try { setReview(await loadLedgerSample()); reset() }
    catch { setError(true) }
    finally { setSampleLoading(false) }
  }

  async function checkHash() {
    if (!proposal || busy) return
    const request=++hashRequest.current
    setBusy(true)
    const result=await verifyBlockCopy(proposal,altered).catch(()=>'unavailable' as const)
    if (request!==hashRequest.current) return
    setHashResult(result)
    setBusy(false)
  }

  function back() {
    document.getElementById(`ledger-inspect-${selected}`)?.focus()
    setSelected(null)
  }

  const candidateIdentity=proposal && <Fields rows={[
    ['Source',review?.source],['Block',number(proposal.blockIndex)],['Transaction',proposal.transactionId],
    ['Timestamp (UTC)',proposal.timestamp],
  ]}/>
  const linkFields=proposal && <Fields rows={[
    ['Candidate’s previous SHA-256',<code>{proposal.previousHash}</code>],['Intake SHA-256',<code>{intake?.digest}</code>],
  ]}/>

  const outcomeSummary=<div className={'finding'+(!applied ? ' caution' : '')}>
    <strong>{state}</strong>
    <p>{applied ? `${appliedCount} of 4 validators applied Block 04. The client received ${result?.matchingReplies} matching replies.` : result
      ? 'The validators did not reach a commit quorum. Each local ledger still ends at Block 03.' : 'Finish Reply on Page 7 to see the validator outcome here.'}</p>
  </div>

  const traceResults=<>
    <Fields rows={[
      ['Flock',caseStudy.batch],['Quantity',`${caseStudy.chickens} chickens`],['Current recorded custody',participantNames.slaughterHouse],
      ['Latest recorded event',blockNames[batchHistory.at(-1)?.index ?? 3]],
    ]}/>
    <ol className="ledger-trace">
      {batchHistory.map(item=>{
        const record=item.body
        const event=String(record.id ?? record.receipt ?? proposal?.transactionId)
        return <li key={item.index}><strong>{event}</strong><br/>{eventDescriptions[item.index]}</li>
      })}
    </ol>
    <p className="model-limit">The ledger shows recorded events. Halal status also depends on what happened at the premises.</p>
  </>

  function inspection() {
    if (typeof selected==='number') {
      const item=history.find(value=>value.index===selected)
      if (!item) return null
      return <>
        <p>{item.index===0 ? 'The opening block uses an all-zero previous hash.' : item.previousHash===null ?
          'This earlier classroom session uses dispatch as the first hash anchor for the intake and production records.' :
          'The previous hash identifies the preceding block. This block’s own hash identifies its saved body.'}</p>
        <Fields rows={[
          ['Event',blockNames[item.index]],['Timestamp (UTC)',item.timestamp],
          ['Previous SHA-256',item.previousHash ? <code>{item.previousHash}</code> : 'Earlier session anchor'],
          ['Block SHA-256',<code>{item.digest}</code>],
        ]}/>
        <JsonRecord title="View block body" record={item.body}/>
      </>
    }
    switch (selected) {
      case 'Candidate': return <><p>This is the original pre-consensus body. It is the same body later recorded by replicas that commit.</p>
        {candidateIdentity}{linkFields}{proposal && <Fields rows={[[ 'Saved SHA-256',<code>{proposal.digest}</code>]]}/>}
      </>
      case 'Transaction': return <>
        <p>The Slaughter House signed this simulated production event for the received flock.</p>
        <Fields rows={[
          ['Record',proposal?.transactionId],['Batch',caseStudy.batch],['Intake reference',caseStudy.receipt],
          ['Quantity',`${caseStudy.chickens} chickens`],['Evidence method',proposal?.method==='modern' ? 'Modern monitoring' : 'Traditional inspection'],
        ]}/>
      </>
      case 'Evidence': return <><p>The block carries a reference and a SHA-256 fingerprint. The full report stays off-chain.</p>
        <Fields rows={[[ 'Evidence',proposal?.evidenceId],['SHA-256',<code>{proposal?.evidenceHash}</code>]]}/>
      </>
      case 'Sandbox': return <><p>SHA-256 runs on a temporary copy. The original candidate and the replica copies stay unchanged.</p>
        <Fields rows={[[ 'Copy quantity',`${caseStudy.chickens-(altered ? 1 : 0)} chickens`],['Original quantity',`${caseStudy.chickens} chickens`]]}/>
      </>
      case 'Peers': return outcomeSummary
      case 'Batch': return <><p>The flock ID ties the Distributor’s query to one registered batch.</p><Fields rows={[
        ['Batch',caseStudy.batch],['Supplier',participantNames.supplier],['Flock size',`${caseStudy.chickens} chickens`],
      ]}/></>
      case 'History': return traceResults
      default: {
        const local=result?.replicas.find(replica=>replica.id===selected)
        const index=local?.tip.index ?? intake?.index
        const digest=local?.tip.digest ?? intake?.digest
        return <Fields rows={[
          ['Replica',`Validator ${selected}`],['Local state',local?.applied ? 'Production applied' : 'Intake remains the latest recorded block'],
          ['Latest block',index===undefined ? 'Unavailable' : `Block ${number(index)}`],['Tip SHA-256',<code>{digest}</code>],
        ]}/>
      }
    }
  }

  function stepDetails() {
    if (!review) return <p role="status">{error ? 'SHA-256 is unavailable in this browser. Open the local Vite URL in a modern browser.' : 'Reading the classroom ledger…'}</p>
    switch (step) {
      case 0: return <>
        <Fields rows={review.history.map(item=>[`Block ${number(item.index)}`,blockNames[item.index]])}/>
        {review.history[2].previousHash===null && <p className="model-limit">This earlier session starts its verified intake chain at Dispatch. The earlier two records show the classroom context.</p>}
        <p>{review.notice ?? (review.source ? `Source: ${review.source}` : 'Open a handoff from Page 6 or 7, or load a classroom sample to follow a complete run.')}</p>
        {!review.result && <div className="consensus-entry-actions">
          <a href={proposal ? '?page=7' : '?page=6'}>{proposal ? 'Open Page 7' : 'Open Page 6'}</a>
          <button className="production-action" disabled={sampleLoading} onClick={sample}>{sampleLoading ? 'Loading…' : 'Load classroom sample'}</button>
        </div>}
        {error && <p role="status">The sample could not be loaded.</p>}
      </>
      case 1: return <>
        <div className="finding"><strong>Previous hash matches Block 03</strong></div>
        {candidateIdentity}
        <details className="inspector-disclosure"><summary>Compare the hash link</summary>{linkFields}</details>
        {proposal && <Fields rows={[[ 'Candidate SHA-256',<code>{proposal.digest}</code>]]}/>}
      </>
      case 2: return <>
        {candidateIdentity}
        {proposal && <JsonRecord title="View canonical block body" record={JSON.parse(proposal.body)}/>}
      </>
      case 3: return <>
        <label className="example-choice">Block copy<select value={altered ? 'altered' : 'original'} onChange={event=>chooseCopy(event.target.value==='altered')}>
          <option value="original">Original · 100 chickens</option><option value="altered">Sandbox · 99 chickens</option>
        </select></label>
        <button className="production-action" disabled={busy} onClick={checkHash}>{busy ? 'Calculating…' : 'Calculate SHA-256'}</button>
        {hashResult && <div ref={outcome} tabIndex={-1} role="status" className={'finding consensus-result'+(hashResult==='unavailable' || !hashResult.matches ? ' caution' : '')}>
          <strong>{hashResult==='unavailable' ? 'SHA-256 unavailable' : hashResult.matches ? 'Fingerprint matches' : 'Fingerprint mismatch'}</strong>
          {hashResult!=='unavailable' && <Fields rows={[[ 'Calculated',<code>{hashResult.digest}</code>],['Saved',<code>{proposal?.digest}</code>]]}/>}
        </div>}
      </>
      case 4: return <>{outcomeSummary}{!result && <a className="ledger-handoff" href="?page=7">Open Page 7 <ArrowRight size={15}/></a>}</>
      case 5: return applied ? <>
        {appended ? <div ref={preview} tabIndex={-1} className="finding" role="status"><strong>Block 04 follows Block 03</strong><p>{history.length} blocks in the illustrated copy. The saved history is unchanged by replay.</p></div> :
          <button className="production-action" onClick={()=>setAppended(true)}>Show recorded append</button>}
      </> : outcomeSummary
      case 6: return <>
        {outcomeSummary}
        <Fields rows={['A','B','C','D'].map(id=>[`Validator ${id}`,`Block ${number(result?.replicas.find(replica=>replica.id===id)?.tip.index ?? 3)}`])}/>
      </>
      case 7: return traced ? <div ref={preview} tabIndex={-1}>{traceResults}</div> : <button className="production-action" onClick={()=>setTraced(true)}>Look up Batch 2411</button>
    }
  }

  const needsCandidate=Boolean(review && !proposal && step>=1 && step<=4)
  const title=selected===null ? current.title : typeof selected==='number' ? `Block ${number(selected)} · ${blockNames[selected]}` :
    selected.length===1 ? `Validator ${selected}` : selected==='Batch' ? participantNames.distributor : selected==='History' ? 'Linked ledger' :
      selected==='Peers' ? 'PBFT outcome' : selected==='Candidate' ? 'Candidate block' : selected==='Evidence' ? 'Evidence store' :
        selected==='Sandbox' ? 'Sandbox copy' : 'Production record'
  const sceneStatus=step===5 && appended ? 'Append reviewed' : step===7 && traced ? 'Batch history found' : step>=4 ? state : review?.source ?? 'Classroom baseline'
  const canReplay=Boolean((proposal && step>=1 && step<=3) || (step===4 && applied) || (step===5 && appended) || (step===7 && traced))
  const cards:readonly TabletopCardData[]=[
    {title:'Linked ledger',value:intake ? `Through Block ${number(intake.index)}` : 'Reading the ledger',
      detail:'Each block points to the earlier block it follows.',piece:review ? 'M10' : undefined,
      illustration:{ledgerBlocks:review?.history.slice(-3)}},
    {title:'Candidate block',value:proposal ? `Block ${number(proposal.blockIndex)} · Proposed` : 'Candidate needed',
      detail:'The proposal’s previous hash points to the intake block.',piece:proposal ? 'M09' : undefined,illustration:{candidate:Boolean(proposal)}},
    {title:'Production record',value:proposal?.transactionId ?? 'Candidate needed',
      detail:'The record links to the full report in the Evidence store.',piece:proposal ? 'M04' : undefined,
      illustration:{documentFace:'PROD 2411',signed:Boolean(proposal)}},
    {title:'Sandbox copy',value:hashResult==='unavailable' ? 'SHA-256 unavailable' :
      hashResult ? hashResult.matches ? 'Fingerprint matches' : 'Fingerprint mismatch' : `${altered ? caseStudy.chickens-1 : caseStudy.chickens} chickens`,
      detail:'Change the count to check how it affects the fingerprint.',piece:proposal ? 'M09' : undefined,
      illustration:{candidate:Boolean(proposal)},tone:hashResult==='unavailable' || hashResult && !hashResult.matches ? 'caution' : undefined},
    {title:'PBFT outcome',value:state,detail:'Shows which validators saved the same block.',piece:'M08',
      illustration:{applied,appliedPeers:result?.replicas.filter(replica=>replica.applied).map(replica=>replica.id)},
      tone:result && !applied ? 'caution' : undefined},
    {title:'Linked ledger',value:appended && proposal ? `Block ${number(proposal.blockIndex)} appended` : applied ? 'Ready to replay' : state,
      detail:'The previous hash links the new block back to the intake record.',piece:review ? 'M10' : undefined,
      illustration:{applied:appended && applied,ledgerBlocks:appended ? history.slice(-3) : review?.history.slice(-3)},
      tone:result && !applied ? 'caution' : undefined},
    {title:'Validator copies',value:result ? `${appliedCount} of 4 added the block` : 'Awaiting Page 7 outcome',
      detail:'Select a validator to see the last block in its copy.',piece:'M08',
      illustration:{applied,appliedPeers:result?.replicas.filter(replica=>replica.applied).map(replica=>replica.id)}},
    {title:'Batch ID tag',value:traced ? `${caseStudy.batch} · ${batchHistory.length} records found` : caseStudy.batch,
      detail:traced ? 'These saved records link back to the same batch.' : 'The Distributor uses this ID to find the delivery.',
      piece:'M01',illustration:{verticalBatchTag:true}},
  ]

  return <div className="work-area">
    <div className="lesson-column">
      <section className="scene card" aria-labelledby="scene-heading" ref={scene}>
        <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="scene-heading">Ledger history</h2></div>
        <DiagramWithCard card={cards[step]}>
          <LedgerBoard step={step} label={current.label} review={review} appended={appended} traced={traced} altered={altered}
            replay={replay} selected={selected} inspect={setSelected}/>
        </DiagramWithCard>
        <div className="scene-readout kit-readout" id="scene-readout">
          <span><span className="step-index">{number(step+1)}</span>{current.path}</span>
          <strong className={applied && step>=4 ? 'applied' : undefined}>{sceneStatus}</strong>
        </div>
      </section>
      <Timeline items={steps} clock={{step,mode:'paused',elapsed:0,startedAt:0}} visit={visit} reset={reset}
        replay={canReplay ? ()=>setReplay(count=>count+1) : undefined} footer={traced ? <span className="small-label">Trace complete</span> : null}/>
    </div>
    <aside className="inspector card kit-inspector" aria-labelledby="ledger-inspector-title">
      <div className="panel-heading"><PanelRight size={18}/><h2 id="ledger-inspector-title">{selected===null ? 'Step details' : 'Selected details'}</h2></div>
      <div className="inspect-body" ref={inspectorBody}>
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span><span className="eyebrow">Step {number(step+1)} / 08</span></div>
        <h3 ref={heading} tabIndex={-1}>{title}</h3>
        {selected!==null ? inspection() : needsCandidate ? <>
          <StepActions actions={[[ 'Candidate block','open Page 6 to prepare one, or load the classroom sample here.']]}/>
          <button className="production-action" disabled={sampleLoading} onClick={sample}>Load classroom sample</button>
          <a className="ledger-handoff" href="?page=6">Open Page 6 <ArrowRight size={15}/></a>
          {error && <p role="status">The sample could not be loaded.</p>}
        </> : <><StepActions actions={current.actions}/>{stepDetails()}</>}
      </div>
      {selected!==null && <button className="inspector-back" onClick={back}><ArrowLeft size={15}/>Return to step details</button>}
      <div className="review-turn">
        <button aria-label="Previous walkthrough step" disabled={step===0} onClick={event=>visit(step-1,event.detail>0)}><ArrowLeft size={16}/></button>
        {step<steps.length-1 && <button onClick={event=>visit(step+1,event.detail>0)}>Next · {steps[step+1].label}<ArrowRight size={15}/></button>}
      </div>
      {step===7 && traced && <a className="ledger-handoff" href="?page=9">Open failure scenarios <ArrowRight size={15}/></a>}
    </aside>
  </div>
}
