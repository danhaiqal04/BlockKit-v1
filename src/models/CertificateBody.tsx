import { Shape } from 'three'
import { certificateFace } from '../lesson'
import PrintedFace from './PrintedFace'
import RecordSolid from './RecordSolid'

const page = new Shape()
page.moveTo(-0.83,-0.99); page.lineTo(0.83,-0.99); page.lineTo(0.83,0.66)
page.lineTo(0.50,0.99); page.lineTo(-0.83,0.99); page.closePath()
const fold = new Shape()
fold.moveTo(0.49,0.98); fold.lineTo(0.49,0.66); fold.lineTo(0.82,0.66); fold.closePath()

function drawDocument(ink:CanvasRenderingContext2D) {
  const {width:w,height:h} = ink.canvas
  ink.fillStyle='#915f29'; ink.fillRect(24,32,128,13)
  ink.font='bold 51px monospace'; ink.fillText('FICTIONAL',24,124)
  ink.fillStyle='#352e25'; ink.font='bold 129px Arial, sans-serif'
  ink.fillText('Halal',16,296)
  ink.font='bold 111px Arial, sans-serif'; ink.fillText('Certificate',16,422,w-30)
  ink.fillStyle='#b18e62'; ink.fillRect(24,482,w-48,7)
  ink.fillStyle='#534638'; ink.font='bold 53px Arial, sans-serif'
  ink.fillText(certificateFace.activity,20,584,w-40)
  ink.strokeStyle='#c2a582'; ink.lineWidth=6
  ink.beginPath(); ink.moveTo(24,665); ink.lineTo(w*0.53,665)
  ink.moveTo(24,716); ink.lineTo(w*0.40,716); ink.stroke()
  ink.fillStyle='#4d4234'; ink.font='bold 53px monospace'
  ink.fillText(certificateFace.credentialId,22,h-36,w-44)
}

function drawSeal(ink:CanvasRenderingContext2D) {
  const {width:w,height:h} = ink.canvas
  ink.fillStyle='#ecc187'; ink.fillRect(0,0,w,h)
  ink.strokeStyle='#705033'; ink.lineWidth=18; ink.strokeRect(12,12,w-24,h-24)
  ink.fillStyle='#49351f'; ink.font='bold 202px monospace'
  ink.textAlign='center'; ink.textBaseline='middle'; ink.fillText(certificateFace.marking,w/2,h/2,w*0.86)
}

export default function CertificateBody() {
  return <group name="M03">
    <mesh position={[0,0.09,-0.04]} castShadow>
      <boxGeometry args={[1.34,0.18,0.62]}/><meshStandardMaterial color="#aa885d"/>
    </mesh>
    <group position={[0,1.06,0]} rotation={[-0.22,0,0]}>
      <RecordSolid shape={page} depth={0.075} color="#fff1d3">
        <PrintedFace draw={drawDocument} size={[1.43,1.79]} position={[0,-0.014,0.077]}/>
        <mesh position={[0,0,0.083]}><shapeGeometry args={[fold]}/><meshBasicMaterial color="#d6aa72"/></mesh>
        <mesh position={[0.43,-0.54,0.107]} castShadow>
          <boxGeometry args={[0.59,0.235,0.06]}/><meshStandardMaterial color="#ab7949"/>
          <PrintedFace size={[0.58,0.225]} position={[0,0,0.032]} draw={drawSeal}/>
        </mesh>
      </RecordSolid>
    </group>
  </group>
}
