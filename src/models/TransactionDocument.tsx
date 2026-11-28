import { transaction } from '../receipt'
import PrintedFace from './PrintedFace'
import RecordSolid, { roundedFace } from './RecordSolid'

const envelope = roundedFace(1.92, 0.83, 0.075)
const insert = roundedFace(1.68, 1.37, 0.055)

function drawInsert(ink: CanvasRenderingContext2D) {
  ink.fillStyle = '#405665'
  ink.font = 'bold 94px Arial, sans-serif'
  ink.fillText('Receipt', 28, 94)
  ink.font = 'bold 45px monospace'
  ink.fillText(transaction.time.slice(11,16)+'Z', 510, 88)
  ink.font = 'bold 62px monospace'
  ink.fillText(transaction.id, 30, 172)
  ink.fillRect(30, 196, 690, 6)
}

function drawEnvelope(ink: CanvasRenderingContext2D, signed=true) {
  const {width:w,height:h} = ink.canvas
  ink.strokeStyle = '#435b70'; ink.lineWidth = 9
  ink.beginPath(); ink.moveTo(0, 8); ink.lineTo(w/2, h*.60); ink.lineTo(w,8); ink.stroke()
  ink.fillStyle = '#eaf5fa'
  ink.fillRect(w*.18,h*.65,w*.64,h*.28)
  ink.fillStyle = '#334b5b'
  ink.font = 'bold 55px monospace'; ink.textAlign = 'center'
  ink.fillText(signed ? 'SIGNED · DEMO' : 'DRAFT',w/2,h*.85)
}

const drawDraft = (ink:CanvasRenderingContext2D) => drawEnvelope(ink,false)

export default function TransactionDocument({signed=true}: {signed?:boolean}) {
  // The folded sleeve supports the receipt at an angle, leaving the identifiers exposed.
  return <group name="M04" scale={[1.12,1.13,1.04]}>
    <mesh position={[0,0.075,0]} castShadow>
      <boxGeometry args={[1.83,0.15,0.82]}/><meshStandardMaterial color="#88a4b7"/>
    </mesh>
    <group position={[0,0.08,0.20]} rotation={[-0.42,0,0]}>
      <group position={[0,0.69,0]}><RecordSolid shape={insert} depth={0.035} color="#eef4f3">
        <PrintedFace draw={drawInsert} size={[1.57,1.29]} position={[0,0,0.036]}/>
      </RecordSolid></group>
      <group position={[0,0.42,0.08]}><RecordSolid shape={envelope} depth={0.09} color="#a9cbe6">
        <PrintedFace draw={signed ? drawEnvelope : drawDraft} size={[1.82,0.75]} position={[0,0,0.091]}/>
      </RecordSolid></group>
    </group>
  </group>
}
