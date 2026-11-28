import type { BoardPoint } from './kit'

export function linkPath(points:readonly BoardPoint[]) {
  const route=points.filter((point,index)=>index===0 || point[0]!==points[index-1][0] || point[1]!==points[index-1][1])
  if (route.length<2) return ''

  const coordinate=(point:BoardPoint)=>point.map(value=>Number(value.toFixed(2))).join(' ')
  let path='M'+coordinate(route[0])
  for (let i=1;i<route.length-1;i++) {
    const [x,y]=route[i]
    const [prevX,prevY]=route[i-1], [nextX,nextY]=route[i+1]
    const dx=x-prevX, dy=y-prevY, nextDx=nextX-x, nextDy=nextY-y
    const before=Math.hypot(dx,dy), after=Math.hypot(nextDx,nextDy)
    const radius=Math.floor(Math.min(9,before*.4,after*.4)*100)/100
    if (!radius || dx*nextDx+dy*nextDy!==0) {
      path+=' L'+coordinate(route[i])
      continue
    }

    const entry:BoardPoint=[x-dx*radius/before,y-dy*radius/before]
    const exit:BoardPoint=[x+nextDx*radius/after,y+nextDy*radius/after]
    const clockwise=dx*nextDy-dy*nextDx>0 ? 1 : 0
    path+=` L${coordinate(entry)} A${radius} ${radius} 0 0 ${clockwise} ${coordinate(exit)}`
  }
  return path+' L'+coordinate(route[route.length-1])
}
