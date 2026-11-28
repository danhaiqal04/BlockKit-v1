import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, PanelRight, RotateCcw } from 'lucide-react'
import ConsensusBoard, { type Station, type ValidatorDisplay } from '../ConsensusBoard'
import {
  commitThreshold, faultScenarios, makeConsensusSample, prepareThreshold, readConsensusCandidate, replicaTip, replyThreshold,
  simulateConsensus, stageConsensusResult, validators, type ConsensusMessage, type FaultScenario, type Phase,
} from '../consensus'
import type { Playback } from '../useLessonPlayer'
import { Fields, StepActions, type WalkthroughActions } from './RecordDetails'
import { DiagramWithCard, type TabletopCardData } from './TabletopCard'
import Timeline from './Timeline'

const steps=[
  {label:'Request',action:'Send request',title:'Send the production request',
    actions:[
      ['Slaughter House (Company B)','sends Production 2411 for the validators to check.'],
      ['Validator A','receives the request first. A is the lead validator in this example.'],
    ],path:'Slaughter House → Validator A'},
  {label:'Pre-Prepare',action:'Broadcast proposal',title:'Propose the candidate order',
    actions:[
      ['Validator A','uses a view number to identify the current lead validator’s turn and a sequence number to put the block in order.'],
      ['Validators B, C and D','receive the proposal and its digital fingerprint, called a digest.'],
    ],path:'Validator A → B, C and D'},
  {label:'Prepare',action:'Exchange prepares',title:'Check and match the proposal',
    actions:[
      ['Backup validators','check the Candidate block against the Protocol rules and send prepare messages.'],
      ['Each validator','needs matching prepare messages from two different backups before it is ready to move on.'],
    ],path:'Backups → validator peers'},
  {label:'Commit',action:'Exchange commits',title:'Wait for matching commits',
    actions:[
      ['Prepared validators','send a commit message for the block they checked.'],
      ['Each prepared validator','needs three matching commits from different validators. Its own message can count.'],
    ],path:'Prepared validators → validator peers'},
  {label:'Reply',action:'Apply and reply',title:'Apply the agreed block and reply',
    actions:[
      ['Validators that committed','add the block to their own ledger and send a reply.'],
      ['Slaughter House (Company B)','accepts the result when it gets two matching replies.'],
    ],path:'Applied replicas → Slaughter House'},
] as const satisfies readonly {label:Phase,action:string,title:string,actions:WalkthroughActions,path:string}[]

type Proposal=NonNullable<Awaited<ReturnType<typeof makeConsensusSample>>>
type CandidateInput={status:'loading' | 'missing' | 'invalid' | 'unavailable'} |
  {status:'ready',proposal:Proposal,source:'Page 6 handoff' | 'Classroom sample'}
type Selection={station:Station} | {message:ConsensusMessage}

