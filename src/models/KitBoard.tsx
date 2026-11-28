import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CurvePath, LineCurve3, Mesh, QuadraticBezierCurve3, Vector3 } from 'three'
import { onBoard, type BoardPoint } from '../kit'
import { progressAt, type Playback } from '../useLessonPlayer'
import { ModelPlatform, plinthHeight } from './TableSurface'

function path(points:readonly BoardPoint[]) {
  const vertices = points.map(p => {const [x,z]=onBoard(p); return new Vector3(x,0,z)})
  const curve = new CurvePath<Vector3>()
  let start=vertices[0]
  for (let i=1;i<vertices.length-1;i++) {
    const corner=vertices[i], next=vertices[i+1]
    const radius=Math.min(0.21,start.distanceTo(corner)*0.35,next.distanceTo(corner)*0.35)
    const before=corner.clone().addScaledVector(start.clone().sub(corner).normalize(),radius)
    const after=corner.clone().addScaledVector(next.clone().sub(corner).normalize(),radius)
    curve.add(new LineCurve3(start,before))
    curve.add(new QuadraticBezierCurve3(before,corner,after))
    start=after
  }
  curve.add(new LineCurve3(start,vertices[vertices.length-1]))
  return curve
}

const tracks = [
  {id:'observation',curve:path([[3.24,-4.85],[4.9,-4.85]]),tint:'#aa742f',step:1},
  {id:'batch',curve:path([[-5.7,-4.03],[-5.7,-3.15],[-2.65,-3.15],[-2.65,-0.85]]),tint:'#49754e',step:2},
  {id:'certificate',curve:path([[-2,-3.96],[-2,-0.84]]),tint:'#ab773c',step:2},
  {id:'digest',curve:path([[6,-3.97],[6,-2.38],[-1.40,-2.38],[-1.40,-0.80]]),tint:'#816794',step:2},
  {id:'signature',curve:path([[-4.73,0],[-3.27,0]]),tint:'#477985',step:2},
  {id:'submission',curve:path([[-0.77,0],[0.76,0]]),tint:'#48748e',step:3},
  {id:'check',curve:path([[3.23,0],[4.74,0]]),tint:'#47724b',step:4},
  {id:'proposal',curve:path([[6,0.94],[6,2.15],[2,2.15],[2,4.0]]),tint:'#47724b',step:4},
  {id:'rules',curve:path([[4.8,4.85],[3.12,4.85]]),tint:'#997137',step:4},
  {id:'agreement',curve:path([[0.85,4.85],[-0.53,4.85]]),tint:'#796294',step:5},
  {id:'append',curve:path([[-3.46,4.85],[-4.6,4.85]]),tint:'#796294',step:6},
  {id:'trace',curve:path([[-7.42,4.70],[-7.95,4.70],[-7.95,-4.72],[-7.28,-4.72]]),tint:'#49754e',step:7},
]
type Track = typeof tracks[number]

function TrackLine({track,clock,reduced}: {track:Track,clock:Playback,reduced:boolean}) {
  const packet = useRef<Mesh>(null)
  const active=track.step === clock.step
  const {curve,tint}=track
  const head=curve.getPoint(0.90), dir=curve.getTangent(0.90)
  useFrame(({invalidate}) => {
    if (!packet.current) return
    const time=progressAt(clock,performance.now())
    const p=curve.getPoint(reduced ? 0.57 : time)
    packet.current.position.set(p.x,0.12,p.z)
    if (!reduced && clock.mode !== 'paused') invalidate()
  })
  return <group position-y={0.036}>
    <mesh><tubeGeometry args={[curve,36,active ? 0.055 : 0.025,6,false]}/>
      <meshBasicMaterial color={active ? tint : '#b9af98'}/></mesh>
    <group position={[head.x,0.028,head.z]} rotation-y={Math.atan2(dir.x,dir.z)}>
      <mesh rotation-x={Math.PI/2}><coneGeometry args={[active ? 0.135 : 0.09,0.25,4]}/>
        <meshBasicMaterial color={active ? tint : '#ac9f86'}/></mesh>
    </group>
    {active && <mesh ref={packet}><boxGeometry args={[0.19,0.15,0.19]}/><meshBasicMaterial color={tint}/></mesh>}
  </group>
}

const ticks:number[] = []
for (let x=-8;x<=8;x+=0.5) ticks.push(x,0,-6.2,x,0,6.2)
for (let z=-6;z<=6;z+=0.5) ticks.push(-8.1,0,z,8.1,0,z)
const grid = new Float32Array(ticks)

export default function KitBoard({clock,reduced}:{clock:Playback,reduced:boolean}) {
  const invalidate=useThree(state => state.invalidate)
  useEffect(() => {invalidate()},[clock,reduced,invalidate])
  return <>
    <group rotation-y={Math.PI/4}>
      <group position-y={-plinthHeight-0.006}><ModelPlatform tone="neutral" size={[16.8,13.1]} highlight={false}/></group>
      <lineSegments position-y={0.003}><bufferGeometry><bufferAttribute attach="attributes-position" args={[grid,3]}/></bufferGeometry>
        <lineBasicMaterial color="#ded4bc" transparent opacity={0.41}/></lineSegments>
    </group>
    {tracks.map(track => <TrackLine key={track.id} track={track} clock={clock} reduced={reduced}/>)}
  </>
}
