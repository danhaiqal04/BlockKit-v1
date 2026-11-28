import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { KitId } from '../kit'
import { artBounds, KitIllustration, type IllustrationState } from '../models/KitIllustration'

export interface TabletopCardData {
  title:string
  value:string
  detail:string
  piece?:KitId
  illustration?:IllustrationState
  tone?:'pass' | 'caution' | 'rejected'
}

export default function TabletopCard({card}: {card:TabletopCardData}) {
  const [halfWidth,halfHeight]=card.illustration?.verticalBatchTag ? [33,50] : card.piece ? artBounds[card.piece] : [0,0]
  return <section key={card.title} className="kit-step-card" aria-label={card.title} data-tone={card.tone}>
    <div>
      <p className="kit-step-card-title">{card.title}</p>
      <strong>{card.value}</strong>
      <p>{card.detail}</p>
    </div>
    {card.piece && <svg viewBox={`${-halfWidth-6} ${-halfHeight-6} ${halfWidth*2+12} ${halfHeight*2+12}`} aria-hidden="true">
      <KitIllustration id={card.piece} step={0} playing={false} illustration={card.illustration}/>
    </svg>}
  </section>
}

const cardInset=12
const diagramContent='.kit-art,.kit-node-label,.kit-company,.kit-count-note,.kit-link-label,.kit-zoom,.kit-link-stroke,.consensus-route'

export function DiagramWithCard({card,children,placement}: {card:TabletopCardData,children:ReactNode,placement?:'stay-inside' | 'upper-right'}) {
  const frame=useRef<HTMLDivElement>(null)
  const anchor=useRef<HTMLDivElement>(null)

  useLayoutEffect(()=>{
    const container=frame.current
    const cardBox=anchor.current
    const stage=container?.querySelector<HTMLElement>('.kit-surface')
    if (!container || !cardBox || !stage) return
    const desktop=matchMedia('(min-width:951px) and (min-height:600px)')
    const place=()=>{
      if (placement==='upper-right' && !desktop.matches) {
        container.dataset.cardCorner='upper-right'
        container.setAttribute('data-card-pinned','')
        cardBox.style.left=''
        cardBox.style.top=''
        return
      }
      const area=stage.getBoundingClientRect()
      const {width,height}=cardBox.getBoundingClientRect()
      const left=area.left+cardInset, right=area.right-width-cardInset
      const top=area.top+cardInset, bottom=area.bottom-height-cardInset
      const center=(left+right)/2
      const upperRight={name:'upper-right',x:right,y:top+42}
      const corners=[
        {name:'lower-right',x:right,y:bottom},
        {name:'lower-left',x:left,y:bottom},
        {name:'lower-center',x:center,y:bottom},
        {name:'upper-left',x:left,y:top},
        {name:'upper-center',x:center,y:top},
        upperRight,
      ]
      if (placement==='upper-right') corners.unshift({name:'upper-right',x:right-101,y:top},upperRight)
      const obstacles=[...stage.querySelectorAll(diagramContent)]
        .filter(element=>!element.closest('[data-leaving=true]'))
        .map(element=>({
          rect:element.getBoundingClientRect(),
          weight:element.matches('.kit-zoom') ? 1000 : element.matches('.kit-link-stroke,.consensus-route') ? .01 : 1,
        }))
      type Spot=(typeof corners)[number]
      const fits=({x,y}:Spot)=>x>=left && x<=right && y>=top && y<=bottom
      const gap=8
      const score=({x,y}:Spot)=>obstacles.reduce((total,{rect,weight})=>{
        const w=Math.max(0,Math.min(x+width+gap,rect.right)-Math.max(x-gap,rect.left))
        const h=Math.max(0,Math.min(y+height+gap,rect.bottom)-Math.max(y-gap,rect.top))
        return total+w*h*weight
      },0)
      let corner=(stage.dataset.layout==='wide' || desktop.matches) ? corners.find(spot=>fits(spot)&&score(spot)===0) : undefined
      if (!corner && desktop.matches && right>=left && bottom>=top) {
        const rows=obstacles.flatMap(({rect})=>[rect.top-height-gap,rect.bottom+gap]).sort((a,b)=>b-a)
        const columns=obstacles.flatMap(({rect})=>[rect.left-width-gap,rect.right+gap]).sort((a,b)=>b-a)
        const edges=[
          ...rows.map(y=>({name:'right-edge',x:right,y})),...rows.map(y=>({name:'left-edge',x:left,y})),
          ...columns.map(x=>({name:'lower-edge',x,y:bottom})),...columns.map(x=>({name:'upper-edge',x,y:top})),
        ]
        let best=Infinity
        for (const spot of [...corners,...edges]) {
          if (!fits(spot)) continue
          const overlap=score(spot)
          if (overlap>=best) continue
          corner=spot
          best=overlap
          if (overlap===0) break
        }
      }
      const pinned=!corner && Boolean(placement)
      container.dataset.cardCorner=corner?.name ?? (pinned ? 'upper-right' : 'below')
      container.toggleAttribute('data-card-pinned',pinned)
      cardBox.style.left=corner ? `${corner.x-area.left}px` : ''
      cardBox.style.top=corner ? `${corner.y-area.top}px` : ''
    }

    let frameRequest=0
    const schedule=()=>{
      if (frameRequest) return
      frameRequest=requestAnimationFrame(()=>{
        frameRequest=0
        place()
      })
    }
    place()
    const resize=new ResizeObserver(schedule)
    resize.observe(stage)
    resize.observe(cardBox)
    const changes=new MutationObserver(schedule)
    changes.observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['viewBox','d','data-layout','data-leaving']})
    stage.addEventListener('animationend',schedule)
    desktop.addEventListener('change',schedule)
    return ()=>{
      resize.disconnect()
      changes.disconnect()
      stage.removeEventListener('animationend',schedule)
      desktop.removeEventListener('change',schedule)
      cancelAnimationFrame(frameRequest)
    }
  },[placement])

  const pinned=placement==='upper-right'
  return <div className="kit-card-frame" ref={frame} data-card-corner={pinned ? 'upper-right' : undefined} data-card-pinned={pinned || undefined}>
    {children}
    <div className="kit-card-anchor" ref={anchor}><TabletopCard card={card}/></div>
  </div>
}
