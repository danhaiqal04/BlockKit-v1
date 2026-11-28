import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, ExternalLink, PanelRight } from 'lucide-react'
import FoundationBoard from '../FoundationBoard'
import { readEvidenceMethod, rememberEvidenceMethod } from '../evidencePreference'
import { chainFoundation, evidenceFoundation, foundationsPieces, foundationSources, introFoundation, packLot, type PieceId } from '../foundations'
import { sha256 } from '../hash'
import { caseStudy, participantNames } from '../kit'
import { collectEvidence, draftProduction, productionCertificate, serializeRecord, signProduction, validateProduction, type Method } from '../production'
import { useLessonPlayer } from '../useLessonPlayer'
import { Fields, StepActions } from './RecordDetails'
import Timeline from './Timeline'

const nextModule={1:['Open the supply chain','?page=2'],2:['Compare the two evidence methods','?page=3'],3:['Meet the BlocKit','?page=4']} as const
const boardTitle={1:'Batch 2411 overview',2:'Domestic supply route',3:'Production evidence'} as const
const receiptBody={id:caseStudy.receipt,batch:caseStudy.batch,receiver:participantNames.slaughterHouse,count:caseStudy.chickens}

function Sources({items}:{items?:readonly (keyof typeof foundationSources)[]}) {
  if (!items?.length) return null
  return <details className="inspector-disclosure foundation-sources"><summary>Official references</summary><ul>
    {items.map(key=>{const [name,url]=foundationSources[key];return <li key={key}><a href={url} target="_blank" rel="noreferrer">{name} <ExternalLink size={12} aria-hidden="true"/></a></li>})}
  </ul></details>
}