export default function ConsensusLesson() {
  const [input,setInput]=useState<CandidateInput>({status:'loading'})
  const [scenario,setScenario]=useState<FaultScenario>('normal')
  const [step,setStep]=useState(0)
  const [completed,setCompleted]=useState(0)
  const [replay,setReplay]=useState(0)
  const [selection,setSelection]=useState<Selection | null>(null)
  const stage=useRef<HTMLElement>(null)
  const details=useRef<HTMLHeadingElement>(null)
  const phaseResult=useRef<HTMLDivElement>(null)
  const messageList=useRef<HTMLElement>(null)

  useEffect(()=>{
    let active=true
    readConsensusCandidate().then(result=>{
      if (active) setInput(result.status==='ready' ? {...result,source:'Page 6 handoff'} : result)
    }).catch(()=>{if (active) setInput({status:'unavailable'})})
    return ()=>{active=false}
  },[])

  useLayoutEffect(()=>{
    if (!selection) return
    details.current?.focus({preventScroll:true})
    if (matchMedia('(max-width:680px)').matches) details.current?.scrollIntoView({block:'nearest'})
  },[selection])

  useLayoutEffect(()=>{
    if (completed) phaseResult.current?.focus()
  },[completed])

  const proposal=input.status==='ready' ? input.proposal : null
  const round=useMemo(()=>proposal ? simulateConsensus(proposal,scenario) : null,[proposal,scenario])
  const current=steps[step]
  const visiblePhase=Math.min(completed,step+1)
  const finished=completed>step
  const applied=visiblePhase===5 && Boolean(round?.accepted)
  const messages=finished ? round?.packets[step] ?? [] : []
  const available=Math.min(completed+1,steps.length)
  const finalStep=step===steps.length-1
  const walkthroughComplete=completed===steps.length
  const clock:Playback={step,mode:'paused',elapsed:0,startedAt:0}

  const peers:ValidatorDisplay[]=validators.map(id=>{
    const state=round?.replicas.find(replica=>replica.id===id)
    if (visiblePhase===0) return {id,status:id==='A' ? 'Primary · Waiting' : 'Backup · Waiting',tone:'idle'}
    if (visiblePhase===1) return {id,status:id==='A' ? 'Request received' : 'Backup · Waiting',tone:id==='A' ? 'active' : 'idle'}
    if (visiblePhase>=3 && state?.withholding) return {id,status:visiblePhase===steps.length ? 'Withheld · Unchanged' : 'Withholding',tone:'withholding'}
    if (visiblePhase===2) return {id,status:id==='A' ? 'Proposal sent' : 'Proposal checked',tone:'active'}
    if (visiblePhase===3) return {id,status:state?.prepared ? `Prepared · ${state.prepares} matching` : 'Awaiting prepares',tone:state?.prepared ? 'active' : 'idle'}
    if (visiblePhase===4) return {id,status:state?.committed ? `Committed · ${state.commits} matching` : 'No commit quorum',tone:state?.committed ? 'active' : 'idle'}
    return {id,status:applied && state?.committed ? `Applied · Block ${proposal?.blockIndex}` : 'No block applied',tone:applied && state?.committed ? 'active' : 'idle'}
  })

  function reset() {
    setStep(0)
    setCompleted(0)
    setReplay(0)
    setSelection(null)
    stageConsensusResult(null)
  }

  function restart() {
    reset()
    requestAnimationFrame(()=>details.current?.focus())
  }

  async function loadSample() {
    setInput({status:'loading'})
    try {
      const sample=await makeConsensusSample()
      reset()
      setInput(sample ? {status:'ready',proposal:sample,source:'Classroom sample'} : {status:'invalid'})
    } catch {setInput({status:'unavailable'})}
  }

  function visit(index:number,pointer=false) {
    if (index<0 || index>=available) return
    setStep(index)
    setSelection(null)
    if (pointer && matchMedia('(max-width:680px)').matches) {
      stage.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
    }
  }

  function advancePhase() {
    if (!round || finished || completed!==step) return
    if (step===0) stageConsensusResult(null)
    if (finalStep) stageConsensusResult(round)
    setCompleted(step+1)
  }

  function returnToStep() {
    setSelection(null)
    if (selection && 'station' in selection) document.getElementById('inspect-'+selection.station)?.focus()
    else requestAnimationFrame(()=>messageList.current?.focus())
  }

  const inputDetails=proposal && <Fields rows={[
    ['Candidate',`Block ${String(proposal.blockIndex).padStart(2,'0')}`],['Transaction',proposal.transactionId],
    ['Batch',proposal.batchId],['Source',input.status==='ready' ? input.source : ''],['SHA-256',<code>{proposal.digest}</code>],
  ]}/>
  const result=step===0 ? 'Request received' : step===1 ? 'Proposal shared' :
    step===2 ? round?.replicas.some(replica=>replica.prepared) ? 'Prepare quorum reached' : 'Prepare quorum unavailable' :
    step===3 ? round?.accepted ? 'Commit quorum reached' : 'Commit quorum unavailable' :
    round?.accepted ? 'Reply accepted' : 'Block withheld'

  function stationDetails(station:Station) {
    if (station==='Client') return <>
      <p>The Slaughter House submits the production request and receives the replicas’ replies.</p>
      {proposal && <Fields rows={[
        ['Request',proposal.transactionId],['Batch',proposal.batchId],
        ['Matching replies',`${visiblePhase===5 ? round?.replyCount : 0} / ${replyThreshold} required`],
      ]}/>}
    </>
    if (station==='Candidate') return <>
      <p>The candidate body was verified with SHA-256 against its saved digest and the classroom ledger tip.</p>
      {inputDetails}
      {proposal && <Fields rows={[
        ['Previous hash',<code>{proposal.previousHash}</code>],['Timestamp',proposal.timestamp],
      ]}/>}
    </>
    if (station==='Rules') return <ul className="transaction-checks">
      <li><strong>CR08 · Previous hash</strong><p>The proposal must extend the verified classroom ledger tip.</p></li>
      <li><strong>CR09 · Candidate digest</strong><p>Validators compare the same view, sequence and candidate fingerprint.</p></li>
      <li><strong>CR10 · Commit quorum</strong><p>A prepared replica needs three matching commits from distinct senders.</p></li>
    </ul>
    const peer=peers.find(item=>item.id===station)
    const votes=round?.replicas.find(item=>item.id===station)
    const localApplied=applied && Boolean(votes?.committed)
    const tip=proposal && replicaTip(proposal,localApplied)
    return <Fields rows={[
      ['Role',station==='A' ? 'Primary' : 'Backup'],['Status',peer?.status],
      ['Matching prepares',`${visiblePhase>=3 ? votes?.prepares ?? 0 : 0} / ${prepareThreshold} required`],
      ['Matching commits',`${visiblePhase>=4 ? votes?.commits ?? 0 : 0} / ${commitThreshold} required`],
      ['Local ledger',localApplied ? `Block ${proposal?.blockIndex} applied` : 'Unchanged'],
      ...(tip ? [['Local tip',`Block ${tip.index}`],['Tip SHA-256',<code>{tip.digest}</code>]] as const : []),
    ]}/>
  }

  const stationName=(station:Station)=>station==='Client' ? 'Slaughter House' : station==='Candidate' ? 'Candidate block' :
    station==='Rules' ? 'Protocol rules' : `Validator ${station}`
  const withheld=finalStep && round?.accepted===false
  const stepTitle=withheld ? 'Review the withheld block' : current.title
  const selectedTitle=selection ? 'station' in selection ? stationName(selection.station) : `${selection.message.phase} message` : stepTitle

  const cards:readonly TabletopCardData[]=[
    {title:'Production request',value:proposal?.transactionId ?? 'Awaiting a candidate',
      detail:'The Slaughter House sends this record to Validator A.',
      piece:proposal ? 'M04' : undefined,illustration:{documentFace:'PROD 2411',signed:Boolean(proposal)}},
    {title:'Candidate block',value:proposal ? `Block ${String(proposal.blockIndex).padStart(2,'0')}` : 'Awaiting a candidate',
      detail:finished ? 'A shared the proposal with the other validators.' : 'A gives the proposal a place in the order.',
      piece:proposal ? 'M09' : undefined,illustration:{candidate:Boolean(proposal)}},
    {title:'Prepare messages',value:finished ? result : `${prepareThreshold} matching prepares needed`,
      detail:'Validators compare messages from different backups.',piece:'M08'},
    {title:'Commit messages',value:finished ? result : `${commitThreshold} matching commits needed`,
      detail:'Prepared validators match commits for the same block.',piece:'M08'},
    {title:'Validator replies',value:finished ? applied ? `${round?.replyCount ?? 0} matching replies` : 'Block withheld' :
      withheld ? 'Waiting for the result' : `${replyThreshold} matching replies needed`,
      detail:finished && !applied ? 'All four ledgers keep their earlier records.' : 'Validators reply after adding the agreed block.',
      piece:'M08',illustration:{applied,appliedPeers:applied ? round?.replicas.filter(replica=>replica.committed).map(replica=>replica.id) : undefined},
      tone:finished && !applied ? 'caution' : undefined},
  ]

  return <div className="work-area">
    <div className="lesson-column">
      <section className="scene card" ref={stage} aria-labelledby="scene-heading">
        <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="scene-heading">Consensus flow</h2></div>
        <DiagramWithCard card={cards[step]} placement={current.label==='Prepare' || current.label==='Reply' ? 'upper-right' : 'stay-inside'}>
          <ConsensusBoard step={step} phase={current.label} packets={messages} peers={peers}
            blockIndex={proposal?.blockIndex} applied={applied} replay={replay}
            selected={selection && 'station' in selection ? selection.station : null} inspect={station=>setSelection({station})}/>
        </DiagramWithCard>
        <div className="scene-readout kit-readout" id="scene-readout">
          <span><span className="step-index">{String(step+1).padStart(2,'0')}</span>{withheld ? 'No replica replies' : current.path}</span>
          <strong className={applied ? 'applied' : undefined}>{finished ? result : proposal ? 'Ready for '+current.label : 'Awaiting candidate'}</strong>
        </div>
      </section>
      <Timeline items={steps} availableSteps={available} gated clock={clock} visit={visit} reset={reset}
        footer={walkthroughComplete ? <span className="small-label">Walkthrough complete</span> : null}
        replay={messages.length ? ()=>setReplay(count=>count+1) : undefined}/>
    </div>

    <aside className="inspector card kit-inspector" aria-labelledby="consensus-inspector-title">
      <div className="panel-heading"><PanelRight size={18}/><h2 id="consensus-inspector-title">{selection ? 'Selected details' : 'Step details'}</h2></div>
      <div className="inspect-body">
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span>
          <span className="eyebrow">{selection ? current.label : `Step ${String(step+1).padStart(2,'0')} / 05`}</span></div>
        <h3 ref={details} tabIndex={-1}>{selectedTitle}</h3>
        {selection ? 'station' in selection ? stationDetails(selection.station) : <Fields rows={[
          ['From',stationName(selection.message.from)],['To',stationName(selection.message.to)],
          ...(selection.message.phase==='Request' ? [] : [['View',selection.message.view],['Sequence',selection.message.sequence]] as const),
          ['Candidate digest',<code>{selection.message.digest}</code>],['Authentication','Simulated'],
        ]}/> : <>
          <StepActions actions={withheld ? [
            ['Validator peers','did not get enough matching messages to commit the block. Their ledger copies stay as they were.'],
            ['Slaughter House (Company B)','gets no replies in this run.'],
          ] : current.actions}/>
          {step===0 && <>
            {input.status==='loading' ? <p role="status">Checking the candidate…</p> : !proposal ? <div className="finding caution">
              <strong>{input.status==='invalid' ? 'Candidate verification failed' : input.status==='unavailable' ? 'Candidate check unavailable' : 'Candidate needed'}</strong>
              <p>Prepare the Production 2411 candidate in Page 6, or load the verified classroom sample here.</p>
              <div className="consensus-entry-actions"><a href="?page=6">Open Page 6</a>
                <button className="production-action" onClick={loadSample}>Load classroom sample</button></div>
            </div> : <>
              <label className="example-choice">Fault scenario<select value={scenario} onChange={event=>{setScenario(event.target.value as FaultScenario);reset()}}>
                {Object.entries(faultScenarios).map(([value,text])=><option key={value} value={value}>{text}</option>)}
              </select></label>
              {scenario==='two' && <p className="model-limit">This scenario exceeds the one-fault assumption for four validators.</p>}
              <details className="inspector-disclosure"><summary>Candidate details · {input.status==='ready' ? input.source : ''}</summary>{inputDetails}</details>
            </>}
          </>}
          {round && !finished && <button className="production-action" onClick={advancePhase}>
            {withheld ? 'Check consensus result' : current.action}
          </button>}
          {finished && <div ref={phaseResult} tabIndex={-1} className={'finding consensus-result'+(step>=2 && !round?.accepted ? ' caution' : '')} role="status">
            <strong>{result}</strong>
            {finalStep && round && <p>{applied
              ? `${round.replyCount} matching replies received. ${round.replicas.filter(replica=>replica.committed).length} of ${validators.length} validators applied Block ${round.proposal.blockIndex}.`
              : 'The validators did not reach a commit quorum. All four classroom ledger copies remain unchanged.'}</p>}
          </div>}
          {finished && step>=2 && <Fields rows={peers.map(peer=>['Validator '+peer.id,peer.status])}/>}
          {finished && <details className="inspector-disclosure consensus-logs">
            <summary ref={messageList}>Message log · {messages.length} {messages.length===1 ? 'message' : 'messages'}</summary>
            {messages.length ? <ul>{messages.map(packet=><li key={`${packet.from}-${packet.to}`}>
              <button onClick={()=>setSelection({message:packet})}>{stationName(packet.from)} → {stationName(packet.to)}</button>
            </li>)}</ul> : <p>No messages sent in this phase.</p>}
          </details>}
        </>}
      </div>
      {selection && <button className="inspector-back" onClick={returnToStep}><ArrowLeft size={15}/>Return to step details</button>}
      <div className="review-turn">
        <button aria-label="Previous walkthrough step" disabled={step===0} onClick={event=>visit(step-1,event.detail>0)}>
          <ArrowLeft size={16}/>{finalStep && 'Commit'}
        </button>
        {!finalStep && <button disabled={step+1>=available} onClick={event=>visit(step+1,event.detail>0)}>
          Next · {steps[step+1].label}<ArrowRight size={15}/>
        </button>}
        {finalStep && walkthroughComplete && <button onClick={restart}><RotateCcw size={15}/>Run another scenario</button>}
      </div>
      {finalStep && walkthroughComplete && <a className="ledger-handoff" href="?page=8">Open blockchain ledger <ArrowRight size={15}/></a>}
    </aside>
  </div>
}
