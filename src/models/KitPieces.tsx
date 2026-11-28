import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, EdgesGeometry, LineBasicMaterial, Mesh } from 'three'
import { progressAt, type Playback } from '../useLessonPlayer'
import type { KitId } from '../kit'
import { kitSnapshot } from '../kit'
import BatchCard from './BatchCard'
import CertificateBody from './CertificateBody'
import TransactionDocument from './TransactionDocument'
import PrintedFace from './PrintedFace'

type V3 = [number,number,number]
const box = new BoxGeometry(1,1,1)
const edges = new EdgesGeometry(box)
const ink = new LineBasicMaterial({color:'#41453b'})
const cream = '#fbf2dc'
const violet = '#c3acd7'
const blue = '#aed0e5'
const mint = '#b3d1ab'

function Solid({at, dims, color, glass=false}: {at:V3, dims:V3, color:string, glass?:boolean}) {
  return <group position={at} scale={dims}>
    <mesh geometry={box} castShadow={!glass}>
      <meshStandardMaterial color={color} roughness={0.9} transparent={glass} opacity={glass ? 0.28 : 1} depthWrite={!glass}/>
    </mesh>
    <lineSegments geometry={edges} material={ink}/>
  </group>
}

function Mark({at,size,text,background,colour='#324135'}:{
  at:V3, size:[number,number], text:string, background?:string, colour?:string
}) {
  const draw = useCallback((ctx:CanvasRenderingContext2D) => {
    const {width:w,height:h} = ctx.canvas
    if (background) {ctx.fillStyle=background; ctx.fillRect(0,0,w,h)}
    ctx.fillStyle=colour; ctx.textBaseline='middle'; ctx.textAlign='center'
    ctx.font='bold '+Math.round(h*0.83)+'px Arial, sans-serif'
    ctx.fillText(text,w/2,h/2,w*0.94)
  },[text,background,colour])
  return <PrintedFace draw={draw} size={size} position={at}/>
}

function Ring({at,radius,metal='#695e4e'}:{at:V3,radius:number,metal?:string}) {
  return <mesh position={at}><torusGeometry args={[radius,0.048,8,30]}/><meshStandardMaterial color={metal}/></mesh>
}

function Wallet() {
  return <group>
    <Solid at={[0,0.10,0]} dims={[1.94,0.20,1.12]} color="#91ab92"/>
    <Solid at={[0,0.64,0]} dims={[1.87,0.92,1.04]} color="#b6e3d7" glass/>
    <Solid at={[-0.43,0.44,0]} dims={[0.73,0.47,0.70]} color="#769588"/>
    <group position={[0.71,0.51,0.58]} rotation={[-0.23,0,-0.12]}>
      <Solid at={[0,0,0]} dims={[0.71,0.80,0.06]} color={cream}/>
      <Mark at={[0,0.18,0.034]} size={[0.64,0.18]} text="PUBLIC"/>
    </group>
    <Solid at={[0,1.15,0]} dims={[1.99,0.15,1.15]} color={mint}/>
    <Ring at={[0,0.86,0.64]} radius={0.20}/>
    <Solid at={[0,0.60,0.64]} dims={[0.52,0.40,0.16]} color="#e8bd73"/>
    <Mark at={[0,0.60,0.725]} size={[0.26,0.24]} text="•"/>
  </group>
}

function Tray({queued}:{queued:boolean}) {
  return <group>
    <Solid at={[0,0.10,0]} dims={[1.95,0.19,1.13]} color="#a6bfcf"/>
    <Solid at={[0,0.43,-0.51]} dims={[1.95,0.55,0.11]} color={blue}/>
    {[-1,1].map(s => <Solid key={s} at={[s*0.92,0.40,0]} dims={[0.11,0.49,1.11]} color="#add1df" glass/>)}
    {queued && <group position={[0,0.56,0.05]} rotation={[-0.62,0,0.04]}>
      <Solid at={[0,0,0]} dims={[1.37,0.75,0.085]} color="#c0dced"/>
      <Mark at={[0,0.12,0.045]} size={[1.26,0.20]} text="TX-DEMO-001"/>
    </group>}
    <Solid at={[0,0.29,0.52]} dims={[1.94,0.27,0.10]} color={blue}/>
    <Mark at={[0,0.29,0.575]} size={[1.22,0.20]} text="PENDING"/>
  </group>
}

