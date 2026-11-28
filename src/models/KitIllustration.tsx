import { useId } from 'react'
import { caseStudy, kitSnapshot, type KitId } from '../kit'

const paper='#fffaf0', green='#d4e7c5', greenSide='#a8bd96', blue='#d8e7f1', blueSide='#aac4d7'
const amber='#f5e3bd', amberSide='#d7b783', violet='#e9dff0', violetSide='#c5b2d5'

function Lines({y,width=46}: {y:number,width?:number}) {
  return <path className="kit-art-detail" d={`M${-width/2} ${y}h${width}m${-width} 6h${width*0.66}`}/>
}

function Caption({x=0,y=10,children}: {x?:number,y?:number,children:string}) {
  return <text className="kit-art-caption" x={x} y={y}>{children}</text>
}

export const artBounds:Record<KitId,readonly [number,number]> = {
  M01:[53,39],M02:[52,32],M03:[34,43],M04:[52,38],M05:[55,28],M06:[52,30],
  M07:[44,39],M08:[66,41],M09:[45,38],M10:[64,27],M11:[40,40],M12:[43,35],
}

export type IllustrationState=Partial<Pick<ReturnType<typeof kitSnapshot>,'signed' | 'queued' | 'candidate' | 'voting' | 'applied'>> & {
  documentFace?:string
  verticalBatchTag?:boolean
  receivingBatch?:boolean
  openBlock?:boolean
  ledgerBlocks?:readonly {index:number,digest:string,previousHash:string | null}[]
  withholdingPeers?:readonly string[]
  appliedPeers?:readonly string[]
}

export function ValidatorIllustration({letter,active=false,withholding=false}:{letter:string,active?:boolean,withholding?:boolean}) {
  return <>
    <rect x="-17" y="-15" width="35" height="28" rx="5" fill={withholding ? amberSide : active ? greenSide : violetSide} transform="translate(3 4)"/>
    <rect x="-17" y="-15" width="35" height="28" rx="5" fill={withholding ? amber : active ? green : violet}/>
    <Caption y={4}>{letter}</Caption>
  </>
}

export function LedgerBlockIllustration({index,applied=false}:{index:number,applied?:boolean}) {
  return <g data-ledger-block={index}>
    <path d="M-18-13l7-7h29v30l-6 7h-30Z" fill={applied ? greenSide : violetSide}/>
    <path d="M-18-13l7-7h29l-6 7Z" fill={applied ? '#eaf2dc' : '#f4edf7'}/>
    <path d="M-18-13H12v28q0 3-3 3h-24q-3 0-3-3Z" fill={applied ? green : violet}/>
    <path d="M-18 4h30" className="kit-art-detail"/>
    <text className="kit-art-caption" x="-3" y="0" style={{fontSize:11}}>{String(index).padStart(2,'0')}</text>
    <path d="M-11 9H5m-16 4H0" className="kit-art-detail"/>
  </g>
}