export default function FoundationLesson({page}: {page:1|2|3}) {
  const [method,setMethod]=useState<Method>(readEvidenceMethod)
  const steps=page===1 ? introFoundation : page===2 ? chainFoundation : evidenceFoundation(method)
  const player=useLessonPlayer(steps.length)
  const {clock}=player
  const step=steps[clock.step]
  const [selected,setSelected]=useState<PieceId | null>(null)
  const [copied,setCopied]=useState(true)
  const [receiptEdit,setReceiptEdit]=useState(true)
  const [receiptHashes,setReceiptHashes]=useState<{saved:string,changed:string} | 'unavailable' | null>(null)
  const [dispatch,setDispatch]=useState(false)
  const [lot,setLot]=useState('2411-A')
  const [search,setSearch]=useState<'found' | 'missing' | null>(null)
  const [preview,setPreview]=useState<{digest:string,eligible:boolean} | 'unavailable' | 'busy' | null>(null)
  const generation=useRef(0)
  const scope=useRef<HTMLElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const body=useRef<HTMLDivElement>(null)
  const feedback=useRef<HTMLDivElement>(null)
  const piece=selected && foundationsPieces[selected]
  const fieldRows=piece ? piece.fields : step.fields
  const lookup=page===2 && clock.step===7
  const lab=page===1 && clock.step===1
  const gap=page===1 && clock.step===2
  const sources=piece ? piece.sources : step.sources
  const links=(step.links ?? []).filter(([from])=>!lookup || from!=='lookup' || search==='found').map(([from,to,kind])=>
    [from,to,gap && dispatch ? 'record' : kind] as const)

  useLayoutEffect(()=>{
    body.current?.scrollTo({top:0})
    if (!selected) return
    heading.current?.focus({preventScroll:true})
    if (matchMedia('(max-width:680px)').matches) heading.current?.scrollIntoView({block:'nearest'})
  },[clock.step,selected])

  useLayoutEffect(()=>{ if (search || preview && preview!=='busy' || receiptHashes) feedback.current?.focus() },[search,preview,receiptHashes])

  function visit(index:number,pointer=false) {
    setSelected(null)
    player.visit(index)
    if (pointer && matchMedia('(max-width:680px)').matches) {
      scope.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
    }
  }

  function reset() {
    generation.current++
    setCopied(true);setReceiptEdit(true);setReceiptHashes(null);setDispatch(false)
    setLot('2411-A');setSearch(null);setPreview(null)
    visit(0)
  }

  function changeMethod(value:Method) {
    generation.current++
    setPreview(null)
    setSelected(null)
    setMethod(value)
    rememberEvidenceMethod(value)
    player.pause()
  }

  async function compareReceipt() {
    const token=++generation.current
    const quantity=receiptEdit ? 90 : receiptBody.count
    try {
      const [saved,changed]=await Promise.all([sha256(serializeRecord(receiptBody)),sha256(serializeRecord({...receiptBody,count:quantity}))])
      if (token===generation.current) setReceiptHashes({saved,changed})
    } catch { if (token===generation.current) setReceiptHashes('unavailable') }
  }

  async function previewEvidence() {
    const token=++generation.current
    setPreview('busy')
    try {
      const evidence=await collectEvidence(method,'complete')
      const request=await signProduction(draftProduction(participantNames.slaughterHouse,evidence))
      const result=await validateProduction(request,evidence)
      if (token===generation.current) setPreview({digest:evidence.digest,eligible:result.outcome==='Eligible'})
    } catch { if (token===generation.current) setPreview('unavailable') }
  }

  function searchLot(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code=lot.trim().toUpperCase().replace(/^PACK LOT\s+/,'')
    setSearch(code==='2411-A' ? 'found' : 'missing')
  }

  const credentialComparison=lab && selected==='certificate' && <>
    <label className="example-choice">Credential example<select value={copied ? 'copied' : 'registered'} onChange={event=>setCopied(event.target.value==='copied')}>
      <option value="copied">Copied certificate</option><option value="registered">Registered classroom sample</option>
    </select></label>
    <div className={'finding'+(copied ? ' caution' : '')} role="status">
      <strong>{copied ? 'Issuer check failed' : 'Matches classroom registry'}</strong>
      <p>{copied ? 'The copied document uses an untrusted issuer in this simulation.' : 'The simulated issuer, scope and validity match the classroom record.'}</p>
    </div>
  </>

  const receiptComparison=lab && selected==='receipt' && <>
    <label className="example-choice">Receipt copy<select value={receiptEdit ? 'edited' : 'original'} onChange={event=>{
      generation.current++;setReceiptEdit(event.target.value==='edited');setReceiptHashes(null)
    }}><option value="edited">Edited · 90 chickens</option><option value="original">Original · 100 chickens</option></select></label>
    <button className="production-action" onClick={compareReceipt}>Compare SHA-256</button>
    {receiptHashes && <div ref={feedback} tabIndex={-1} role="status" className={'finding'+(receiptHashes==='unavailable' || receiptHashes.saved!==receiptHashes.changed ? ' caution' : '')}>
      <strong>{receiptHashes==='unavailable' ? 'SHA-256 unavailable' : receiptHashes.saved===receiptHashes.changed ? 'Fingerprint matches' : 'Fingerprint mismatch'}</strong>
      {receiptHashes!=='unavailable' && <Fields rows={[[ 'Saved',<code>{receiptHashes.saved}</code>],['Compared',<code>{receiptHashes.changed}</code>]]}/>}
    </div>}
  </>

  const lotLookup=lookup && <>
    <form className="foundation-form" onSubmit={searchLot}>
      <label className="example-choice">Pack lot ID<input value={lot} onChange={event=>{setLot(event.target.value);setSearch(null)}} required/></label>
      <button className="production-action" type="submit">Look up lot</button>
    </form>
    {search && <div ref={feedback} tabIndex={-1} role="status" className={'finding'+(search==='missing' ? ' caution' : '')}>
      <strong>{search==='found' ? 'Lot found' : 'Lot not found'}</strong>
      {search==='found' ? <Fields rows={[[ 'Pack lot',packLot],['Source batch',caseStudy.batch],['Recorded route','Supplier → Slaughter House → Distributor → Retailer']]}/>
        : <p>Use sample lot 2411-A to review the classroom record.</p>}
    </div>}
  </>

  const evidencePreview=page===3 && clock.step>=5 && <>
    <button className="production-action" disabled={preview==='busy'} onClick={previewEvidence}>{preview==='busy' ? 'Calculating…' : 'Preview evidence checks'}</button>
    {preview && preview!=='busy' && <div ref={feedback} tabIndex={-1} role="status" className={'finding'+(preview==='unavailable' || !preview.eligible ? ' caution' : '')}>
      <strong>{preview==='unavailable' ? 'SHA-256 unavailable' : preview.eligible ? 'Eligible for the classroom proposal' : 'Submission needs review'}</strong>
      {preview!=='unavailable' && <Fields rows={[[ 'Demo evidence SHA-256',<code>{preview.digest}</code>]]}/>}
    </div>}
    <details className="inspector-disclosure" open={clock.step===5 || undefined}><summary>Proposed submission fields</summary>
      <Fields rows={[
        ['Event identity','Batch 2411, Receipt 1042, production time and site'],
        ['Authorisation',`Facility ${productionCertificate.id}, operator’s Tauliah reference and checker sign-off`],
        ['Counts','Intake, production and exceptions'],
        ['Method evidence',method==='traditional' ? 'Signed manual report and proposed tool-condition record' : 'Monitoring report, equipment reference, exceptions and human verification'],
        ['Retained documents','Reference to protected report and optional credential copy'],
      ]}/>
    </details>
  </>

  const [nextLabel,nextHref]=nextModule[page]
  const completed=clock.step===steps.length-1
  const statuses=gap ? dispatch ? 'Dispatch record linked' : 'Handover missing' : lookup ? search==='found' ? 'Batch 2411 found' : 'Public lot lookup' :
    page===3 ? method==='modern' ? 'Monitoring-assisted' : 'Manual evidence' : caseStudy.batch
  return <div className="work-area">
    <div className="lesson-column">
      <section ref={scope} className="scene card" aria-labelledby="scene-heading">
        <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="scene-heading">{boardTitle[page]}</h2>
          {page===3 && <label className="failure-picker"><span>Evidence method</span><select value={method} onChange={event=>changeMethod(event.target.value as Method)}>
            <option value="traditional">Traditional · Manual inspection</option><option value="modern">Modern · Assisted monitoring</option>
          </select></label>}
        </div>
        <FoundationBoard snapshot={step} clock={clock} links={links} selected={selected}
          inspect={id=>{player.pause();setSelected(id)}} captions={gap ? {receipt:dispatch ? 'Dispatch reference present' : 'Dispatch reference missing'} : undefined}/>
        <div className="scene-readout kit-readout" id="scene-readout">
          <span><span className="step-index">{String(clock.step+1).padStart(2,'0')}</span>{step.title}</span>
          <strong>{statuses}</strong>
        </div>
        {links.length>0 && <div className="foundation-legend" aria-label="Line key">
          {links.some(([, ,kind])=>kind==='goods') && <span><i data-kind="goods"/>Product movement</span>}
          {links.some(([, ,kind])=>kind==='record') && <span><i data-kind="record"/>Record link</span>}
          {links.some(([, ,kind])=>kind==='gap') && <span><i data-kind="gap"/>Missing record</span>}
        </div>}
      </section>
      <Timeline items={steps} clock={clock} visit={visit} toggle={()=>{if (clock.mode==='paused') {setSelected(null);player.play()} else player.pause()}}
        replay={()=>{setSelected(null);player.replay()}} reset={reset} footer={null}/>
    </div>
    <aside className="inspector card kit-inspector" aria-labelledby="foundation-inspector-title">
      <div className="panel-heading"><PanelRight size={18}/><h2 id="foundation-inspector-title">{piece ? 'Selected details' : 'Step details'}</h2></div>
      <div ref={body} className="inspect-body" key={clock.step}>
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span>
          <span className="eyebrow">Step {String(clock.step+1).padStart(2,'0')} / {String(steps.length).padStart(2,'0')}</span></div>
        <h3 ref={heading} tabIndex={-1}>{piece?.name ?? step.title}</h3>
        {piece ? <p>{piece.detail}</p> : <StepActions actions={step.actions}/>}
        {fieldRows && <Fields rows={fieldRows}/>}
        {credentialComparison}{receiptComparison}
        {!piece && <>
          {gap && <label className="example-choice">Custody history<select value={dispatch ? 'linked' : 'gap'} onChange={event=>setDispatch(event.target.value==='linked')}>
            <option value="gap">Dispatch record missing</option><option value="linked">Dispatch record linked</option>
          </select></label>}
          {gap && <div className={'finding'+(dispatch?'':' caution')} role="status"><strong>{dispatch ? 'Handover linked' : 'Handover unconfirmed'}</strong></div>}
          {lotLookup}{evidencePreview}
          {step.note && <p className="foundation-note">{step.note}</p>}
          {page===3 && completed && <a className="ledger-handoff" href="?page=6">Try this method in Page 6 <ArrowRight size={14}/></a>}
        </>}
        <Sources items={sources}/>
      </div>
      {piece && <button className="inspector-back" onClick={()=>{document.getElementById(`foundation-inspect-${selected}`)?.focus();setSelected(null)}}>
        <ArrowLeft size={15}/>Return to step details
      </button>}
      <div className="review-turn">
        <button aria-label="Previous walkthrough step" disabled={clock.step===0} onClick={event=>visit(clock.step-1,event.detail>0)}><ArrowLeft size={16}/></button>
        {completed ? <a className="foundation-next" href={nextHref}>{nextLabel}<ArrowRight size={15}/></a> :
          <button onClick={event=>visit(clock.step+1,event.detail>0)}>Next · {steps[clock.step+1].label}<ArrowRight size={15}/></button>}
      </div>
    </aside>
  </div>
}