function Contract() {
  return <group>
    <Solid at={[0,0.13,0]} dims={[1.99,0.24,1.16]} color="#9da990"/>
    <Solid at={[0,0.70,-0.02]} dims={[1.81,1.04,1.00]} color={mint}/>
    <Solid at={[0,1.25,-0.02]} dims={[1.92,0.11,1.06]} color="#c8d9ae"/>
    <Solid at={[-0.17,0.61,0.50]} dims={[1.09,0.18,0.10]} color="#425647"/>
    <Mark at={[-0.15,0.97,0.485]} size={[1.17,0.24]} text="SC · 02" background="#e7f0d9"/>
    <mesh position={[0.66,0.96,0.5]}><sphereGeometry args={[0.11,12,8]}/><meshStandardMaterial color="#78aa76"/></mesh>
    <mesh position={[-0.3,1.39,0]}><cylinderGeometry args={[0.21,0.21,0.16,18]}/><meshStandardMaterial color="#5a7461"/></mesh>
  </group>
}

function Rules() {
  return <group>
    <Solid at={[0,0.71,-0.06]} dims={[1.82,1.39,0.91]} color="#c4a57d"/>
    {['REQUEST','BLOCK','COMMIT'].map((word,i) => {
      const y = 1.15-i*0.42, z = i === 0 ? 0.50 : 0.42
      return <group key={word}>
        <Solid at={[0,y,z]} dims={[1.66,0.37,0.35]} color={i===0 ? '#f0d3a6' : '#e7c59b'}/>
        <Mark at={[-0.13,y,z+0.179]} size={[1.09,0.19]} text={word}/>
        <Solid at={[0.61,y,z+0.2]} dims={[0.18,0.10,0.10]} color="#695c48"/>
      </group>
    })}
  </group>
}

const peerPositions = [[-0.67,-0.39],[0.67,-0.39],[-0.67,0.48],[0.67,0.48]] as const
const peerLinks = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]] as const
function PeerLink({a,b,clock,reduced}: {a:number,b:number,clock:Playback,reduced:boolean}) {
  const dot=useRef<Mesh>(null)
  const reply=useRef<Mesh>(null)
  const [ax,az]=peerPositions[a], [bx,bz]=peerPositions[b]
  const voting=clock.step === 5
  useFrame(() => {
    if (!dot.current || !reply.current) return
    const t=reduced ? 0.56 : progressAt(clock,performance.now())
    const phase=Math.min(2,Math.floor(t*3))
    const local=t*3-phase
    // Pre-prepare goes out from A; backups exchange prepares; prepared peers exchange commits.
    dot.current.visible=phase === 0 ? a === 0 : phase === 1 ? a !== 0 : true
    reply.current.visible=phase >= 1
    dot.current.position.set(ax+(bx-ax)*local,1.21,az+(bz-az)*local)
    reply.current.position.set(bx+(ax-bx)*local,1.30,bz+(az-bz)*local)
  })
  return <group>
    <mesh position={[(ax+bx)/2,1.10,(az+bz)/2]} rotation-y={Math.atan2(bx-ax,bz-az)}>
      <boxGeometry args={[0.032,0.026,Math.hypot(bx-ax,bz-az)]}/>
      <meshBasicMaterial color={voting ? '#93734f' : '#988ba0'}/>
    </mesh>
    {voting && <>
      <mesh ref={dot}><sphereGeometry args={[0.085,8,6]}/><meshBasicMaterial color="#bc802e"/></mesh>
      <mesh ref={reply}><sphereGeometry args={[0.08,8,6]}/><meshBasicMaterial color="#805c9b"/></mesh>
    </>}
  </group>
}
function Peers({clock,reduced,applied}:{clock:Playback,reduced:boolean,applied:boolean}) {
  const voting=clock.step === 5
  return <group>{peerLinks.map(([a,b]) => <PeerLink key={a+'-'+b} a={a} b={b} clock={clock} reduced={reduced}/>)}
  {peerPositions.map(([x,z],i) => <group key={i} position={[x,0,z]}>
    <Solid at={[0,0.51,0]} dims={[0.64,0.96,0.57]} color={i<2 ? '#c9c2df' : '#b8acd3'}/>
    <Solid at={[0,1.01,-0.01]} dims={[0.70,0.09,0.64]} color="#e1d8ea"/>
    <Mark at={[0.04,0.69,0.288]} size={[0.44,0.35]} text={'ABCD'[i]}/>
    <group position={[0,1.061,0]} rotation-x={-Math.PI/2}>
      <Mark at={[0,0,0]} size={[0.44,0.37]} text={'ABCD'[i]}/>
    </group>
    <Solid at={[-0.03,0.34,0.30]} dims={[0.39,0.10,0.035]} color={applied ? '#4d8455' : voting ? '#cd9852' : '#79728a'}/>
    {applied && <mesh position={[0,1.10,0]}><cylinderGeometry args={[0.14,0.14,0.11,20]}/><meshBasicMaterial color="#79a475"/></mesh>}
  </group>)}</group>
}

