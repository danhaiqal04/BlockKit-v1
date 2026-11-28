import type { ReactNode } from 'react'
import KitDiagram, { RoutePacket } from './KitDiagram'
import { linkPath } from './diagramRoutes'
import { validators, type Validator } from './consensus'
import { caseStudy, participantNames, type BoardPoint } from './kit'
import { blockNames, committedBlocks, type LedgerReview } from './ledger'
import { KitIllustration, LedgerBlockIllustration, ValidatorIllustration } from './models/KitIllustration'
import SupplyActorArt from './models/SupplyActorArt'

export type LedgerPiece=number | Validator | 'Candidate' | 'Transaction' | 'Evidence' | 'Sandbox' | 'Peers' | 'Batch' | 'History'

interface Props {
  step:number
  label:string
  review:LedgerReview | null
  appended:boolean
  traced:boolean
  altered:boolean
  replay:number
  selected:LedgerPiece | null
  inspect:(piece:LedgerPiece)=>void
}

const number=(index:number)=>String(index).padStart(2,'0')

export default function LedgerBoard({step,label,review,appended,traced,altered,replay,selected,inspect}:Props) {
  const proposal=review?.proposal
  const applied=review?.result?.replicas.some(replica=>replica.applied) ?? false
  const block=proposal?.blockIndex ?? 4

  return <KitDiagram step={step+1} title={`Ledger history · ${label}`} interactive motion compose={({compact,id,reduced})=>{
    const width=compact ? 410 : 800
    const height=compact ? (step===5 && applied ? 650 : 510) : 438
    const nodes:ReactNode[]=[]
    const links:ReactNode[]=[]

    function node(piece:LedgerPiece,[x,y]:BoardPoint,name:string,detail:string,art:ReactNode,tone='idle') {
      nodes.push(<g key={piece} id={`ledger-inspect-${piece}`} data-ledger-piece={piece} data-state={tone}
        style={{transform:`translate(${x}px,${y}px)`}} className="kit-node consensus-node"
        role="button" aria-label={'Inspect '+name} aria-pressed={selected===piece} tabIndex={0} onClick={()=>inspect(piece)}
        onKeyDown={event=>{if (event.key==='Enter' || event.key===' ') {event.preventDefault();inspect(piece)}}}>
        <g className="kit-node-arrival">
          <rect className="kit-node-hit" x="-78" y="-59" width="156" height="141" rx="7"/>
          <ellipse className="kit-art-shadow" cx="4" cy="38" rx="39" ry="6"/>
          {art}
          <g className="kit-node-label">
            <rect x="-74" y="44" width="148" height="35" rx="6"/>
            <text y="58">{name}</text><text className="consensus-node-detail" y="72">{detail}</text>
          </g>
        </g>
      </g>)
    }

    function link(key:string,points:readonly BoardPoint[],active=false) {
      const d=linkPath(points)
      links.push(<g key={`${key}-${active ? replay : 0}`} data-ledger-link={key} className="kit-link" data-active={active}>
        <path d={d} className="kit-link-stroke" pathLength="1"/>
        <path d={d} className="kit-link-tip" markerEnd={`url(#${id}arrow)`}/>
        {active && !reduced && <RoutePacket path={d} className="consensus-packet" r={4} delay={.35}/>}
      </g>)
    }

    function historyNode(index:number,point:BoardPoint) {
      node(index,point,`Block ${number(index)}`,blockNames[index],<g className="kit-art" transform="scale(1.66)">
        <LedgerBlockIllustration index={index} applied={index===block}/>
      </g>,index===block ? 'active' : 'idle')
    }

    function candidate(point:BoardPoint,openBlock=false) {
      node('Candidate',point,'Candidate block',`Block ${number(block)} · Proposed`,
        <KitIllustration id="M09" step={0} playing={false} illustration={{candidate:true,openBlock}}/>)
    }

    if ((step===0 || step===5) && review) {
      const positions:BoardPoint[]=compact ? [[112,105],[294,105],[294,320],[112,320],[205,540]] :
        [[87,192],[243,192],[399,192],[555,192],[711,192]]
      for (const item of review.history) historyNode(item.index,positions[item.index])
      if (review.history[2].previousHash) link('02-01',compact ? [[338,320],[382,320],[382,105],[338,105]] : [[358,193],[285,193]])
      link('01-00',compact ? [[250,105],[155,105]] : [[201,193],[129,193]])
      link('03-02',compact ? [[156,320],[251,320]] : [[513,193],[441,193]])
      if (step===5 && applied) {
        if (appended) {
          historyNode(block,positions[block])
          link('04-03',compact ? [[153,540],[30,540],[30,320],[73,320]] : [[669,193],[597,193]],true)
        } else candidate(positions[block])
      }
    }
    if (step===1 && review) {
      historyNode(3,compact ? [117,342] : [208,252])
      if (proposal) {
        candidate(compact ? [281,145] : [588,175])
        link('previous-hash',compact ? [[223,145],[117,145],[117,294]] : [[528,187],[257,240]],true)
      }
    }
    if (step===2 && proposal) {
      candidate(compact ? [205,134] : [399,121],true)
      node('Transaction',compact ? [107,345] : [231,308],'Production record','Signed transaction',
        <KitIllustration id="M04" step={0} playing={false} illustration={{documentFace:'PROD 2411',signed:true}}/>)
      node('Evidence',compact ? [303,345] : [573,308],'Evidence store','Reference + hash',<KitIllustration id="M12" step={0} playing={false}/>)
      link('block-data',compact ? [[153,134],[107,134],[107,299]] : [[342,130],[231,130],[231,263]],true)
      link('evidence',compact ? [[165,342],[254,342]] : [[290,304],[520,304]],true)
    }
    if (step===3 && proposal) {
      candidate(compact ? [113,129] : [217,218])
      node('Sandbox',compact ? [297,348] : [588,218],'Sandbox copy',altered ? 'Quantity changed' : 'Original contents',
        <KitIllustration id="M09" step={0} playing={false} illustration={{candidate:true}}/>,altered ? 'withholding' : 'idle')
      link('copy',compact ? [[164,129],[297,129],[297,298]] : [[277,219],[529,219]],true)
    }
    if (step===4 && proposal) {
      candidate(compact ? [113,131] : [225,218])
      node('Peers',compact ? [297,348] : [579,218],'PBFT outcome',applied ? 'Commit recorded' : review?.result ? 'Block withheld' : 'Awaiting outcome',
        <KitIllustration id="M08" step={0} playing={false} illustration={{applied}}/>,applied ? 'active' : 'idle')
      if (review?.result) link('consensus-outcome',compact ? [[165,131],[297,131],[297,298]] : [[284,218],[502,218]],applied)
    }
    if (step===6 && review) {
      for (const [index,peer] of validators.entries()) {
        const replica=review.result?.replicas[index]
        const localBlock=replica?.tip.index ?? 3
        const [x,y]=compact ? [110+190*(index%2),121+210*Math.floor(index/2)] : [108+195*index,199]
        node(peer,[x,y],`Validator ${peer}`,`Tip · Block ${number(localBlock)}`,
          <g className="kit-art" transform="scale(2.15)"><ValidatorIllustration letter={peer} active={replica?.applied}/></g>,replica?.applied ? 'active' : 'idle')
      }
    }
    if (step===7 && review) {
      node('Batch',compact ? [113,125] : [225,216],participantNames.distributor,`Looks up ${caseStudy.batch}`,
        <g transform="scale(.78)"><SupplyActorArt actor="depot"/></g>)
      node('History',compact ? [274,347] : [581,216],'Linked ledger',applied ? 'Through Block 04' : 'Through Block 03',
        <KitIllustration id="M10" step={0} playing={false} illustration={{applied,ledgerBlocks:committedBlocks(review).slice(-3)}}/>,traced ? 'active' : 'idle')
      if (traced) link('trace',compact ? [[172,125],[274,125],[274,298]] : [[288,216],[501,216]],true)
    }
    return {width,height,centerX:width/2,centerY:height/2,content:<>
      <g aria-hidden="true">{links}</g>{nodes}
      {!nodes.length && <text x={width/2} y={height/2} className="ledger-empty">{review ? 'Candidate needed for this view' : 'Classroom ledger'}</text>}
    </>}
  }}/>
}
