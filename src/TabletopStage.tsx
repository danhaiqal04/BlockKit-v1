import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Box, FileBadge, Minus, MousePointer2, Plus, RotateCcw } from 'lucide-react'
import * as THREE from 'three'
import { ModelPlatform, modelYaw, plinthHeight, TableSurface, type PlatformTone } from './models/TableSurface'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export interface StagePiece<Id extends string> {
  id:Id
  label:string
  shortLabel?:string
  actionLabel?:string
  name:string
  detail:string
  cardHeight?:number
  tone:PlatformTone
  position: readonly [number,number]
  footprint: readonly [number,number]
}

interface Framing { width:number, height:number, targetY:number, elevation:number, pan:number }
const defaultFrame:Framing = {width:9.9,height:6.55,targetY:1.04,elevation:8,pan:3}

function ProjectLabels({container,pieces}: {
  container:RefObject<HTMLDivElement | null>, pieces:readonly StagePiece<string>[]
}) {
  const anchors = useMemo(() => pieces.map(({id,position:[x,z],footprint:[w,d],cardHeight}) => {
    const center = new THREE.Vector3(x,cardHeight ?? 0,z)
    const corners = [-1,1].flatMap(a => [-1,1].map(b =>
      new THREE.Vector3(a*w/2,0,b*d/2).applyAxisAngle(new THREE.Vector3(0,1,0),modelYaw).add(center)))
    return {id,center,corners,cardHeight}
  }),[pieces])
  const previous = useRef({view:new THREE.Matrix4(),width:0,height:0,anchors})
  const scratch = useMemo(() => ({view:new THREE.Matrix4(), point:new THREE.Vector3()}),[])
  useFrame(({camera,size}) => {
    if (!container.current) return
    const {view,point} = scratch
    // Demand rendering calls these subscribers before the renderer updates the camera matrices.
    camera.updateMatrixWorld()
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const last = previous.current
    if (last.anchors === anchors && last.width === size.width && last.height === size.height && last.view.equals(view)) return
    last.anchors=anchors; last.width=size.width; last.height=size.height; last.view.copy(view)
    for (const {id,center,corners,cardHeight} of anchors) {
      const label = container.current.querySelector<HTMLElement>('#inspect-'+id)
      if (!label) continue
      point.copy(center).project(camera)
      const x = (point.x+1)*size.width/2
      const bottom = cardHeight ? (1-point.y)*size.height/2 :
        Math.max(...corners.map(p => (1-point.copy(p).project(camera).y)*size.height/2))
      label.style.left = x.toFixed(2)+'px'
      label.style.top = (bottom+3).toFixed(2)+'px'
    }
  })
  return null
}

type ViewCommands = {reset: () => void, zoom: (ratio: number) => void}

function CameraRig({connect,frame,label,fixedView}: {
  connect:(controls:ViewCommands | null)=>void, frame:Framing, label:string, fixedView:boolean
}) {
  const {camera, gl, size, invalidate} = useThree()
  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return
    const element = gl.domElement
    const controls = new OrbitControls(camera, element)
    const fit = Math.min(size.width / frame.width, size.height / frame.height)
    controls.minZoom = fit * 0.6
    controls.maxZoom = fit * (fixedView ? 1.5 : 2.2)
    controls.enableRotate = !fixedView
    controls.enablePan = !fixedView
    controls.minPolarAngle = 0.18
    controls.maxPolarAngle = Math.PI / 2.55
    controls.maxTargetRadius = frame.pan
    controls.enableDamping = false
    controls.target.set(0,frame.targetY,0)
    camera.position.set(8,frame.elevation+frame.targetY,8)
    camera.zoom = fit
    camera.updateProjectionMatrix()
    controls.update()
    controls.saveState()
    const reset = () => {controls.reset(); invalidate()}
    const zoom = (ratio: number) => {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * ratio, controls.minZoom, controls.maxZoom)
      camera.updateProjectionMatrix()
      invalidate()
    }
    const keys = (event: KeyboardEvent) => {
      if (['+', '=', '-', 'r', 'R'].includes(event.key)) {
        event.preventDefault()
        if (event.key.toLowerCase() === 'r') reset()
        else zoom(event.key === '-' ? 1 / 1.2 : 1.2)
      }
    }
    element.tabIndex = 0
    element.setAttribute('aria-label',label)
    element.setAttribute('aria-describedby','scene-readout camera-help')
    if (!fixedView) controls.listenToKeyEvents(element)
    const redraw = () => invalidate()
    controls.addEventListener('change', redraw)
    element.addEventListener('keydown', keys)
    connect({reset, zoom})
    invalidate()
    return () => {
      element.removeEventListener('keydown', keys)
      controls.removeEventListener('change', redraw)
      controls.dispose()
      connect(null)
    }
  }, [camera, gl, size.width, size.height, invalidate, connect, frame, label, fixedView])
  return null
}

