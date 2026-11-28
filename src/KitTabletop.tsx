import { useEffect, useState, type CSSProperties } from 'react'
import KitDiagram from './KitDiagram'
import { linkPath } from './diagramRoutes'
import { caseStudy, kit, kitHistory, kitSteps, participantNames, type BoardPoint, type BoardStep, type KitId } from './kit'
import { artBounds, KitIllustration, type IllustrationState } from './models/KitIllustration'
import SupplyActorArt from './models/SupplyActorArt'
import type { Playback } from './useLessonPlayer'



const wideGround:Record<KitId,BoardPoint> = {
  M01:[192,122], M11:[340,122], M12:[340,-80],
  M03:[510,-225], M04:[510,-80], M02:[510,95],
  M05:[663,-80], M06:[663,138], M09:[663,331],
  M07:[459,331], M08:[866,331], M10:[866,161],
}
const compactGround:Record<KitId,BoardPoint> = {
  M01:[143,53], M11:[347,53], M12:[347,277],
  M03:[492,157], M04:[492,277], M02:[492,427],
  M05:[622,277], M06:[622,503], M09:[814,503],
  M07:[814,731], M08:[977,666], M10:[977,872],
}

const walkthroughFocus:Partial<Record<number,readonly KitId[]>> = {
  5:['M06','M07','M09','M08'],
  6:['M08','M10'],
  7:['M10'],
}

const buildingBounds=[67,36] as const

const companyNameplates = [
  {name:participantNames.supplier,step:0,width:92,wide:[70,68],compact:[90,22],caption:''},
  {name:participantNames.slaughterHouse,step:1,width:132,wide:[218,138],compact:[294,112],caption:''},
  {name:participantNames.distributor,step:7,width:148,wide:[705,424],compact:[105,846],caption:`Looks up ${caseStudy.batch}`},
] as const

// Project the fixed 2:1 ground layout into diagram coordinates.
function projectGround([u,v]:BoardPoint):BoardPoint {
  return [u-v,(u+v)*0.5]
}

const routeCorners:Record<string,{wide?:readonly BoardPoint[],compact?:readonly BoardPoint[]}> = {
  'M09-M08':{compact:[[390,658.5],[390,821.5]]},
  'M10-M01':{
    wide:[[788,513.5],[788,670],[-22,670],[-22,157]],
    compact:[[8,924.5],[8,98]],
  },
}

const labels:Record<string,{text:string,wide:BoardPoint,compact?:BoardPoint}> = {
  'M01-M11':{text:'Delivery',wide:[0,25],compact:[0,17]},
  'M11-M12':{text:'Count record',wide:[0,41],compact:[-4,42]},
  'M12-M04':{text:'Evidence ref.',wide:[-12,38],compact:[-26,30]},
  'M02-M04':{text:'Signature',wide:[0,29],compact:[37,34]},
  'M04-M05':{text:'Signed receipt',wide:[-36,48],compact:[-36,49]},
  'M09-M08':{text:'Proposal',wide:[0,32]},
  'M08-M10':{text:'Commit',wide:[13,29],compact:[-1,31]},
  'M10-M01':{text:'Trace to Supplier',wide:[0,22],compact:[-13,0]},
}

function approach(from:BoardPoint,toward:BoardPoint,size:BoardPoint,scale:number):BoardPoint {
  const [dx,dy]=[toward[0]-from[0],toward[1]-from[1]]
  const distance=Math.min((size[0]*scale+7)/Math.abs(dx),(size[1]*scale+7)/Math.abs(dy))
  return [from[0]+dx*distance,from[1]+dy*distance]
}

export interface TabletopLesson {
  steps:readonly BoardStep[]
  history:typeof kitHistory
  labels:Partial<Record<KitId,string>>
  captions?:Record<string,string>
}

