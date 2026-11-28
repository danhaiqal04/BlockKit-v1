import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { roundedFace } from './RecordSolid'

export const surfaceInk = '#34332d'
export const modelYaw = 0.36
export const plinthHeight = 0.24

function gridTexture(closeup:boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1536
  const ctx = sheet.getContext('2d')!
  const side = sheet.width
  ctx.fillStyle = '#f5efe3'
  ctx.fillRect(0,0,side,side)
  // Half-unit grid squares run through the whole assembly on one physical surface.
  ctx.beginPath()
  for (let n=0; n<=side; n+=closeup ? 16 : 32) {
    ctx.moveTo(n,0); ctx.lineTo(n,side)
    ctx.moveTo(0,n); ctx.lineTo(side,n)
  }
  ctx.lineWidth = 1.2
  ctx.strokeStyle = closeup ? '#e9e0d0' : '#ded4c2'
  ctx.stroke()
  const fade = ctx.createRadialGradient(side/2,side/2,130,side/2,side/2,670)
  fade.addColorStop(0,'rgba(245,239,227,0)')
  fade.addColorStop(1,'#f5efe3')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,side,side)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function TableSurface({closeup=false}: {closeup?:boolean}) {
  const map = useMemo(() => gridTexture(closeup),[closeup])
  useEffect(() => () => map.dispose(),[map])
  return <group rotation={[-Math.PI/2,0,0]}>
    <mesh><planeGeometry args={[24,24]}/><meshBasicMaterial map={map}/></mesh>
    <mesh position={[0,0,0.002]} receiveShadow>
      <planeGeometry args={[24,24]}/><shadowMaterial transparent opacity={0.11} depthWrite={false}/>
    </mesh>
  </group>
}

const platformColors = {
  batch:{top:'#e2eccf', side:'#adc49d'},
  evidence:{top:'#fae7c7', side:'#dfb47d'},
  transaction:{top:'#e0eaf2', side:'#acc2d5'},
  ledger:{top:'#e9e2f2', side:'#c2b4d5'},
  neutral:{top:'#f6edda', side:'#d5c4a7'},
} as const

export type PlatformTone = keyof typeof platformColors

export function ModelPlatform({tone,size,highlight}: {
  tone:PlatformTone, size:readonly [number,number], highlight:boolean
}) {
  const [width,depth] = size
  const shape = useMemo(() => roundedFace(width,depth,0.17),[width,depth])
  const colors = platformColors[tone]
  const geometry = useMemo(() => ({depth:1,bevelEnabled:false,curveSegments:8}),[])
  const inner = [1-0.07/width,1-0.07/depth] as const
  return <group rotation={[-Math.PI/2,0,0]}>
    <mesh position={[0,0,0.015]} scale={[1,1,plinthHeight-0.015]} castShadow>
      <extrudeGeometry args={[shape,geometry]}/><meshBasicMaterial color={surfaceInk}/>
    </mesh>
    <mesh position={[0,0,0.049]} scale={[1.001,1.001,plinthHeight-0.079]}>
      <extrudeGeometry args={[shape,geometry]}/><meshBasicMaterial color={colors.side}/>
    </mesh>
    <mesh position={[0,0,plinthHeight+0.003]} scale={[inner[0],inner[1],1]}>
      <shapeGeometry args={[shape]}/><meshBasicMaterial color={colors.top}/>
    </mesh>
    {highlight && <mesh position={[0,-depth/2-0.004,0.12]}>
      <boxGeometry args={[0.42,0.022,0.07]}/><meshBasicMaterial color={surfaceInk}/>
    </mesh>}
  </group>
}