function Unavailable({text}: {text:string}) {
  return <div className="unavailable" role="status"><Box size={22}/><strong>3D view unavailable</strong><span>{text}</span></div>
}
class SceneBoundary extends Component<{children: ReactNode, fallback:ReactNode}, {failed: boolean}> {
  state = {failed: false}
  static getDerivedStateFromError() {return {failed: true}}
  render() {return this.state.failed ? this.props.fallback : this.props.children}
}

function PieceEntrance({children}: {children:ReactNode}) {
  const group=useRef<THREE.Group>(null)
  const start=useRef<number>(0)
  const invalidate=useThree(state=>state.invalidate)
  useLayoutEffect(()=>{
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    start.current=performance.now()
    invalidate()
  },[invalidate])
  useFrame(()=>{
    const piece=group.current
    if (!piece || !start.current) return
    const progress=Math.min((performance.now()-start.current)/240,1)
    const remaining=(1-progress)**3
    piece.scale.setScalar(1-remaining*0.08)
    piece.position.y=remaining*0.16
    if (progress<1) invalidate()
    else start.current=0
  })
  return <group ref={group}>{children}</group>
}

interface StageProps<Id extends string> {
  pieces:readonly StagePiece<Id>[]
  focused:readonly Id[]
  selected:Id | null
  inspect?:(id:Id)=>void
  renderPiece:(id:Id)=>ReactNode
  label:string
  fallbackText:string
  children?:ReactNode
  frame?:Framing
  floorY?:number
  compactLabels?:boolean
  fixedView?:boolean
  revealPieces?:boolean
  showPlatforms?:boolean
}

