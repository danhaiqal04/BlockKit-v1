type Corner=readonly [across:number, depth:number, height:number]
type SurfaceColors=readonly [top:string, front:string, side:string]

function project([x,z,h]:Corner) {
  return `${x-z},${(x+z)*.48-h+5}`
}

function Surface({corners,fill,strokeWidth}: {corners:readonly Corner[],fill:string,strokeWidth?:number}) {
  return <polygon points={corners.map(project).join(' ')} fill={fill} strokeWidth={strokeWidth}/>
}

function Detail({corners,stroke,strokeWidth=1}: {corners:readonly Corner[],stroke?:string,strokeWidth?:number}) {
  return <polyline points={corners.map(project).join(' ')} fill="none" stroke={stroke} strokeWidth={strokeWidth}/>
}

function Volume({x,z,w,d,top,bottom=0,colors}: {
  x:number,z:number,w:number,d:number,top:number,bottom?:number,colors:SurfaceColors
}) {
  const right=x+w, front=z+d
  return <>
    <Surface corners={[[x,front,top],[right,front,top],[right,front,bottom],[x,front,bottom]]} fill={colors[1]}/>
    <Surface corners={[[right,z,top],[right,front,top],[right,front,bottom],[right,z,bottom]]} fill={colors[2]}/>
    <Surface corners={[[x,z,top],[right,z,top],[right,front,top],[x,front,top]]} fill={colors[0]}/>
  </>
}

function Crate({x,z,bottom=0}: {x:number,z:number,bottom?:number}) {
  return <>
    <Volume x={x} z={z} w={9} d={9} top={bottom+8} bottom={bottom} colors={['#f9dcac','#e2ac71','#c78e54']}/>
    <Detail corners={[[x+3,z+9,bottom+6],[x+6,z+9,bottom+6]]} stroke="#8c6546"/>
  </>
}

function Supplier() {
  return <>
    <Volume x={-36} z={-31} w={72} d={62} top={0} bottom={-4} colors={['#e0e9c9','#c3d2a5','#a9bc8c']}/>
    <Surface corners={[[6,-20,.3],[29,-20,.3],[29,18,.3],[6,18,.3]]} fill="#ece4c6" strokeWidth={.65}/>
    <Volume x={-32} z={-25} w={38} d={35} top={27} colors={['#98b47d','#fff0d5','#a9bf8f']}/>
    <Surface corners={[[-32,10,27],[-13,10,44],[6,10,27]]} fill="#f1e4bf"/>
    <Surface corners={[[-13,-28,47],[10,-28,28],[10,14,28],[-13,14,47]]} fill="#77a074"/>
    <Surface corners={[[-36,-28,28],[-13,-28,47],[-13,14,47],[-36,14,28]]} fill="#a4c792"/>
    <Detail corners={[[-13,-17,47],[-36,-17,28]]} stroke="#658c60"/>
    <Detail corners={[[-13,-4,47],[-36,-4,28]]} stroke="#658c60"/>
    <Detail corners={[[-13,8,47],[-36,8,28]]} stroke="#658c60"/>
    <Surface corners={[[-26,10,20],[-7,10,20],[-7,10,0],[-26,10,0]]} fill="#567451"/>
    <Surface corners={[[-24,10.2,18],[-9,10.2,18],[-9,10.2,1],[-24,10.2,1]]} fill="#c5d3a8" strokeWidth={.8}/>
    <Detail corners={[[-23,10.3,16],[-10,10.3,3]]} stroke="#76916a"/>
    <Detail corners={[[-24,10.3,10],[-9,10.3,10]]} stroke="#76916a"/>
    <Surface corners={[[-11,10,32],[-4,10,32],[-4,10,23],[-11,10,23]]} fill="#fff8e8" strokeWidth={.9}/>
    <Detail corners={[[-9,10.1,29],[-6,10.1,29],[-8,10.1,26],[-5,10.1,26]]} stroke="#5d8057"/>
    <Detail corners={[[9,-20,9],[30,-20,9],[30,17,9]]} stroke="#6f8257" strokeWidth={1.15}/>
    <Detail corners={[[9,-20,4],[30,-20,4],[30,17,4]]} stroke="#869664"/>
    <g transform={`translate(${project([21,5,0])})`}>
      <path d="M-8-5-10-12l5 3c3 1 7 0 8-2l1-5c1-3 6-3 7 0l3 2-3 2c1 5-3 9-9 9-4 0-8-1-10-2Z" fill="#fff6df" strokeWidth="1.2"/>
      <path d="m-1-8 4 1 3-2M0-3v3m5-3v3" fill="none" strokeWidth=".9"/>
      <circle cx="8" cy="-15" r=".85" fill="#36463b" stroke="none"/>
    </g>
    {[[9,17],[20,17],[30,17],[30,0],[30,-20],[9,-20]].map(([x,z])=><Detail key={`${x},${z}`} corners={[[x,z,0],[x,z,11]]} stroke="#75865b" strokeWidth={1.5}/>)}
    <Detail corners={[[9,17,8],[30,17,8]]} stroke="#75865b" strokeWidth={1.25}/>
    <Detail corners={[[9,17,3],[30,17,3]]} stroke="#75865b"/>
    <Detail corners={[[-26,23,0],[-23,21,5],[-21,22,1],[-19,23,4]]} stroke="#81975c" strokeWidth={1.25}/>
  </>
}

