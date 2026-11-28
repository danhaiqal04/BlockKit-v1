import { useCallback } from 'react'
import { Path, Shape } from 'three'
import { batch } from '../batch'
import PrintedFace from './PrintedFace'
import RecordSolid from './RecordSolid'

const tag = new Shape()
tag.moveTo(-1.18,-0.27)
tag.lineTo(-0.86,-0.64); tag.lineTo(1.02,-0.64)
tag.quadraticCurveTo(1.15,-0.64,1.15,-0.5); tag.lineTo(1.15,0.50)
tag.quadraticCurveTo(1.15,0.64,1.02,0.64); tag.lineTo(-0.86,0.64)
tag.lineTo(-1.18,0.27); tag.closePath()
const eyelet = new Path()
eyelet.absarc(-1.00,0,0.074,0,Math.PI*2,true)
tag.holes.push(eyelet)

function drawTag(ink:CanvasRenderingContext2D,id:string) {
  ink.fillStyle = '#25372a'
  ink.font = 'bold 46px monospace'
  ink.fillText('FLOCK TAG',214,74)
  ink.font = 'bold 114px Arial, sans-serif'
  ink.fillText(id,208,200,548)
  ink.fillRect(86,241,650,6)

  // Original side profile of a hen. The left eyelet remains open through the card.
  ink.save()
  ink.translate(79,66)
  ink.lineWidth=7; ink.lineJoin='round'; ink.lineCap='round'; ink.strokeStyle='#28392d'
  ink.fillStyle='#fff8de'
  ink.beginPath(); ink.moveTo(12,72); ink.lineTo(1,48); ink.lineTo(22,57); ink.lineTo(16,35)
  ink.quadraticCurveTo(40,44,52,53); ink.quadraticCurveTo(72,42,75,26)
  ink.quadraticCurveTo(78,7,93,12); ink.lineTo(98,4); ink.lineTo(103,14)
  ink.quadraticCurveTo(118,17,113,33); ink.lineTo(124,38); ink.lineTo(110,44)
  ink.quadraticCurveTo(101,92,57,94); ink.quadraticCurveTo(30,94,12,72)
  ink.closePath(); ink.fill(); ink.stroke()
  ink.beginPath(); ink.moveTo(60,95); ink.lineTo(57,113); ink.lineTo(46,115)
  ink.moveTo(76,90); ink.lineTo(77,108); ink.lineTo(87,110); ink.stroke()
  ink.fillStyle='#28392d'; ink.beginPath(); ink.arc(102,25,3,0,Math.PI*2); ink.fill()
  ink.restore()

  // This decorative tag pattern contains no link or personal information.
  const pattern = ['1110111','1010101','1110111','0001000','1101110','0110001','1011011']
  ink.fillStyle = '#334a37'
  pattern.forEach((row,y) => [...row].forEach((cell,x) => {
    if (cell === '1') ink.fillRect(88+x*14,273+y*14,14,14)
  }))
}

function drawQuantity(ink:CanvasRenderingContext2D,quantity:string) {
  const {width:w,height:h} = ink.canvas
  ink.fillStyle='#294631'; ink.fillRect(0,0,w,h)
  ink.fillStyle='#fffced'; ink.textAlign='center'; ink.textBaseline='middle'
  ink.font='bold 124px Arial, sans-serif'; ink.fillText(quantity,w/2,h/2,w*0.91)
}

export default function BatchCard({record=batch}: {record?:{id:string,count:number,unit:string}}) {
  const {id,count,unit}=record
  const tagFace=useCallback((ink:CanvasRenderingContext2D)=>drawTag(ink,id),[id])
  const quantityFace=useCallback((ink:CanvasRenderingContext2D)=>drawQuantity(ink,`${count} ${unit}`),[count,unit])
  return <group name="M01">
    <mesh position={[0,0.075,-0.05]} castShadow>
      <boxGeometry args={[1.02,0.15,0.57]}/><meshStandardMaterial color="#77927b"/>
    </mesh>
    <group position={[0,0.76,0]} rotation={[-0.24,0,0]}>
      <RecordSolid shape={tag} depth={0.11} color="#aed39b">
        <mesh position={[-1,0,0.112]}>
          <ringGeometry args={[0.073,0.128,28]}/><meshBasicMaterial color="#4b5143"/>
        </mesh>
        <PrintedFace draw={tagFace} size={[2.05,1.13]} position={[-0.005,0,0.112]}/>
        <mesh position={[0.39,-0.35,0.14]} castShadow>
          <boxGeometry args={[1.15,0.31,0.06]}/><meshBasicMaterial color="#4a6547"/>
          <PrintedFace draw={quantityFace} size={[1.11,0.27]} position={[0,0,0.032]}/>
        </mesh>
      </RecordSolid>
    </group>
  </group>
}