export default function KitTabletop({clock,selected,inspect,fullKit,lesson,illustration}: {
  clock:Playback,selected:KitId | null,inspect:(id:KitId)=>void,fullKit:boolean
  lesson?:TabletopLesson,illustration?:IllustrationState
}) {
  const [rewind,setRewind]=useState({target:clock.step,from:clock.step,fullKit})
  if (rewind.target!==clock.step || rewind.fullKit!==fullKit) {
    const backward=!fullKit && !rewind.fullKit && clock.step<rewind.target
    setRewind({target:clock.step,from:backward ? rewind.from : clock.step,fullKit})
  }
  useEffect(()=>{
    if (rewind.from===rewind.target) return
    const timer=window.setTimeout(()=>setRewind(current=>current===rewind ? {...rewind,from:rewind.target} : current),320)
    return ()=>window.clearTimeout(timer)
  },[rewind])
  const step=(lesson?.steps ?? kitSteps)[clock.step]
  const history=lesson?.history ?? kitHistory
  const lastVisibleStep=fullKit ? history.length-1 : clock.step
  const visible=history[lastVisibleStep]
  const distributor=companyNameplates[2]
  const activeLinks=new Set(step.links)
  const selectable=fullKit || Boolean(lesson)
  const focusGroup=selectable ? undefined : walkthroughFocus[clock.step]
  const diagramTitle=fullKit ? 'Complete POH kit with twelve pieces' : step.title+
    (step.pieces.length ? ' · '+step.pieces.map(piece=>lesson?.labels[piece] ?? kit[piece].label).join(', ') : '')
  const companyDescription=companyNameplates.filter(company=>company.step<=lastVisibleStep && (!lesson || company.step<2))
    .map(company=>company.caption ? `${company.name}. ${company.caption} in the linked ledger.` : `${company.name}.`).join(' ')
  const description=lesson ? companyDescription : `${companyDescription} ${caseStudy.batch}, ${caseStudy.chickens} chickens.`

  return <KitDiagram step={clock.step+1} title={diagramTitle} description={description} interactive={selectable} overview={fullKit}
    pannable={Boolean(focusGroup)} motion={clock.mode!=='paused' && !fullKit} compose={({compact,reduced,id})=>{
    const width=compact ? 400 : 800
    const renderedStep=reduced ? lastVisibleStep : Math.max(lastVisibleStep,rewind.from)
    const opening=renderedStep===0
    const {pieces:ids,links}=history[renderedStep]
    const companies=companyNameplates.filter(company=>company.step<=renderedStep && (!lesson || company.step<2))
    const focusDistributor=!lesson && !fullKit && clock.step===distributor.step
    const ground=compact ? compactGround : wideGround
    const point=(piece:KitId):BoardPoint=>!lesson && !compact && piece==='M11' ? [260,252] : projectGround(ground[piece])
    const building=(piece:KitId)=>piece==='M01' ? 'farm' : !lesson && piece==='M11' ? 'plant' : null
    const scale=compact ? 0.86 : 1
    const [supplierX,supplierY]=point('M01')
    const focus=step.links.at(-1)?.[1] ?? step.pieces[0] ?? ids.at(-1)
    const height=opening ? 300 :
      Math.max(compact ? 398 : 382,...ids.map(piece=>point(piece)[1]+57),renderedStep>=distributor.step ? compact ? 1008 : 714 : 0)
    let frame=opening ? {width:width*.63,height,centerX:supplierX,centerY:supplierY-(lesson ? 13 : 6)} :
      {width,height,centerX:width/2,centerY:height/2}
    if (focusGroup) {
      const points=focusGroup.map(point)
      const xs=points.map(([x])=>x), ys=points.map(([,y])=>y)
      const left=Math.min(...xs), right=Math.max(...xs)
      // Leave room for the raised nameplates and the Distributor above the ledger.
      const top=Math.min(...ys)-(compact ? 112 : 122)
      const bottom=Math.max(...ys)+60
      frame={
        width:Math.max(compact ? 235 : 380,right-left+(compact ? 128 : 164)),
        height:Math.max(compact ? 270 : 285,bottom-top),
        centerX:(left+right)/2,
        centerY:(top+bottom)/2,
      }
    }
    return {...frame,content:<>
      <g aria-hidden="true" className="kit-links">
        {links.map(link=>{
          const [source,target]=link
          const key=source+'-'+target
          const from=point(source), to=point(target)
          const bends=routeCorners[key]
          const vias=(compact ? bends?.compact : bends?.wide) ?? []
          const fromBuilding=building(source)
          const sourceBounds=fromBuilding==='plant' ? [buildingBounds[0],64] as const :
            fromBuilding ? buildingBounds : [artBounds[source][0],25] as const
          const targetBounds=building(target) ? buildingBounds : [artBounds[target][0],25] as const
          const start=approach(from,vias[0] ?? to,sourceBounds,scale)
          const end=approach(to,vias[vias.length-1] ?? from,targetBounds,scale)
          const points=[start,...vias,end]
          const d=linkPath(points)
          const active=activeLinks.has(link)
          const leaving=!visible.links.includes(link)
          const note=labels[key]
          const offset=compact ? note?.compact : lesson && key==='M01-M11' ? [-10,25] :
            !lesson && key==='M11-M12' ? [22,30] : note?.wide
          const segment=key==='M10-M01' ? compact ? 1 : 2 : 0
          const a=points[segment], b=points[segment+1]
          const angle=Math.atan((b[1]-a[1])/(b[0]-a[0]))*180/Math.PI
          const position=offset && [(a[0]+b[0])/2+offset[0],(a[1]+b[1])/2+offset[1]]
          const context=focusGroup && !active && (!focusGroup.includes(source) || !focusGroup.includes(target))
          return <g key={key} data-from={source} data-to={target} className="kit-link" data-active={active} data-leaving={leaving}
            data-camera-context={context}>
            <path d={d} className="kit-link-stroke" pathLength="1"/>
            <path d={d} className="kit-link-tip" markerEnd={`url(#${id}arrow)`}/>
            {note && position && (active || leaving) && !fullKit && <text className="kit-link-label" x={position[0]} y={position[1]}
              transform={`rotate(${angle} ${position[0]} ${position[1]})`}>{lesson?.captions?.[key] ?? note.text}</text>}
            {active && !reduced && !fullKit && clock.mode!=='paused' && <circle className="kit-link-packet" r="4">
              <animateMotion path={d} dur="2.5s" repeatCount="indefinite"/>
            </circle>}
          </g>
        })}
      </g>
      {[...ids].sort((a,b)=>point(a)[1]-point(b)[1]).map(piece=>{
        const [x,y]=point(piece)
        const leaving=!visible.pieces.includes(piece)
        const actor=building(piece)
        const label=lesson?.labels[piece] ?? kit[piece].label
        const labelLines=piece==='M06' ? label.split(' ') : [label]
        const labelWidth=Math.max(74,...labelLines.map(line=>line.length*6.65+18))
        const labelHeight=labelLines.length===2 ? 34 : 22
        const [artHalfWidth,artHalfHeight]=artBounds[piece]
        const captionX=compact && piece==='M11' ? 22 : 0
        const above=piece==='M04' || piece==='M12' || piece==='M09' || piece==='M07' || (piece==='M03' && !compact)
        const captionY=above ? -94 : piece==='M03' ? 51 : piece==='M10' ? 16 : 36
        return <g key={piece} id={'inspect-'+piece} data-piece={piece}
          data-current={!fullKit && !focusDistributor && !leaving && piece===focus}
          data-camera-context={focusGroup && !focusGroup.includes(piece)}
          data-leaving={leaving} aria-hidden={leaving || undefined}
          className="kit-node"
          style={{transform:`translate(${x}px,${y}px) scale(${scale})`}} role={selectable && !leaving?'button':undefined}
          aria-label={selectable && !leaving?lesson && piece==='M01' && clock.step===0 ? `Select ${caseStudy.batch}` : 'Inspect '+label:undefined}
          aria-pressed={selectable && !leaving?selected===piece:undefined}
          tabIndex={selectable && !leaving?0:undefined} onClick={selectable && !leaving?()=>inspect(piece):undefined}
          onKeyDown={selectable && !leaving?event=>{
            if (event.key==='Enter' || event.key===' ') {event.preventDefault();inspect(piece)}
          }:undefined}>
          <g className="kit-node-arrival" style={{'--arrival':Math.min(ids.indexOf(piece),4)*50+'ms'} as CSSProperties}>
            <ellipse className="kit-art-shadow" cy={actor ? 43 : piece==='M10' ? -6 : 4}
              cx={piece==='M10' ? 0 : 4} rx={actor ? 46 : artHalfWidth*.83} ry={piece==='M10' ? 5 : 7}/>
            {actor ? <>
              <rect className="kit-node-hit" x="-68" y={actor==='plant' ? -94 : -63} width="136" height={actor==='plant' ? 170 : 139} rx="9"/>
              <SupplyActorArt actor={actor}/>
              {actor==='plant' && <g className="kit-count-note">
                <rect x="-48" y="-86" width="96" height="23" rx="6"/>
                <text y="-71">{caseStudy.chickens} received</text>
              </g>}
            </> : <>
              <rect className="kit-node-hit" x={captionX-labelWidth/2} y={captionY-10} width={labelWidth} height={labelHeight} rx="6"/>
              <g transform="translate(0 -34)">
                <rect className="kit-node-hit" x={-artHalfWidth} y={-artHalfHeight} width={artHalfWidth*2} height={artHalfHeight*2} rx="9"/>
                <KitIllustration id={piece} step={leaving ? renderedStep : clock.step}
                  playing={!leaving && !fullKit && !reduced && clock.mode!=='paused'} illustration={illustration}/>
              </g>
              <g className="kit-node-label" transform={`translate(${captionX} ${captionY})`}>
                <rect x={-labelWidth/2} y="-10" width={labelWidth} height={labelHeight} rx="6"/>
                <text y={labelLines.length===2 ? 4 : 5}>{labelLines.map((line,index)=><tspan key={line} x="0" dy={index ? 13 : 0}>{index ? ' '+line : line}</tspan>)}</text>
              </g>
            </>}
          </g>
        </g>
      })}
      {companies.map(company=>{
        const supplier=company.name===participantNames.supplier
        const actor=supplier || !lesson && company!==distributor
        const [x,y]=actor ? point(supplier ? 'M01' : 'M11') : compact ? company.compact : company.wide
        const height=company.caption ? 40 : 26
        return <g key={company.name} className="kit-company" data-company={company.name}
          data-camera-context={focusGroup && company!==distributor}
          data-leaving={company.step>lastVisibleStep}
          data-current={focusDistributor && company.name===distributor.name}
          transform={`translate(${x} ${actor ? y+(supplier ? 62 : -110)*scale : y})`} aria-hidden="true">
          <g className="kit-company-arrival">
            <rect x={-company.width/2} y={-height/2} width={company.width} height={height} rx="7"/>
            <text className="kit-company-name" y={company.caption ? -7 : 0} dominantBaseline="central">{company.name}</text>
            {company.caption && <text className="kit-company-caption" y="10" dominantBaseline="central">{company.caption}</text>}
          </g>
        </g>
      })}
    </>}
  }}/>
}
