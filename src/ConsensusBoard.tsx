import type { CSSProperties, ReactNode } from 'react'
import KitDiagram, { RoutePacket } from './KitDiagram'
import { linkPath } from './diagramRoutes'
import { KitIllustration, ValidatorIllustration } from './models/KitIllustration'
import SupplyActorArt from './models/SupplyActorArt'
import { type Address, type ConsensusMessage, type Phase, validators } from './consensus'
import type { BoardPoint } from './kit'

export type Station=Address | 'Candidate' | 'Rules'
export type ValidatorDisplay={id:typeof validators[number],status:string,tone:'idle' | 'active' | 'withholding'}

interface Props {
  step:number
  phase:Phase
  packets:readonly ConsensusMessage[]
  peers:readonly ValidatorDisplay[]
  blockIndex?:number
  applied:boolean
  replay:number
  selected:Station | null
  inspect:(station:Station)=>void
}

const wide:Record<Station,BoardPoint>={
  Client:[126,226],Candidate:[126,386],Rules:[126,88],A:[349,128],B:[649,128],C:[349,344],D:[649,344],
}
const compactPoints:Record<Station,BoardPoint>={
  Client:[105,92],Candidate:[307,92],A:[106,292],B:[306,292],C:[106,504],D:[306,504],Rules:[206,653],
}
const replyRoutes:{wide:Partial<Record<Address,BoardPoint[]>>,compact:Partial<Record<Address,BoardPoint[]>>}={
  wide:{
    B:[[601,128],[536,128],[536,216],[190,216]],
    D:[[601,344],[536,344],[536,245],[190,245]],
  },
  compact:{
    B:[[306,246],[306,216],[124,216],[124,176]],
    C:[[58,504],[18,504],[18,92],[44,92]],
    D:[[354,504],[398,504],[398,195],[143,195],[143,176]],
  },
}

function routeEndpoint(center:BoardPoint,towards:BoardPoint,station:Address):BoardPoint {
  const [dx,dy]=[towards[0]-center[0],towards[1]-center[1]]
  const tile=Math.min((station==='Client'?60:48)/Math.abs(dx),46/Math.abs(dy))
  const crossesLabel=dy>0 && Math.abs(dx*40/dy)<78
  const distance=crossesLabel ? Math.max(tile,Math.min(79/Math.abs(dx),84/dy)) : tile
  return [center[0]+dx*distance,center[1]+dy*distance]
}

export default function ConsensusBoard({step,phase,packets,peers,blockIndex,applied,replay,selected,inspect}:Props) {
  const showRules=step>=2
  return <KitDiagram step={step+1} title={`Consensus flow · ${phase}`} interactive motion={packets.length>0}
    description="Four separately inspectable validators, the production request and its candidate block."
    compose={({compact,reduced,id})=>{
      const places=compact ? compactPoints : wide
      const width=compact ? 423 : 800
      const height=compact ? showRules ? 744 : 608 : showRules ? 474 : 430
      // Leave room above the first row for the detail card on compact screens.
      const centerY=compact ? height/2-55 : showRules ? 238 : 252
      const routes=new Map<string,{path:string,reverse:boolean}>()
      const packetPaths=packets.map(packet=>{
        const from=places[packet.from], to=places[packet.to]
        const replyPath=packet.phase==='Reply' ? (compact ? replyRoutes.compact : replyRoutes.wide)[packet.from] : undefined
        const points=replyPath ?? [routeEndpoint(from,to,packet.from),routeEndpoint(to,from,packet.to)]
        const path=linkPath(points)
        const key=[packet.from,packet.to].sort().join('-')
        const route=routes.get(key)
        if (route) route.reverse=true
        else routes.set(key,{path,reverse:false})
        return {packet,path}
      })

      function node(station:Station,name:string,detail:string,tone:string,art:ReactNode) {
        const [x,y]=places[station]
        return <g key={station} id={'inspect-'+station} data-station={station} data-state={tone}
          className="kit-node consensus-node" role="button" tabIndex={0}
          aria-label={'Inspect '+name} aria-pressed={selected===station} onClick={()=>inspect(station)}
          style={{transform:`translate(${x}px,${y}px)`}} onKeyDown={event=>{
            if (event.key==='Enter' || event.key===' ') {event.preventDefault();inspect(station)}
          }}>
          <g className="kit-node-arrival" style={{'--arrival':station==='Client' ? '0ms' : '100ms'} as CSSProperties}>
            <rect className="kit-node-hit" x="-59" y="-43" width="118" height="83" rx="9"/>
            <rect className="kit-node-hit" x="-76" y="40" width="152" height="36" rx="6"/>
            <ellipse className="kit-art-shadow" cx="3" cy="37" rx="38" ry="5"/>
            {art}
            <g className="kit-node-label">
              <rect x="-74" y="40" width="148" height="36" rx="6"/>
              <text y="55">{name}</text>
              <text className="consensus-node-detail" y="69">{detail}</text>
            </g>
          </g>
        </g>
      }

      return {width,height,centerX:width/2,centerY,content:<>
        <g aria-hidden="true" className="consensus-messages" data-phase={phase}>
          {[...routes.entries()].map(([key,route])=><path key={key} className="consensus-route" d={route.path}
            markerStart={route.reverse ? `url(#${id}arrow)` : undefined} markerEnd={`url(#${id}arrow)`}/>)}
          {!reduced && packetPaths.map(({packet,path},index)=><RoutePacket key={`${phase}:${replay}:${packet.from}:${packet.to}`}
            className="consensus-packet" path={path} delay={(index%5)*.1}/>)}
        </g>
        {node('Client','Slaughter House','Production request','idle',
          <g transform="scale(.78)"><SupplyActorArt actor="plant"/></g>)}
        {blockIndex!==undefined && node('Candidate','Candidate block',`Block ${String(blockIndex).padStart(2,'0')} · ${applied ? 'Applied' : 'Proposed'}`,applied ? 'active' : 'idle',
          <KitIllustration id="M09" step={0} playing={false} illustration={{candidate:true,applied}}/>)}
        {showRules && node('Rules','Protocol rules','CR08–CR10','idle',
          <KitIllustration id="M07" step={0} playing={false}/>)}
        {peers.map(peer=>node(peer.id,'Validator '+peer.id,peer.status,peer.tone,
          <g className="kit-art" transform="scale(2.15)"><ValidatorIllustration letter={peer.id} active={peer.tone==='active'} withholding={peer.tone==='withholding'}/></g>))}
      </>}
    }}/>
}
