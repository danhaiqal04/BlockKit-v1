import KitDiagram, { RoutePacket } from './KitDiagram'
import { foundationsPieces, type ActorArt, type FoundationLink, type FoundationStep, type PieceId } from './foundations'
import { type BoardPoint, type KitId } from './kit'
import { linkPath } from './diagramRoutes'
import FoundationArt from './models/FoundationArt'
import { KitIllustration } from './models/KitIllustration'
import type { Playback } from './useLessonPlayer'

interface Props {
  snapshot:FoundationStep
  clock:Playback
  links:readonly FoundationLink[]
  selected:PieceId | null
  inspect:(id:PieceId)=>void
  captions?:Partial<Record<PieceId,string>>
}

const isSupplyActor=(piece:PieceId)=>piece==='farm' || piece==='plant' || piece==='distributor'

export default function FoundationBoard({snapshot,clock,links,selected,inspect,captions}:Props) {
  return <KitDiagram step={clock.step+1} title={snapshot.title} interactive motion={clock.mode!=='paused'}
    compose={({compact,reduced,id})=>{
      const many=snapshot.pieces.length>2
      const receiptJoin=links.some(([from,to])=>from==='batch' && to==='receipt') && links.some(([from,to])=>from==='certificate' && to==='receipt')
      const positions:BoardPoint[]=receiptJoin ? compact ? [[104,151],[294,99],[294,343]] : [[134,246],[401,107],[668,246]] :
        compact ? many ? [[104,127],[294,127],[294,343]] : [[108,142],[295,299]] :
        many ? [[134,205],[401,172],[668,211]] : [[208,205],[592,236]]
      const point=(key:PieceId)=>positions[snapshot.pieces.indexOf(key)]

      return {width:compact ? 413 : 800,height:compact ? many ? 453 : 420 : 412,centerX:compact ? 203 : 400,centerY:compact ? 237 : 219,content:<>
        <g aria-hidden="true">{links.map(([from,to,kind])=>{
          const [x,y]=point(from),[tx,ty]=point(to)
          const direction=tx>=x ? 1 : -1
          const start:BoardPoint=x===tx ? [x,y+(isSupplyActor(from) ? 110 : 93)] : [x+direction*(isSupplyActor(from) ? 82 : 70),y+2]
          const end:BoardPoint=x===tx ? [tx,ty-(isSupplyActor(to) ? 75 : 52)] :
            [tx-direction*(isSupplyActor(to) ? 80 : 67),ty-(receiptJoin && from==='certificate' ? 24 : 4)]
          const middleX=(start[0]+end[0])/2,middleY=(start[1]+end[1])/2
          const bends:BoardPoint[]=compact && x!==tx && Math.abs(y-ty)>50 ? [[middleX,start[1]],[middleX,end[1]]] : []
          const route=linkPath([start,...bends,end])
          const dx=end[0]-start[0],dy=end[1]-start[1]
          const gapRatio=12/Math.hypot(dx,dy)
          const gapRoute=linkPath([start,[middleX-dx*gapRatio,middleY-dy*gapRatio]])+' '+
            linkPath([[middleX+dx*gapRatio,middleY+dy*gapRatio],end])
          return <g className="foundation-route" data-kind={kind} data-from={from} data-to={to} key={`${from}-${to}-${kind}`}>
            <path d={kind==='gap' ? gapRoute : route} markerEnd={kind==='gap' ? undefined : `url(#${id}arrow)`}/>
            {kind==='gap' && <path className="foundation-gap-mark" d={`M${middleX-4} ${middleY-4}l8 8m0-8-8 8`}/>}
            {kind!=='gap' && !reduced && clock.mode!=='paused' &&
              <RoutePacket key={clock.startedAt} path={route} className="consensus-packet" r={4} delay={.25}/>}
          </g>
        })}</g>
        {snapshot.pieces.map((piece,index)=>{
          const item=foundationsPieces[piece]
          const [x,y]=positions[index]
          const core=item.art.startsWith('M')
          const labelY=isSupplyActor(piece) ? 59 : 49
          return <g key={piece} id={`foundation-inspect-${piece}`} data-foundation-piece={piece}
            className="kit-node foundation-node"
            style={{transform:`translate(${x}px,${y}px)`}} role="button" tabIndex={0} aria-label={`Inspect ${item.name}`}
            aria-pressed={selected===piece} onClick={()=>inspect(piece)} onKeyDown={event=>{
              if (event.key==='Enter' || event.key===' ') {event.preventDefault();inspect(piece)}
            }}>
            <g className="kit-node-arrival">
              <rect className="kit-node-hit" x="-83" y="-72" width="166" height={labelY+117} rx="8"/>
              {piece!=='carrier' && <ellipse className="kit-art-shadow" cx="3" cy="43" rx="46" ry="6"/>}
              <g transform="scale(1.06)">{core ?
                <KitIllustration id={item.art as KitId} step={0} playing={false} illustration={{
                  signed:piece==='submission',applied:piece==='ledger',documentFace:piece==='submission' ? 'PROD 2411' : undefined,
                }}/> : <FoundationArt art={item.art as ActorArt}/>}
              </g>
              <g className="kit-node-label" transform={`translate(0 ${labelY})`}>
                <rect x="-79" y="0" width="158" height="43" rx="7"/>
                <text y="16">{item.name}</text><text y="33" className="consensus-node-detail">{captions?.[piece] ?? item.caption}</text>
              </g>
            </g>
          </g>
        })}
      </>}
    }}/>
}