function SlaughterHouse() {
  return <>
    <Volume x={-36} z={-31} w={72} d={62} top={0} bottom={-4} colors={['#dce8ed','#bdced7','#9eb6c4']}/>
    <Volume x={-31} z={-25} w={62} d={41} top={30} colors={['#a9d1e6','#edf6fa','#93b6cc']}/>
    <Volume x={-29} z={-23} w={39} d={21} top={43} bottom={30} colors={['#d7ebf4','#94bbd2','#6b9cbc']}/>
    <Surface corners={[[-25,-1.7,39],[5,-1.7,39],[5,-1.7,33],[-25,-1.7,33]]} fill="#527895" strokeWidth={1}/>
    {[-16,-6].map(x=><Detail key={x} corners={[[x,-1.6,39],[x,-1.6,33]]} stroke="#e5f0f5" strokeWidth={1.1}/>)}
    <Volume x={16} z={-18} w={9} d={10} top={34} bottom={30} colors={['#edf6fa','#94bbd2','#7fa6bb']}/>
    <Detail corners={[[18,-8,32],[23,-8,32]]} stroke="#557d94"/>
    <Surface corners={[[-25,16.2,23],[-5,16.2,23],[-5,16.2,0],[-25,16.2,0]]} fill="#6389a1"/>
    <Surface corners={[[-22,16.4,21],[-8,16.4,21],[-8,16.4,0],[-22,16.4,0]]} fill="#b3d4e6" strokeWidth={.85}/>
    <Detail corners={[[-15,16.5,21],[-15,16.5,0]]} stroke="#4c7089"/>
    <Detail corners={[[-22,16.5,9],[-8,16.5,9]]} stroke="#66899f"/>
    <Volume x={-29} z={15} w={29} d={10} top={23} bottom={20} colors={['#e5f4fb','#a7cde0','#7fa8c0']}/>
    <Detail corners={[[-27,24,0],[-27,24,20]]} stroke="#62849b" strokeWidth={1.7}/>
    <Detail corners={[[-2,24,0],[-2,24,20]]} stroke="#62849b" strokeWidth={1.7}/>
    <Surface corners={[[9,16.1,22],[26,16.1,22],[26,16.1,13],[9,16.1,13]]} fill="#7fa9c3" strokeWidth={.9}/>
    <Detail corners={[[13,16.2,17],[16,16.2,15],[22,16.2,20]]} stroke="#f4fbff" strokeWidth={1.7}/>
    <Surface corners={[[31,-17,23],[31,10,23],[31,10,14],[31,-17,14]]} fill="#6c96ae" strokeWidth={.9}/>
    {[-9,1].map(z=><Detail key={z} corners={[[31.1,z,23],[31.1,z,14]]} stroke="#d9eaf3"/>)}
    <Detail corners={[[-22,29,.2],[-7,29,.2]]} stroke="#80a3b5" strokeWidth={1.6}/>
  </>
}