export function KitIllustration({id,step,playing,illustration}: {id:KitId,step:number,playing:boolean,illustration?:IllustrationState}) {
  const state={...kitSnapshot(step),...illustration}
  const peerArrow=useId()
  switch (id) {
    case 'M01': return <g className="kit-art">
      <g transform={illustration?.verticalBatchTag ? 'rotate(-90)' : undefined}>
        <path d="m-52-16 20-15h75q8 0 8 8v46q0 8-8 8h-75l-20-15Z" fill={greenSide} transform="translate(3 5)"/>
        <path d="m-52-16 20-15h75q8 0 8 8v46q0 8-8 8h-75l-20-15Z" fill={green}/>
        <circle cx="-39" r="5" fill={paper}/>
      </g>
      {illustration?.verticalBatchTag ? <>
        <text className="kit-art-caption" y="-29" style={{fontSize:11}}>BATCH</text>
        <text className="kit-art-caption" y="-10" style={{fontSize:18}}>{caseStudy.batch.split(' ').at(-1)}</text>
        <rect x="-23" y="-1" width="46" height="25" rx="3" fill={paper} className="kit-art-fine"/>
        <text className="kit-art-caption" y="10" style={{fontSize:10}}>
          {caseStudy.chickens}<tspan x="0" dy="10" style={{fontSize:8}}>{' CHICKENS'}</tspan>
        </text>
      </> : <>
        <text className="kit-art-caption" x="6" y="-5" style={{fontSize:11}}>{caseStudy.batch.toUpperCase()}</text>
        <rect x="-29" y="4" width="70" height="17" rx="2" fill={paper} className="kit-art-fine"/>
        <Caption x={6} y={15}>{caseStudy.chickens+' CHICKENS'}</Caption>
      </>}
    </g>
    case 'M02': return <g className="kit-art">
      <path d="M-40-22h75q12 0 12 10v32q0 11-11 11h-75q-12 0-12-10v-33q0-10 11-10Z" fill="#825c48"/>
      <rect x="-27" y="-30" width="43" height="22" rx="4" fill={paper} transform="rotate(-7)"/>
      <rect x="-3" y="-29" width="34" height="22" rx="4" fill={blue} transform="rotate(6)"/>
      <rect x="-49" y="-16" width="92" height="43" rx="8" fill="#c1906e"/>
      <rect x="-43" y="-10" width="78" height="31" rx="5" fill="none" stroke="#745242" strokeDasharray="2.4 2.7" className="kit-art-fine"/>
      <path d="M28-4h18a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H28a8.5 8.5 0 0 1 0-17Z" fill="#a37154"/>
      <circle cx="31" cy="4.5" r="2.7" fill={paper} className="kit-art-fine"/>
      <path d="M-14 5a5 5 0 1 1 0-2H4v4m-5-4v3" fill="none"/>
    </g>
    case 'M03': return <g className="kit-art">
      <path d="M-31-39h48l15 15v66h-63Z" fill={amberSide} transform="translate(3 1)"/>
      <path d="M-34-44h49l16 16v68h-65Z" fill={paper}/>
      <path d="M15-44v16h16" fill={amber}/>
      <Caption y={-21}>HALAL</Caption><Caption y={-10}>CERTIFICATE</Caption>
      <Lines y={0} width={40}/>
      <rect x="-17" y="17" width="34" height="12" rx="2" fill={amber} className="kit-art-fine"/>
      <text y="25" className="kit-art-caption kit-art-small">SAMPLE</text>
    </g>
    case 'M04': return <g className="kit-art">
      <rect x="-42" y="-6" width="88" height="39" rx="5" fill={blueSide}/>
      <path d="M-36-39H24l13 12V16h-73Z" fill={paper}/>
      <path d="M24-39v12h13" fill={blue}/>
      <Caption y={-23}>{illustration?.documentFace ?? caseStudy.receipt.toUpperCase()}</Caption><Lines y={-16} width={46}/>
      <path d="M-52-6-4 16 46-6v37a5 5 0 0 1-5 5h-88a5 5 0 0 1-5-5Z" fill={blue}/>
      {state.signed ? <Caption y={29}>SIGNED</Caption> : illustration?.documentFace && <Caption y={29}>DRAFT</Caption>}
    </g>
    case 'M05': return <g className="kit-art">
      <path d="m-44-25 88 0 10 30-9 22h-90l-9-22Z" fill={blueSide}/>
      <path d="M-44-25h88L54 5H-54Z" fill={blue}/>
      <path d="M-36-18h72l8 23h-88Z" fill="#8eabbe"/>
      <path d="M-32-10h64l8 15h-80Z" fill="#bad0de" className="kit-art-fine"/>
      {state.queued && <g className="kit-art-fine">
        <path d="m-25-15 42-5 11 19-43 6Z" fill={paper}/>
        <path d="m-17-9 25-3m-22 7 17-2" className="kit-art-detail"/>
      </g>}
      <path d="M-54 5h35l7 8h24l7-8h35l-9 22h-90Z" fill={blue}/>
      <Caption y={23}>PENDING</Caption>
    </g>
    case 'M06': return <g className="kit-art">
      <path d="m-49-16 13-13h79l10 13v39l-10 9h-92Z" fill={greenSide}/>
      <path d="m-49-16 13-13h79L32-16Z" fill={green}/>
      <rect x="-49" y="-16" width="82" height="46" rx="4" fill={green}/>
      <rect x="-37" y="-7" width="58" height="28" rx="3" fill={paper}/>
      <path d="m-30 3 4 4 7-8m-11 13 4 4 7-8m7-4h24m-24 9H8" fill="none" className="kit-art-detail"/>
      <circle cx="44" cy="8" r="3" fill={green}/>
    </g>
    case 'M07': return <g className="kit-art">
      <rect x="-39" y="-31" width="76" height="65" rx="3" fill={amberSide} transform="translate(6 5)"/>
      <rect x="-39" y="-34" width="76" height="65" rx="3" fill={amber}/>
      <path d="M-29-34v65" fill="none"/>
      {['REQUEST','BLOCK','COMMIT'].map((line,i)=><g key={line} transform={`translate(2 ${-17+i*17})`}>
        <rect x="-25" y="-9" width="53" height="13" rx="2" fill={paper} className="kit-art-fine"/>
        <Caption y={1}>{line}</Caption>
      </g>)}
    </g>
    case 'M08': return <g className="kit-art">
      <defs><marker id={peerArrow} markerWidth="5" markerHeight="5" refX="4.4" refY="2.5"
        markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0 5 2.5 0 5Z" fill="#344237" stroke="none"/></marker></defs>
      {['M-20-22H20','M-20 22H20','M-40-6V6','M40-6V6','M-20-12 20 12','M20-12-20 12'].map(d=>
        <path key={d} d={d} className="kit-art-detail kit-peer-line" strokeDasharray={state.voting?undefined:'3 3'}
          markerStart={state.voting?`url(#${peerArrow})`:undefined} markerEnd={state.voting?`url(#${peerArrow})`:undefined}/>)}
      {state.voting && playing && <circle r="3.6" className="kit-peer-packet">
        <animateMotion path="M-40-22 40-22-40 22 40 22-40-22" dur="3.4s" repeatCount="indefinite"/>
      </circle>}
      {[-40,40].flatMap((x,column)=>[-22,22].map((y,row)=>{
        const letter='ABCD'[row*2+column]
        return <g key={letter} transform={`translate(${x} ${y})`}>
          <ValidatorIllustration letter={letter} active={state.appliedPeers?.includes(letter) ?? state.applied}
            withholding={state.withholdingPeers?.includes(letter)}/>
        </g>
      }))}
    </g>
    case 'M09': return <g className="kit-art">
      <path d="M0-38 43-18v38L0 39-43 20v-38Z" fill={violetSide}/>
      <path className={state.openBlock ? 'ledger-open-lid' : undefined} d="m0-38 43 20L0 2l-43-20Z" fill={violet}/>
      {state.openBlock && <g className="ledger-insert">
        <path d="M-21-29 16-42l17 8-37 16Z" fill={paper}/>
        <path d="M-10-29 13-37m-17 11 19-7" className="kit-art-detail"/>
      </g>}
      <path d="M-43-18 0 2v37l-43-19Z" fill="#f0e9f5"/>
      {(state.candidate || state.applied) && <path d="m-32-9 23 10v23l-23-10Z" fill={state.applied?green:blue}/>}
      <path d="M0 2v37" fill="none"/>
    </g>
    case 'M10': {
      const blocks=state.ledgerBlocks
      const indices=blocks?.map(block=>block.index) ?? (state.applied ? [1,2,3] : [1,2])
      return <g className="kit-art">
        {indices.map((index,i)=>{
          const linked=i>0 && (!blocks || blocks[i].previousHash===blocks[i-1].digest)
          return <g key={index} transform={`translate(${(i-(indices.length-1)/2)*46} 0)`}>
            {linked && <path data-ledger-reference={`${index}-${indices[i-1]}`} d="M-20 0h-6m3-3-3 3 3 3" fill="none"/>}
            <LedgerBlockIllustration index={index} applied={state.applied && i===indices.length-1}/>
          </g>
        })}
      </g>
    }
    case 'M11': return <g className="kit-art">
      <rect x="-31" y="-36" width="65" height="72" rx="6" fill={amberSide} transform="translate(4 4)"/>
      <rect x="-33" y="-36" width="65" height="72" rx="6" fill={amber}/>
      <rect x="-25" y="-29" width="49" height="56" rx="3" fill={paper}/>
      <rect x="-14" y="-40" width="28" height="12" rx="4" fill={amberSide}/>
      <Caption y={-11}>COUNT</Caption>
      <text y="11" className="kit-art-caption kit-art-count">{caseStudy.chickens}</text>
      {illustration?.receivingBatch ?
        <text className="kit-art-caption" y="24" style={{fontSize:7.4}}>{caseStudy.batch.toUpperCase()}</text> :
        <path d="M-13 18h26" className="kit-art-detail"/>}
    </g>
    case 'M12': return <g className="kit-art">
      <path d="M-42-21c0-16 84-16 84 0v42c0 17-84 17-84 0Z" fill={violetSide}/>
      <path d="M-42-21c0 16 84 16 84 0v39c0 15-84 15-84 0Z" fill={violet}/>
      <ellipse cy="-21" rx="42" ry="13" fill="#f1e8f6"/>
      <path d="M-42-3c0 5 10 9 22 11M20 8c12-2 22-6 22-11" className="kit-art-detail"/>
      <rect x="-16" y="-4" width="32" height="27" rx="4" fill="#b7a2c9" className="kit-art-fine"/>
      <path d="M-11 5V2h8l3 4h11v12h-22Z" fill={paper} className="kit-art-fine"/>
      <path d="M-11 8h22m-14 5h6" className="kit-art-detail"/>
      <circle cx="29" cy="15" r="2.5" fill={paper} className="kit-art-fine"/>
    </g>
  }
}