function Block({filled}:{filled:boolean}) {
  return <group>
    <Solid at={[0,0.09,0]} dims={[1.23,0.17,1.15]} color="#9587a5"/>
    <Solid at={[0,0.69,0]} dims={[1.17,1.04,1.05]} color="#bcd3e2" glass/>
    {filled && <group position={[0,0.67,0]} rotation={[-0.12,0,-0.10]}>
      <Solid at={[0,0,0]} dims={[0.85,0.65,0.08]} color={blue}/>
      <Mark at={[0,0,0.044]} size={[0.76,0.21]} text="TX · 001"/>
    </group>}
    <Solid at={[0,filled ? 1.27 : 1.42,-0.02]} dims={[1.29,0.11,1.16]} color={violet}/>
  </group>
}

function Ledger({applied}:{applied:boolean}) {
  const count = applied ? 3 : 2
  return <group>{Array.from({length:count},(_,i) => {
    const x=-0.88+i*0.88
    return <group key={i} position-x={x}>
      <Solid at={[0,0.43,0]} dims={[0.68,0.75,0.78]} color={i===2 ? mint : violet} glass/>
      <Solid at={[0,0.82,0]} dims={[0.73,0.10,0.83]} color={i===2 ? '#aac9ac' : '#c7b6d6'}/>
      <Mark at={[0,0.43,0.394]} size={[0.50,0.24]} text={'0'+i}/>
      {i+1<count && <Ring at={[0.44,0.44,0.05]} radius={0.14}/>}
    </group>
  })}</group>
}

function Evidence() {
  return <group>
    <group position={[-0.23,0.81,0]} rotation={[-0.35,0,0]}>
      <Solid at={[0,0,0]} dims={[1.25,1.55,0.10]} color="#bc9b70"/>
      <Solid at={[0,-0.02,0.06]} dims={[1.08,1.30,0.025]} color={cream}/>
      <Solid at={[0,0.70,0.09]} dims={[0.57,0.17,0.10]} color="#7c867b"/>
      <Mark at={[0,0.30,0.077]} size={[0.93,0.21]} text="COUNT"/>
      <Mark at={[0,-0.07,0.077]} size={[0.95,0.38]} text="100"/>
      <Solid at={[0,-0.40,0.080]} dims={[0.72,0.03,0.01]} color="#988673"/>
    </group>
    <Solid at={[0.78,0.32,0.11]} dims={[0.40,0.58,0.40]} color="#a8beb1"/>
    <Solid at={[0.78,0.40,0.32]} dims={[0.29,0.16,0.04]} color="#52645b"/>
  </group>
}

function Storage() {
  return <group>
    {[0,1,2].map(i => <group key={i} position-y={0.22+i*0.42}>
      <mesh castShadow><cylinderGeometry args={[0.75,0.75,0.42,40]}/><meshStandardMaterial color={violet}/></mesh>
      <mesh position-y={0.195}><cylinderGeometry args={[0.77,0.77,0.044,40]}/><meshBasicMaterial color="#756384"/></mesh>
    </group>)}
    <mesh position-y={1.292}><cylinderGeometry args={[0.735,0.735,0.038,40]}/><meshStandardMaterial color="#dacbe7"/></mesh>
    <Solid at={[0,0.43,0.64]} dims={[0.86,0.39,0.32]} color="#cdbbda"/>
    <Mark at={[0,0.43,0.805]} size={[0.65,0.19]} text="FILES"/>
  </group>
}

export function KitPiece({id,clock,reduced}:{id:KitId,clock:Playback,reduced:boolean}) {
  const state=kitSnapshot(clock.step)
  switch (id) {
    case 'M01':return <BatchCard/>
    case 'M02':return <Wallet/>
    case 'M03':return <CertificateBody/>
    case 'M04':return <TransactionDocument signed={state.signed}/>
    case 'M05':return <Tray queued={state.queued}/>
    case 'M06':return <Contract/>
    case 'M07':return <Rules/>
    case 'M08':return <Peers clock={clock} reduced={reduced} applied={state.applied}/>
    case 'M09':return <Block filled={state.candidate}/>
    case 'M10':return <Ledger applied={state.applied}/>
    case 'M11':return <Evidence/>
    case 'M12':return <Storage/>
  }
}