function Distributor() {
  return <>
    <Volume x={-36} z={-31} w={72} d={62} top={0} bottom={-4} colors={['#f6e4cb','#e7c5a0','#cfa77f']}/>
    <Volume x={-32} z={-24} w={63} d={40} top={30} colors={['#efae80','#f9ddbb','#dca27b']}/>
    <Volume x={-34} z={-26} w={67} d={45} top={33} bottom={29} colors={['#edb184','#c87956','#b06d50']}/>
    <Surface corners={[[-27,-24,33.2],[-10,-24,33.2],[-10,16,33.2],[-27,16,33.2]]} fill="#f4c29b" strokeWidth={.7}/>
    <Surface corners={[[4,-24,33.2],[20,-24,33.2],[20,16,33.2],[4,16,33.2]]} fill="#f4c29b" strokeWidth={.7}/>
    {[-25,1].map(x=><g key={x}>
      <Surface corners={[[x,16.1,21],[x+20,16.1,21],[x+20,16.1,0],[x,16.1,0]]} fill="#9b634c"/>
      <Surface corners={[[x+2,16.2,19],[x+18,16.2,19],[x+18,16.2,1],[x+2,16.2,1]]} fill="#eec6a2" strokeWidth={.9}/>
      {[5,9,13,17].map(h=><Detail key={h} corners={[[x+2,16.3,h],[x+18,16.3,h]]} stroke="#b98365" strokeWidth={.8}/>)}
    </g>)}
    <Surface corners={[[31,-13,23],[31,4,23],[31,4,11],[31,-13,11]]} fill="#f7debc" strokeWidth={.9}/>
    <Detail corners={[[31.1,-10,17],[31.1,1,17],[31.1,-2,20]]} stroke="#94593e" strokeWidth={1.6}/>
    <Detail corners={[[31.1,1,17],[31.1,-2,14]]} stroke="#94593e" strokeWidth={1.6}/>
    <Surface corners={[[3,21,.2],[26,21,.2],[26,31,.2],[3,31,.2]]} fill="#b98760" strokeWidth={1}/>
    <Crate x={8} z={21}/><Crate x={18} z={21}/><Crate x={18} z={21} bottom={8}/>
    <Detail corners={[[-24,25,.2],[-4,25,.2]]} stroke="#c08b62" strokeWidth={1.5}/>
    <Detail corners={[[-24,29,.2],[-4,29,.2]]} stroke="#c08b62" strokeWidth={1.5}/>
  </>
}

function Carrier() {
  return <>
    <ellipse cx="4" cy="32" rx="57" ry="7" fill="#405a52" opacity=".13" stroke="none"/>
    <Volume x={-36} z={-14} w={70} d={31} top={12} bottom={7} colors={['#7c9294','#4e6a70','#365157']}/>
    <Volume x={-38} z={-16} w={49} d={33} top={43} bottom={12} colors={['#e2f2ec','#c1e0d6','#84b9ae']}/>
    <Detail corners={[[-34,17.1,36],[8,17.1,36]]} stroke="#88b3a9"/>
    <Detail corners={[[-34,17.1,16],[8,17.1,16]]} stroke="#f0f8f4"/>
    <Surface corners={[[-27,17.2,33],[0,17.2,33],[0,17.2,23],[-27,17.2,23]]} fill="#f2f8f3" strokeWidth={.9}/>
    <Detail corners={[[-22,17.3,28],[-6,17.3,28],[-10,17.3,31]]} stroke="#4b817a" strokeWidth={1.5}/>
    <Detail corners={[[-6,17.3,28],[-10,17.3,25]]} stroke="#4b817a" strokeWidth={1.5}/>
    <Volume x={13} z={-13} w={22} d={29} top={24} bottom={9} colors={['#86c2b9','#72afa5','#50958e']}/>
    <Surface corners={[[13,-13,37],[26,-13,37],[26,16,37],[13,16,37]]} fill="#a5d4c9"/>
    <Surface corners={[[26,-13,37],[35,-13,23],[35,16,23],[26,16,37]]} fill="#d2e9e8"/>
    <Surface corners={[[13,16,37],[26,16,37],[35,16,23],[13,16,23]]} fill="#72afa5"/>
    <Surface corners={[[16,16.1,33],[24,16.1,33],[29,16.1,25],[16,16.1,25]]} fill="#c9e7e6" strokeWidth={.85}/>
    <Detail corners={[[15,16.1,15],[15,16.1,22],[25,16.1,22],[25,16.1,15]]} stroke="#428780"/>
    <Detail corners={[[18,16.2,20],[21,16.2,20]]} stroke="#e7f6f3" strokeWidth={1.3}/>
    <Detail corners={[[35.1,-6,15],[35.1,9,15]]} stroke="#37666b" strokeWidth={2}/>
    {[[-10,-6],[12,16]].map(([z,end])=><Surface key={z} corners={[[35.1,z,19],[35.1,end,19],[35.1,end,15],[35.1,z,15]]} fill="#fff3c9" strokeWidth={.65}/>)}
    {[-26,24].map(x=><g key={x} transform={`translate(${project([x,18,7])})`}>
      <ellipse rx="7" ry="9" fill="#364d50"/>
      <ellipse rx="3.4" ry="4.6" fill="#a0b9b7" strokeWidth=".9"/>
      <circle r="1.15" fill="#e8f1ec" stroke="none"/>
    </g>)}
  </>
}

export default function SupplyActorArt({actor}: {actor:'farm' | 'plant' | 'depot' | 'truck'}) {
  const Illustration=actor==='farm' ? Supplier : actor==='plant' ? SlaughterHouse : actor==='depot' ? Distributor : Carrier
  return <g className="kit-art foundation-art" data-supply-actor={actor}><Illustration/></g>
}
