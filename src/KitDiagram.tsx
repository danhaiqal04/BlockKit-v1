import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'

const zoomFactor=1.14
const homeZoom=1/zoomFactor
const zoomBy=(zoom:number,factor:number)=>Math.max(0.75,Math.min(1.46,zoom*factor))

export function RoutePacket({path,delay=0,className,r=5}:{path:string,delay?:number,className:string,r?:number}) {
  const motion=useRef<SVGAnimateMotionElement>(null)
  const opacity=useRef<SVGAnimateElement>(null)
  useEffect(()=>{
    motion.current?.beginElementAt(delay)
    opacity.current?.beginElementAt(delay)
  },[path,delay])
  return <circle r={r} className={className} opacity="0">
    <animate ref={opacity} attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur=".95s" begin="indefinite"/>
    <animateMotion ref={motion} path={path} dur=".95s" begin="indefinite"/>
  </circle>
}

interface Composition {
  width:number
  height:number
  centerX:number
  centerY:number
  content:ReactNode
}

interface Props {
  step:number
  title:string
  description?:string
  interactive:boolean
  overview?:boolean
  pannable?:boolean
  motion?:boolean
  compose:(settings:{compact:boolean,reduced:boolean,id:string})=>Composition
}

export default function KitDiagram({step,title,description,interactive,overview=false,pannable=false,motion=false,compose}:Props) {
  const surface=useRef<HTMLDivElement>(null)
  const svg=useRef<SVGSVGElement>(null)
  const grid=useRef<SVGRectElement>(null)
  const id=useId()
  const [stage,setStage]=useState({width:0,height:0})
  const compact=stage.width>0 && stage.width<540
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion:reduce)').matches)
  const [zoom,setZoom]=useState(homeZoom)
  const [pan,setPan]=useState({step,pannable,x:0,y:0})
  const [dragging,setDragging]=useState(false)
  const drag=useRef<{id:number,step:number,x:number,y:number,panX:number,panY:number,unitsPerPixel:number} | null>(null)
  if (pan.step!==step || pan.pannable!==pannable) {
    setPan({step,pannable,x:0,y:0})
    setDragging(false)
  }

  useLayoutEffect(()=>{
    const view=surface.current
    if (!view) return
    const measure=()=>{
      const {clientWidth:width,clientHeight:height}=view
      if (width && height) setStage(current=>current.width===width && current.height===height ? current : {width,height})
    }
    measure()
    const resize=new ResizeObserver(measure)
    resize.observe(view)
    const pref=matchMedia('(prefers-reduced-motion:reduce)')
    const sync=()=>setReduced(pref.matches)
    pref.addEventListener('change',sync)
    const wheel=(event:WheelEvent)=>{
      if (!event.ctrlKey || !event.deltaY || !view.contains(document.activeElement)) return
      event.preventDefault()
      setZoom(previous=>zoomBy(previous,event.deltaY<0 ? zoomFactor : 1/zoomFactor))
    }
    view.addEventListener('wheel',wheel,{passive:false})
    return ()=>{
      resize.disconnect()
      pref.removeEventListener('change',sync)
      view.removeEventListener('wheel',wheel)
    }
  },[])

  useEffect(()=>{
    if (!svg.current) return
    if (!motion || reduced) svg.current.pauseAnimations()
    else svg.current.unpauseAnimations()
  },[motion,reduced])

  const {width,height,centerX,centerY,content}=compose({compact,reduced,id})
  const adjust=(factor:number)=>setZoom(previous=>zoomBy(previous,factor))
  const aspect=stage.height ? stage.width/stage.height : 1
  const viewWidth=Math.max(width,height*aspect)/zoom
  const viewHeight=viewWidth/aspect
  const viewX=centerX-viewWidth/2+(pannable ? pan.x : 0)
  const viewY=centerY-viewHeight/2+(pannable ? pan.y : 0)

  useLayoutEffect(()=>{
    const element=svg.current, background=grid.current
    if (!element || !background || !stage.width) return
    const target=[viewX,viewY,viewWidth,viewHeight]
    const from=element.getAttribute('viewBox')?.split(' ').map(Number)
    const draw=(box:number[])=>{
      element.setAttribute('viewBox',box.join(' '))
      const [x,y,w,h]=box
      background.setAttribute('x',String(x))
      background.setAttribute('y',String(y))
      background.setAttribute('width',String(w))
      background.setAttribute('height',String(h))
    }
    if (!from || reduced || dragging || Math.abs(from[2]/from[3]-aspect)>.01) {
      draw(target)
      return
    }
    if (target.every((value,index)=>value===from[index])) return
    const started=performance.now()
    const move=(now:number)=>{
      const progress=Math.min(1,(now-started)/540)
      const eased=1-Math.pow(1-progress,3)
      draw(progress===1 ? target : target.map((value,index)=>from[index]+(value-from[index])*eased))
      if (progress<1) frame=window.requestAnimationFrame(move)
    }
    let frame=window.requestAnimationFrame(move)
    return ()=>window.cancelAnimationFrame(frame)
  },[viewX,viewY,viewWidth,viewHeight,aspect,reduced,dragging,stage.width])

  function resetView() {
    setZoom(homeZoom)
    setPan({step,pannable,x:0,y:0})
  }

  function startPan(event:PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button!==0 || (event.target as Element).closest('[role=button]')) return
    const scale=event.currentTarget.getScreenCTM()?.a
    if (!scale) return
    drag.current={id:event.pointerId,step,x:event.clientX,y:event.clientY,panX:pan.x,panY:pan.y,unitsPerPixel:1/scale}
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePan(event:PointerEvent<SVGSVGElement>) {
    const origin=drag.current
    if (!pannable || !origin || origin.id!==event.pointerId || origin.step!==step) return
    const dx=event.clientX-origin.x, dy=event.clientY-origin.y
    if (!dragging && Math.hypot(dx,dy)<3) return
    setDragging(true)
    setPan({step,pannable,x:origin.panX-dx*origin.unitsPerPixel,y:origin.panY-dy*origin.unitsPerPixel})
  }

  function endPan(event:PointerEvent<SVGSVGElement>) {
    if (drag.current?.id!==event.pointerId) return
    drag.current=null
    setDragging(false)
  }

  const diagramDescription=[description,'Focus the diagram and use Ctrl plus the mouse wheel to zoom.',
    pannable?'Drag to explore the board or use the arrow keys to pan.':undefined].filter(Boolean).join(' ')

  return <div ref={surface} className={'kit-surface'+(overview?' kit-overview':'')} data-layout={compact?'compact':'wide'}>
    <div className="kit-zoom" role="group" aria-label="Diagram controls">
      <button title="Zoom out · Ctrl + scroll down" aria-label="Zoom out" onClick={()=>adjust(1/zoomFactor)} disabled={zoom<=0.75}><Minus size={15}/></button>
      <button title="Zoom in · Ctrl + scroll up" aria-label="Zoom in" onClick={()=>adjust(zoomFactor)} disabled={zoom>=1.46}><Plus size={15}/></button>
      <button title="Reset view" aria-label="Reset view" onClick={resetView}><RotateCcw size={14}/></button>
    </div>
    <svg ref={svg} className="kit-diagram" data-step={step} data-angled="true" role={interactive?'group':'img'} aria-label={title}
      data-pannable={pannable} data-panned={pan.x!==0 || pan.y!==0} data-dragging={dragging}
      onClick={event=>{
        if (!(event.target as Element).closest('[role=button]')) event.currentTarget.focus({preventScroll:true})
      }}
      onPointerDown={pannable?startPan:undefined} onPointerMove={pannable?movePan:undefined}
      onPointerUp={endPan} onPointerCancel={endPan} onLostPointerCapture={endPan}
      aria-describedby={diagramDescription ? id+'description' : undefined} onKeyDown={event=>{
        if (event.target!==event.currentTarget) return
        if (['+','=','-','r','R'].includes(event.key)) {
          event.preventDefault()
          if (event.key.toLowerCase()==='r') resetView()
          else adjust(event.key==='-'?1/zoomFactor:zoomFactor)
        } else if (pannable && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) {
          event.preventDefault()
          const dx=event.key==='ArrowLeft' ? -viewWidth/10 : event.key==='ArrowRight' ? viewWidth/10 : 0
          const dy=event.key==='ArrowUp' ? -viewHeight/10 : event.key==='ArrowDown' ? viewHeight/10 : 0
          setPan(current=>({...current,x:current.x+dx,y:current.y+dy}))
        }
      }} tabIndex={0}>
      {diagramDescription && <desc id={id+'description'}>{diagramDescription}</desc>}
      <defs>
        <pattern id={id+'grid'} width="32" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 8 16 0 32 8 16 16Z" fill="none" stroke="#9baa8e" strokeOpacity=".31" strokeWidth=".7"/>
        </pattern>
        <radialGradient id={id+'fade'}><stop offset=".23" stopColor="white"/><stop offset="1" stopColor="black"/></radialGradient>
        <mask id={id+'mask'} maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill={`url(#${id}fade)`}/></mask>
        <marker id={id+'arrow'} markerWidth="8" markerHeight="7" refX="8" refY="3.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
          <path d="M0 .25 8 3.5 0 6.75Z" fill="#344237" style={{fill:'context-stroke'}}/>
        </marker>
      </defs>
      <rect ref={grid} fill={`url(#${id}grid)`} mask={`url(#${id}mask)`}/>
      {content}
    </svg>
  </div>
}
