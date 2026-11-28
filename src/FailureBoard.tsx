import { type ReactNode } from 'react'
import type { FailureResult } from './failure'
import { failureScenarios, type FailureScenarioId } from './failureScenarios'
import { participantNames, type BoardPoint, type KitId } from './kit'
import KitDiagram, { RoutePacket } from './KitDiagram'
import { linkPath } from './diagramRoutes'
import { KitIllustration, type IllustrationState } from './models/KitIllustration'
import SupplyActorArt from './models/SupplyActorArt'

export type FailurePiece='Input' | 'Submission' | 'Check' | 'Peers' | 'History'
type Node={id:FailurePiece,model:KitId,label:string,caption:string,art?:IllustrationState,tone?:string}

interface Props {
  scenarioId:FailureScenarioId
  step:number
  phase:string
  submitted:boolean
  result:FailureResult | null
  replay:number
  selected:FailurePiece | null
  inspect:(piece:FailurePiece)=>void
}

const number=(index:number)=>String(index).padStart(2,'0')

export default function FailureBoard({scenarioId,step,phase,submitted,result,replay,selected,inspect}:Props) {
  const scenario=failureScenarios[scenarioId]
  const nodes:Node[]=[{id:'Input',model:scenario.subject,label:scenarioId==='duplicate' ? participantNames.supplier : scenario.subjectLabel,caption:'Batch 2411',art:{
    candidate:true,signed:true,documentFace:scenarioId==='contamination' ? 'VIOLATION' : 'PROD 2411',
  }}]
  const roundPeers:IllustrationState={
    withholdingPeers:scenarioId==='one' ? ['D'] : scenarioId==='two' ? ['C','D'] : [],
    appliedPeers:result?.replicas?.filter(replica=>replica.committed).map(replica=>replica.id),
  }
  if (step===1 && submitted) {
    nodes.push({id:'Submission',model:scenario.subject==='M09' ? scenario.check : 'M05',
      label:scenario.subject==='M09' ? scenario.checkLabel : 'Submitted example',caption:'Ready for review',art:{...roundPeers,queued:true}})
  }
  if (step>=2) {
    nodes.push({id:'Check',model:scenario.check,label:scenario.checkLabel,caption:result ? 'Checks evaluated' : 'Ready to check',
      tone:result?.tone,art:roundPeers})
  }
  if (step>=3 && scenarioId==='contamination' && result) {
    nodes.push({id:'Peers',model:'M08',label:'Validator peers',caption:'Violation round',art:roundPeers})
  }
  const tip=result?.ledger.at(-1)
  const appended=Boolean(tip && result && tip.index>result.previousTip.index)
  if (step>=4 && tip && result) {
    nodes.push({id:'History',model:'M10',label:'Sandbox ledger',caption:`Tip · Block ${number(tip.index)}`,
      art:{applied:tip.index>=4,ledgerBlocks:result.ledger.slice(-3)},tone:result.tone})
  }

  return <KitDiagram step={step+1} title={`Failure simulation · ${scenario.title} · ${phase}`} interactive motion
    compose={({compact,reduced,id})=>{
      const points:BoardPoint[]=compact ? [[111,119],[298,119],[298,353],[111,353]] : [[106,202],[302,202],[498,202],[694,202]]
      const last=points[nodes.length-1]
      const first=points[0]
      const width=compact ? nodes.length===1 ? 250 : 412 : last[0]-first[0]+228
      const height=compact ? last[1]-first[1]+245 : 375
      const centerY=(first[1]+last[1])/2+17
      const centerX=compact && nodes.length>1 ? 205 : (first[0]+last[0])/2

      function route(index:number) {
        const to=nodes[index]
        if (to.id==='History' && !appended) return null
        const [x,y]=points[index-1]
        const [tx,ty]=points[index]
        const direction=tx>x ? 1 : -1
        const pointsOnRoute:BoardPoint[]=y===ty ? [[x+direction*72,y],[tx-direction*72,ty]] : [[x,y+86],[tx,ty-53]]
        const path=linkPath(pointsOnRoute)
        const active=Boolean(result) || step===1
        return <g key={`${to.id}-${active}-${replay}`} data-failure-route={to.id} className="kit-link" data-active={active}>
          <path className="kit-link-stroke" d={path} pathLength="1"/>
          <path className="kit-link-tip" d={path} markerEnd={`url(#${id}arrow)`}/>
          {active && !reduced && <RoutePacket path={path} className="consensus-packet" r={4} delay={.35}/>}
        </g>
      }

      function illustration(node:Node):ReactNode {
        if (node.id==='Input' && scenarioId==='duplicate') {
          return <g transform="scale(.84)"><SupplyActorArt actor="farm"/></g>
        }
        const size=node.model==='M08' ? 1.13 : 1.04
        return <g transform={`scale(${size})`}><KitIllustration id={node.model} step={0} playing={false} illustration={node.art}/></g>
      }

      return {width,height,centerX,centerY,content:<>
        <g aria-hidden="true">{nodes.slice(1).map((_,index)=>route(index+1))}</g>
        {nodes.map((node,index)=>{
          const [x,y]=points[index]
          return <g key={node.id} id={`failure-inspect-${node.id}`} data-failure-piece={node.id} data-model={node.model}
            data-tone={node.tone} className="kit-node failure-node"
            style={{transform:`translate(${x}px,${y}px)`}} role="button" tabIndex={0} aria-label={'Inspect '+node.label}
            aria-pressed={selected===node.id} onClick={()=>inspect(node.id)}
            onKeyDown={event=>{if (event.key==='Enter' || event.key===' ') {event.preventDefault();inspect(node.id)}}}>
            <g className="kit-node-arrival">
              <rect className="kit-node-hit" x="-79" y="-55" width="158" height="136" rx="7"/>
              <ellipse className="kit-art-shadow" cx="4" cy="41" rx="43" ry="6"/>
              {illustration(node)}
              <g className="kit-node-label">
                <rect x="-75" y="46" width="150" height="35" rx="6"/>
                <text y="60">{node.label}</text><text className="consensus-node-detail" y="74">{node.caption}</text>
              </g>
            </g>
          </g>
        })}
      </>}
    }}/>
}