export default function TabletopStage<Id extends string>({
  pieces,focused,selected,inspect,renderPiece,label,fallbackText,children,frame=defaultFrame,floorY=0,compactLabels=false,fixedView=false,revealPieces=false,showPlatforms=true,
}:StageProps<Id>) {
  const fallback = <Unavailable text={fallbackText}/>
  const [controls, connect] = useState<ViewCommands | null>(null)
  const [lost, setLost] = useState(false)
  const [hovered,setHovered] = useState<Id | null>(null)
  const gesture = useRef({x:0,y:0,blocked:true,pointers:new Set<number>()})
  const stage = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = stage.current
    const onLost = () => setLost(true)
    el?.addEventListener('webglcontextlost', onLost, true)
    return () => el?.removeEventListener('webglcontextlost', onLost, true)
  }, [])
  return <><div ref={stage} className={'viewport' + (fixedView ? ' fixed-view' : '') + (hovered ? ' over-model' : '')}
    onPointerDownCapture={e => {
      const g = gesture.current
      g.pointers.add(e.pointerId)
      g.x=e.clientX; g.y=e.clientY
      g.blocked=g.pointers.size > 1 || !e.isPrimary || e.button !== 0 || e.shiftKey || e.ctrlKey || e.metaKey
    }}
    onPointerMoveCapture={e => {
      const g = gesture.current
      if (g.pointers.has(e.pointerId) && Math.hypot(e.clientX-g.x,e.clientY-g.y)>4) g.blocked=true
    }}
    onPointerUpCapture={e => gesture.current.pointers.delete(e.pointerId)}
    onPointerCancelCapture={e => {gesture.current.pointers.delete(e.pointerId); gesture.current.blocked=true}}
    onPointerLeave={() => setHovered(null)}>
    <SceneBoundary fallback={fallback}>{lost ? fallback : <Canvas orthographic camera={{position: [8,8,8], near: 0.1, far: 100}}
      shadows="percentage" dpr={[1.5, 2]} flat frameloop="demand" fallback={fallback}>
      <color attach="background" args={['#f5efe3']}/>
      <ambientLight intensity={1.62}/>
      <directionalLight position={[-3,16,4]} intensity={1.9} castShadow shadow-radius={3} shadow-mapSize={[1024,1024]}
        shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={7} shadow-camera-bottom={-7}
        shadow-normalBias={0.016}/>
      <group position-y={floorY}><TableSurface closeup={fixedView}/></group>
      {children}
      {pieces.filter(piece=>!piece.cardHeight).map(({id,position,footprint,tone}) => {
        const highlighted = id === selected || id === hovered || (!selected && focused.includes(id))
        const body=<>{showPlatforms && <ModelPlatform tone={tone} size={footprint} highlight={highlighted}/>}
          <group position-y={showPlatforms ? plinthHeight+0.008 : 0}>{renderPiece(id)}</group></>
        return <group key={id} position={[position[0],0,position[1]]} rotation={[0,modelYaw,0]}
          onPointerOver={inspect ? e => {e.stopPropagation();setHovered(id)} : undefined}
          onPointerOut={inspect ? () => setHovered(null) : undefined}
          onClick={inspect ? e => {
            e.stopPropagation()
            if (!gesture.current.blocked && e.delta <= 4 && e.button === 0) inspect(id)
          } : undefined}>
          {revealPieces ? <PieceEntrance>{body}</PieceEntrance> : body}
        </group>
      })}
      <ProjectLabels container={labels} pieces={pieces}/>
      <CameraRig connect={connect} frame={frame} label={label} fixedView={fixedView}/>
    </Canvas>}</SceneBoundary>
    <div className={controls ? 'scene-labels' : 'fallback-labels'} role="group" aria-label={inspect ? 'Inspect diagram components' : 'Pieces in this step'} ref={labels}>
      {pieces.map(piece => inspect ? <button key={piece.id} id={'inspect-'+piece.id}
        className={'model-label '+piece.tone} aria-label={piece.actionLabel ?? 'Inspect '+piece.name}
        aria-pressed={selected === piece.id} data-focus={selected ? selected === piece.id : focused.includes(piece.id)}
        data-hover={piece.id === hovered} onClick={() => inspect(piece.id)}>
        {compactLabels && <span className="piece-number" aria-hidden="true">{piece.id.slice(1)}</span>}
        {piece.shortLabel && <span className="piece-short" aria-hidden="true">{piece.shortLabel}</span>}
        <span className="piece-title">{piece.label}</span>{piece.detail && <small>{piece.detail}</small>}
      </button> : <div key={piece.id} id={'inspect-'+piece.id}
        className={'model-label model-caption '+piece.tone+(piece.cardHeight ? ' floating-record' : '')+
          (piece.detail ? ' with-detail' : '')+(piece.shortLabel ? ' has-short' : '')}
        data-piece={piece.id} data-focus={focused.includes(piece.id)}>
        <span className="piece-title">{piece.cardHeight && <FileBadge size={15} aria-hidden="true"/>}
          {piece.cardHeight ? 'Demo '+piece.label.toLowerCase() : piece.label}</span>
        {piece.shortLabel && <span className="piece-short" aria-hidden="true">{piece.shortLabel}</span>}
        {piece.detail && <small>{piece.detail}</small>}
      </div>)}
    </div>
    {!fixedView && <span className="object-count"><i aria-hidden="true"/>{pieces.length} {compactLabels ? 'model groups' : 'models'}<small>· Select to inspect</small></span>}
    <div className="view-tools" role="group" aria-label="Camera controls">
      <button disabled={!controls} title="Zoom out" aria-label="Zoom out" onClick={() => controls?.zoom(1/1.2)}><Minus size={17}/></button>
      <button disabled={!controls} title="Zoom in" aria-label="Zoom in" onClick={() => controls?.zoom(1.2)}><Plus size={17}/></button>
      <button disabled={!controls} title="Reset view" aria-label="Reset view" onClick={() => controls?.reset()}><RotateCcw size={15}/></button>
    </div>
    </div>
    {fixedView ?
      <div className="camera-guide"><MousePointer2 size={13}/><span>Fixed angle</span><b>·</b><span className="mouse-hint">Scroll to zoom</span><span className="touch-hint">Pinch to zoom</span></div> :
      <div className="camera-guide"><MousePointer2 size={13}/><span>Drag to orbit</span><b>·</b><span className="mouse-hint">Scroll to zoom · Shift-drag to pan</span><span className="touch-hint">Two fingers to pan or pinch to zoom</span></div>}
    <span id="camera-help" className="sr">{fixedView ? 'Fixed viewing angle. Plus and minus zoom. R resets the view.' :
      'Arrow keys pan. Control and arrow keys rotate. Plus and minus zoom. R resets the view. On touchscreens drag to orbit or use two fingers to pan and zoom.'}</span>
  </>
}
