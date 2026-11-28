import { useMemo, type ReactNode } from 'react'
import { Shape } from 'three'

export function roundedFace(width: number, height: number, radius: number) {
  const x = width / 2, y = height / 2, r = radius
  const s = new Shape()
  s.moveTo(-x+r,-y); s.lineTo(x-r,-y); s.quadraticCurveTo(x,-y,x,-y+r)
  s.lineTo(x,y-r); s.quadraticCurveTo(x,y,x-r,y)
  s.lineTo(-x+r,y); s.quadraticCurveTo(-x,y,-x,y-r)
  s.lineTo(-x,-y+r); s.quadraticCurveTo(-x,-y,-x+r,-y)
  return s
}

export default function RecordSolid({shape, depth, color, children}: {
  shape: Shape, depth: number, color: string, children?: ReactNode
}) {
  const options = useMemo(() => ({depth, bevelEnabled:false, curveSegments:6}), [depth])
  const edge = useMemo(() => new Float32Array(shape.getPoints(6).flatMap(p => [p.x,p.y,depth+0.001])), [shape,depth])
  return <mesh castShadow>
    <extrudeGeometry args={[shape, options]}/>
    <meshStandardMaterial attach="material-0" color={color} roughness={0.95}/>
    <meshStandardMaterial attach="material-1" color="#62695d" roughness={0.95}/>
    <lineLoop><bufferGeometry><bufferAttribute attach="attributes-position" args={[edge,3]}/></bufferGeometry>
      <lineBasicMaterial color="#454c43"/></lineLoop>
    {children}
  </mesh>
}
