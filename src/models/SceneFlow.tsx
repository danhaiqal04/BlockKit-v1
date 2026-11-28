import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CurvePath, LineCurve3, Mesh, QuadraticBezierCurve3, Vector3 } from 'three'
import { models, type Examples, type LessonStep } from '../lesson'
import { progressAt, type Playback } from '../useLessonPlayer'

function roundedRoute(start:Vector3, bends:Vector3[], end:Vector3) {
  const line = new CurvePath<Vector3>()
  let from = start
  for (const [i,bend] of bends.entries()) {
    const next = bends[i+1] ?? end
    const before = bend.clone().addScaledVector(from.clone().sub(bend).normalize(),0.21)
    const after = bend.clone().addScaledVector(next.clone().sub(bend).normalize(),0.21)
    line.add(new LineCurve3(from,before))
    line.add(new QuadraticBezierCurve3(before,bend,after))
    from = after
  }
  line.add(new LineCurve3(from,end))
  return line
}
const point = (x:number,z:number) => new Vector3(x,0,z)
const [bx,bz] = models.M01.position
const [cx,cz] = models.M03.position
const [rx,rz] = models.M04.position
const routes = {
  batch:roundedRoute(point(bx+1.19,bz-0.37),[point(0.58,bz-0.37),point(0.58,rz+0.48)],point(rx-1.29,rz+0.48)),
  credential:roundedRoute(point(cx+0.98,cz-0.34),[point(rx-0.39,cz-0.34)],point(rx-0.39,rz-0.88)),
}
const arrow = new Float32Array([-0.14,0,-0.14, 0,0,0.16, 0.14,0,-0.14])
const pathColors = {
  batch:{ink:'#35513d',fill:'#a3ce88',muted:'#72836b'},
  credential:{ink:'#734e2c',fill:'#f0b873',muted:'#9a8266'},
}

function InterruptedPath() {
  const line = routes.batch
  const count = Math.ceil(line.getLength()/0.27)
  const mark = line.getPoint(0.53)
  return <group>
    {Array.from({length:count},(_,i) => {
      const fraction = (i+0.5)/count
      if (Math.abs(fraction-0.53)<0.073) return null
      const at = line.getPoint(fraction)
      const tangent = line.getTangent(fraction)
      return <mesh key={i} position={at} rotation={[0,Math.atan2(tangent.x,tangent.z),0]}>
        <boxGeometry args={[0.060,0.035,0.18]}/><meshBasicMaterial color="#986238"/>
      </mesh>
    })}
    <group position={mark}>
      {[0,Math.PI/2].map(angle => <mesh key={angle} rotation={[0,angle,0]}>
        <boxGeometry args={[0.068,0.05,0.34]}/><meshBasicMaterial color="#805033"/>
      </mesh>)}
    </group>
  </group>
}

function ReferencePath({kind,active,gap,clock,reduced}: {
  kind:keyof typeof routes, active:boolean, gap:boolean, clock:Playback, reduced:boolean
}) {
  const packet = useRef<Mesh>(null)
  const line = routes[kind]
  const palette = pathColors[kind]
  const start = line.getPoint(0)
  useFrame(({invalidate}) => {
    if (!packet.current) return
    const t = reduced ? 0.67 : progressAt(clock,performance.now())
    const at = line.getPoint(t)
    packet.current.position.set(at.x,0.11,at.z)
    if (clock.mode !== 'paused' && !reduced) invalidate()
  })
  return <group>
    <mesh position={start} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[0.045,0.103,24]}/><meshBasicMaterial color={palette.ink}/>
    </mesh>
    {gap ? <InterruptedPath/> : <>
      <mesh><tubeGeometry args={[line,48,active ? 0.048 : 0.031,8,false]}/>
        <meshBasicMaterial color={active ? palette.ink : palette.muted}/></mesh>
      {active && <mesh position={[0,0.045,0]}><tubeGeometry args={[line,48,0.018,6,false]}/>
        <meshBasicMaterial color={palette.fill}/></mesh>}
      {[kind === 'credential' ? 0.28 : 0.53,0.99].map(t => {
        const at = line.getPoint(t), tangent = line.getTangent(t)
        return <mesh key={t} position={[at.x,0.065,at.z]} rotation={[0,Math.atan2(tangent.x,tangent.z),0]}>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[arrow,3]}/></bufferGeometry>
          <meshBasicMaterial color={active ? palette.ink : palette.muted}/>
        </mesh>
      })}
      {active && <mesh ref={packet}>
        <boxGeometry args={[0.20,0.16,0.20]}/><meshBasicMaterial color={palette.ink}/>
        <mesh position={[0,0.012,0]}><boxGeometry args={[0.16,0.16,0.16]}/><meshBasicMaterial color={palette.fill}/></mesh>
      </mesh>}
    </>}
  </group>
}

export default function SceneFlow({step,examples,clock}: {step:LessonStep,examples:Examples,clock:Playback}) {
  const invalidate = useThree(state => state.invalidate)
  const [reduced,setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {invalidate()},[clock,step,examples.history,reduced,invalidate])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    media.addEventListener('change',sync)
    return () => media.removeEventListener('change',sync)
  },[])
  return <group position={[0,0.075,0]}>
    <ReferencePath kind="batch" active={step.flow !== 'credential'} gap={step.flow === 'handover' && examples.history === 'gap'} clock={clock} reduced={reduced}/>
    <ReferencePath kind="credential" active={step.flow === 'credential' || step.flow === 'references'} gap={false} clock={clock} reduced={reduced}/>
  </group>
}
