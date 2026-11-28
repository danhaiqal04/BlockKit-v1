import { useRef, useState } from 'react'
import { ArrowRight, Box, Layers3 } from 'lucide-react'
import KitDiagram from '../KitDiagram'
import { commitThreshold, prepareThreshold, replyThreshold } from '../consensus'
import { caseStudy, kit, protocolRules, type KitId } from '../kit'
import { KitIllustration } from '../models/KitIllustration'
import SupplyActorArt from '../models/SupplyActorArt'
import { contractModules } from '../production'
import TabletopCard, { type TabletopCardData } from './TabletopCard'

const actors = {
  farm:{
    name:'Supplier', role:'Company A · Farm', title:'Batch ID tag', value:`${caseStudy.batch} · ${caseStudy.chickens} chickens`,
    detail:'The Supplier gives the batch a tag so the Slaughter House can match it to the delivery.', piece:'M01',
  },
  plant:{
    name:'Slaughter House', role:'Company B · Receiving and production', title:'Receiving count', value:'100 chickens received',
    detail:'The receiving team checks the tag, records the count and signs the intake receipt.', piece:'M11',
  },
  depot:{
    name:'Distributor', role:'Company C · Distribution', title:'Linked ledger', value:'Look up Batch 2411',
    detail:'The Distributor looks up the batch history before sending products to retailers.', piece:'M10',
  },
} as const

type Actor=keyof typeof actors
type Item=Actor | KitId
const groups=[
  {label:'Companies',items:['farm','plant','depot']},
  {label:'Records',items:['M01','M03','M11','M12','M02','M04']},
  {label:'Checks & ledger',items:['M05','M06','M07','M09','M08','M10']},
] as const satisfies readonly {label:string,items:readonly Item[]}[]

function isActor(item:Item): item is Actor {
  return item in actors
}

function pieceCard(piece:KitId):TabletopCardData {
  return {title:kit[piece].label,value:examples[piece],detail:kit[piece].role,piece,
    illustration:{verticalBatchTag:piece==='M01',receivingBatch:piece==='M11',candidate:piece==='M09'}}
}

const examples:Record<KitId,string>={
  M01:'Batch 2411 · 100 chickens', M02:'Signature on Receipt 1042', M03:'Sample facility certificate',
  M04:'Receipt 1042', M05:'Waiting for checks', M06:'Seven proposed business modules',
  M07:'Ten proposed network rules', M08:'Practical Byzantine Fault Tolerance (PBFT)',
  M09:'Proposed Block 04', M10:'Committed batch history', M11:'100 chickens received', M12:'Saved count and its fingerprint',
}

