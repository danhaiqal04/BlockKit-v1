import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mesh, Path, Shape, Vector2 } from 'three'
import { onBoard, type BoardPoint, type KitId } from '../kit'
import type { StagePiece } from '../TabletopStage'
import { progressAt, type Playback } from '../useLessonPlayer'
import { modelYaw, surfaceInk } from './TableSurface'

function edge(piece:StagePiece<KitId>, direction:Vector2) {
  const local=direction.clone().rotateAround(new Vector2(),modelYaw)
  const [width,depth]=piece.footprint
  const distance=Math.min(width/2/Math.abs(local.x),depth/2/Math.abs(local.y))
  return new Vector2(...piece.position).addScaledVector(direction,distance+0.12)
}

export type KitRoute=readonly [from:KitId,to:KitId,via?:readonly BoardPoint[]]

function Arrow({from,to,via,clock,reduced}: {
  from:StagePiece<KitId>,to:StagePiece<KitId>,via?:readonly BoardPoint[],clock:Playback,reduced:boolean
}) {
  const {path,shapes}=useMemo(()=>{
    const points=[new Vector2(...from.position),...(via ?? []).map(point=>new Vector2(...onBoard(point))),new Vector2(...to.position)]
    const last=points.length-1
    points[0]=edge(from,points[1].clone().sub(points[0]).normalize())
    points[last]=edge(to,points[last-1].clone().sub(points[last]).normalize())
    const shapes=points.slice(1).map((end,index)=>{
      const start=points[index]
      const direction=end.clone().sub(start).normalize()
      const side=new Vector2(-direction.y,direction.x)
      const tip=index===last-1
      const neck=end.clone().addScaledVector(direction,tip ? -0.24 : 0.02)
      const front=start.clone().addScaledVector(direction,index===0 ? 0 : -0.02)
      const polygon=[
        front.clone().addScaledVector(side,0.021),neck.clone().addScaledVector(side,0.021),
        ...(tip ? [neck.clone().addScaledVector(side,0.095),end,neck.clone().addScaledVector(side,-0.095)] : []),
        neck.clone().addScaledVector(side,-0.021),front.clone().addScaledVector(side,-0.021),
      ]
      return new Shape(polygon.map(point=>new Vector2(point.x,-point.y)))
    })
    return {path:new Path(points),shapes}
  },[from,to,via])
  const packet=useRef<Mesh>(null)
  const moving=!reduced && clock.mode!=='paused'
  useFrame(({invalidate})=>{
    if (!packet.current) return
    const distance=0.12+0.75*((progressAt(clock,performance.now())*3)%1)
    const point=path.getPointAt(distance)
    packet.current.position.set(point.x,0.078,point.y)
    if (moving) invalidate()
  })
  return <>
    <mesh position-y={0.014} rotation-x={-Math.PI/2}>
      <shapeGeometry args={[shapes]}/><meshBasicMaterial color={surfaceInk}/>
    </mesh>
    {moving && <mesh ref={packet}>
      <boxGeometry args={[0.14,0.08,0.14]}/><meshBasicMaterial color="#b08241"/>
    </mesh>}
  </>
}

export default function KitConnections({pieces,routes,clock,reduced}: {
  pieces:readonly StagePiece<KitId>[],routes:readonly KitRoute[],clock:Playback,reduced:boolean
}) {
  return <>{routes.map(([from,to,via])=>{
    const source=pieces.find(piece=>piece.id===from)
    const target=pieces.find(piece=>piece.id===to)
    return source && target && <Arrow key={from+to} from={source} to={target} via={via} clock={clock} reduced={reduced}/>
  })}</>
}
