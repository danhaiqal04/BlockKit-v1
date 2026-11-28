import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

type Props = {
  size: [number, number]
  position: [number, number, number]
  draw: (ink: CanvasRenderingContext2D) => void
}

// A fixed print on the local XY face of a model. Disposing a model releases its texture.
export default function PrintedFace({size, position, draw}: Props) {
  const [width, height] = size
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round(768 * height / width)
    const ink = canvas.getContext('2d')!
    draw(ink)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    return map
  }, [width, height, draw])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={position}>
    <planeGeometry args={[width, height]}/>
    <meshBasicMaterial map={texture} transparent depthWrite={false}
      polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/>
  </mesh>
}
