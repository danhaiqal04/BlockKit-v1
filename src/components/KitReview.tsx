import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, ListTree, PanelRight, RotateCcw } from 'lucide-react'
import { caseStudy, kit, kitIds, kitSteps, kitSnapshot, protocolRules, type KitId } from '../kit'
import { useLessonPlayer } from '../useLessonPlayer'
import { StepActions } from './RecordDetails'
import TabletopCard, { type TabletopCardData } from './TabletopCard'
import Timeline from './Timeline'

const KitTabletop=lazy(() => import('../KitTabletop'))

const openingCards:readonly TabletopCardData[]=[
  {title:kit.M01.label,value:`${caseStudy.batch} · ${caseStudy.chickens} chickens`,
    detail:'The Supplier uses this tag to identify the batch.',piece:'M01',illustration:{verticalBatchTag:true}},
  {title:kit.M11.label,value:`${caseStudy.batch} · ${caseStudy.chickens} received`,
    detail:'The Slaughter House records how many chickens arrived.',piece:'M11',illustration:{receivingBatch:true}},
]

export default function KitReview() {
  const player=useLessonPlayer(kitSteps.length)
  const {clock}=player
  const step=kitSteps[clock.step]
  const state=kitSnapshot(clock.step)
  const [selected,setSelected]=useState<KitId | null>(null)
  const [fullKit,setFullKit]=useState(false)
  const record=fullKit ? null : openingCards[clock.step] ?? null
  const title=useRef<HTMLHeadingElement>(null)
  const scene=useRef<HTMLElement>(null)
  const followStep=useRef<number | null>(null)

  function inspect(id:KitId) {player.pause(); setSelected(id)}
  function visit(index:number) {setSelected(null); setFullKit(false); player.visit(index)}
  function turn(index:number, pointer=false) {
    if (index!==clock.step && pointer && matchMedia('(max-width:680px)').matches) followStep.current=index
    visit(index)
  }
  function toggleFullKit() {
    player.pause()
    setSelected(null)
    setFullKit(!fullKit)
  }
  function back() {
    setSelected(null)
    if (selected) document.getElementById('inspect-'+selected)?.focus()
  }
  function toggle() {
    if (clock.mode !== 'paused') player.pause()
    else {setSelected(null); setFullKit(false); player.play()}
  }
  useLayoutEffect(() => {
    if (selected) {
      title.current?.focus({preventScroll:true})
      if (matchMedia('(max-width:680px)').matches) title.current?.scrollIntoView({block:'nearest'})
    }
  },[selected])
  useLayoutEffect(()=>{
    const mobilePlayback=clock.mode!=='paused' && matchMedia('(max-width:680px)').matches
    if (followStep.current!==clock.step && !mobilePlayback) return
    followStep.current=null
    const stage=scene.current?.querySelector('.kit-surface')
    const bounds=stage?.getBoundingClientRect()
    if (bounds && (bounds.top<0 || bounds.bottom>innerHeight)) {
      stage?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
    }
  },[clock.step,clock.mode])

  return <div className="work-area"><div className="lesson-column">
    <section className="scene card" ref={scene} aria-labelledby="scene-heading">
      <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="scene-heading">{fullKit ? 'Whole kit' : 'BlocKit overview'}</h2>
        <div className="kit-view-actions">
          {!fullKit && clock.step>=5 && <span className="kit-pan-hint">Drag to explore</span>}
          <button className="kit-view-button" aria-pressed={fullKit} onClick={toggleFullKit}>Full kit</button>
        </div>
      </div>
      <Suspense fallback={<div className="scene-loading kit-surface">Loading the diagram…</div>}>
        <div className="kit-review-frame">
          <KitTabletop clock={clock} selected={selected} inspect={inspect} fullKit={fullKit}/>
          {record && <TabletopCard card={record}/>}
        </div>
      </Suspense>
      <div className="scene-readout kit-readout" id="scene-readout">
        <span><span className="step-index">{String(clock.step+1).padStart(2,'0')}</span>{step.path}</span>
        <strong className={state.applied ? 'applied' : ''}>{state.receipt}</strong>
      </div>
    </section>
    <Timeline items={kitSteps} clock={clock} visit={turn} toggle={toggle} reset={() => visit(0)}
      replay={() => {setSelected(null); setFullKit(false); player.replay()}}/>
  </div>
  <aside className="inspector card kit-inspector" aria-labelledby="kit-inspector-title">
    <div className="panel-heading"><PanelRight size={18}/><h2 id="kit-inspector-title">{fullKit ? 'Explore the kit' : 'Walkthrough'}</h2></div>
    <div className="inspect-body">
      {selected ? <>
        <div className="inspect-meta"><span className={'icon-tile '+kit[selected].tone}><Box size={20}/></span><span className="eyebrow">Piece {selected.slice(1)} / 12</span></div>
        <h3 ref={title} tabIndex={-1}>{kit[selected].label}</h3><p>{kit[selected].role}</p>
        <div className="lesson-note"><h4>In the diagram</h4><p>{kit[selected].handling}</p></div>
        {selected === 'M06' && <details className="inspector-disclosure"><summary>Seven business modules</summary>
          <ol>{['Registration','Certification','Production','Processing','Transportation','Storage and retail','Violation and recall'].map(name=><li key={name}>{name}</li>)}</ol></details>}
        {selected === 'M07' && <details className="inspector-disclosure"><summary>Ten protocol rules</summary>
          <ol>{protocolRules.map(([id,label])=><li key={id}>{label}</li>)}</ol></details>}
      </> : fullKit ? <p>Choose any piece to see how it works.</p> :
        <div aria-live="polite">
          <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={20}/></span><span className="eyebrow">Step {String(clock.step+1).padStart(2,'0')} / 08</span></div>
          <h3>{step.title}</h3>
          <StepActions actions={step.actions}/>
          <section className="kit-step-components" aria-labelledby="kit-step-components-title">
            <h4 id="kit-step-components-title">Components in this step</h4>
            <dl>{step.components.map(([id,description])=><div key={id}>
              <dt>{kit[id].label}</dt><dd>{description}</dd>
            </div>)}</dl>
          </section>
          {clock.step===1 && <section className="certificate-scope" aria-labelledby="certificate-scope-title">
            <h4 id="certificate-scope-title">Certificate scope</h4>
            <dl>
              <div><dt>Site</dt><dd>{caseStudy.certificate.site}</dd></div>
              <div><dt>Activity</dt><dd>{caseStudy.certificate.activity}</dd></div>
              <div><dt>Valid for</dt><dd>{caseStudy.certificate.validity}</dd></div>
            </dl>
          </section>}
        </div>}
      {fullKit && <label className="kit-picker"><span><ListTree size={15}/> Find a piece</span>
        <select value={selected ?? ''} onChange={event => {const value=event.target.value; if (value) inspect(value as KitId); else back()}}>
          <option value="">Choose from all 12</option>
          {kitIds.map(id => <option key={id} value={id}>{id.slice(1)} · {kit[id].label}</option>)}
        </select>
      </label>}
    </div>
    {selected ? <button className="inspector-back" onClick={back}><ArrowLeft size={15}/>Back to kit</button> :
      fullKit ? <button className="inspector-back" onClick={toggleFullKit}><ArrowLeft size={15}/>Return to walkthrough</button> :
      <div className="review-turn">
        <button title="Previous walkthrough step" aria-label="Previous walkthrough step" disabled={clock.step === 0} onClick={event => turn(clock.step-1,event.detail>0)}><ArrowLeft size={16}/></button>
        {clock.step < kitSteps.length-1 ?
          <button onClick={event => turn(clock.step+1,event.detail>0)}>Next · {kitSteps[clock.step+1].label}<ArrowRight size={15}/></button> :
          <button onClick={event => turn(0,event.detail>0)}>Start again<RotateCcw size={14}/></button>}
      </div>}
  </aside></div>
}