export default function KitGuide() {
  const [group,setGroup]=useState(0)
  const [selected,setSelected]=useState<Item>('farm')
  const scene=useRef<HTMLElement>(null)
  const actor=isActor(selected) ? actors[selected] : null
  const name=isActor(selected) ? actors[selected].name : kit[selected].label
  const card=isActor(selected) ? {...actors[selected],illustration:{verticalBatchTag:selected==='farm',receivingBatch:selected==='plant'}} :
    pieceCard(selected)

  function showPiece(piece:KitId) {
    setGroup(groups.findIndex(({items})=>(items as readonly Item[]).includes(piece)))
    setSelected(piece)
    requestAnimationFrame(()=>scene.current?.focus({preventScroll:true}))
  }

  return <div className="work-area kit-guide">
    <div className="lesson-column">
      <section className="scene card" ref={scene} tabIndex={-1} aria-labelledby="guide-scene-title">
        <div className="scene-head kit-scene-head"><Box size={18}/><h2 id="guide-scene-title">Component preview</h2></div>
        <div className="guide-preview">
          <KitDiagram title={`${name} preview`} description="Illustration of the selected BlocKit component." step={1} interactive={false}
            compose={({compact})=>({
              width:compact ? 380 : 640,height:compact ? 400 : 390,
              centerX:compact ? 208 : 365,centerY:compact ? 258 : 220,
              content:<g key={selected} className="guide-model" transform={compact ? 'translate(208 174)' : 'translate(270 185)'}>
                <g transform={compact ? 'scale(1.22)' : 'scale(1.48)'}>
                  {isActor(selected) ? <SupplyActorArt actor={selected}/> :
                    <KitIllustration id={selected} step={0} playing={false} illustration={card.illustration}/>}
                </g>
                <g className="kit-node-label" transform="translate(0 97)">
                  <rect x="-101" y="-14" width="202" height="29" rx="7"/>
                  <text y="5">{name}</text>
                </g>
              </g>,
            })}/>
          <div className="guide-preview-card" aria-live="polite"><TabletopCard card={card}/></div>
        </div>
        <div className="scene-readout kit-readout"><span>{actor?.role ?? 'POH classroom example'}</span>
          {actor && <button className="guide-record-link" onClick={()=>showPiece(actor.piece)}>Inspect {actor.title} <ArrowRight size={14}/></button>}
        </div>
      </section>
    </div>
    <aside className="inspector card guide-library" aria-labelledby="guide-library-title">
      <div className="panel-heading"><Layers3 size={18}/><h2 id="guide-library-title">Browse the kit</h2></div>
      <div className="guide-library-content">
        <div className="guide-groups" role="group" aria-label="Component categories">
          {groups.map(({label,items},index)=><button key={label} aria-pressed={group===index}
            onClick={()=>{setGroup(index);setSelected(items[0])}}>{label}</button>)}
        </div>
        <div className="guide-items" role="group" aria-label={groups[group].label}>
          {groups[group].items.map((item:Item)=><button key={item} aria-pressed={item===selected} onClick={event=>{
            setSelected(item)
            if (event.detail>0 && matchMedia('(max-width:680px)').matches) scene.current?.scrollIntoView({block:'start'})
          }}>
            <span className="guide-item-icon" aria-hidden="true"><svg viewBox="-70 -58 140 111">{isActor(item) ?
              <SupplyActorArt actor={item}/> : <KitIllustration id={item} step={0} playing={false}/>}</svg></span>
            <span>{isActor(item) ? actors[item].name : item==='M08' ? 'Validator peers · PBFT' : kit[item].label}</span>
          </button>)}
        </div>
        {selected==='M06' && <section className="guide-notes">
          <h2>What the smart contracts check</h2>
          <dl>{contractModules.map(({id,name,description})=><div key={id}><dt>{id} · {name}</dt><dd>{description}</dd></div>)}</dl>
          <a href="?page=6">Open the transaction lesson <ArrowRight size={15}/></a>
        </section>}
        {selected==='M07' && <section className="guide-notes">
          <h2>What the network rules check</h2>
          <dl>{protocolRules.map(([id,label,detail])=><div key={id}><dt>{id} · {label}</dt><dd>{detail}</dd></div>)}</dl>
          <a href="?page=6">Open the transaction lesson <ArrowRight size={15}/></a>
        </section>}
        {selected==='M08' && <section className="guide-notes">
          <h2>How four validators agree</h2>
          <dl>
            <div><dt>Request and proposal</dt><dd>The Slaughter House submits a request. Validator A proposes a block and shares its digital fingerprint.</dd></div>
            <div><dt>Prepare</dt><dd>Each validator checks the proposed block and needs {prepareThreshold} matching prepare messages from different backups.</dd></div>
            <div><dt>Commit</dt><dd>A prepared validator needs {commitThreshold} matching commits from different validators before applying the block.</dd></div>
            <div><dt>Reply</dt><dd>The Slaughter House accepts the result after {replyThreshold} matching replies. This simulation checks records. Halal status still depends on reliable evidence and inspection.</dd></div>
          </dl>
          <a href="?page=7">Open the PBFT lesson <ArrowRight size={15}/></a>
        </section>}
      </div>
      <a className="guide-continue" href="?page=5">Open the full walkthrough <ArrowRight size={16}/></a>
    </aside>
  </div>
}
