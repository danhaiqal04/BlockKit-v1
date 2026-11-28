import type { ReactNode } from 'react'
import type { ActorArt } from '../foundations'
import SupplyActorArt from './SupplyActorArt'

const ink='#36463b', sage='#d8e6cb', sageSide='#a6bd99', amber='#f1dfba', blue='#dceaf1', violet='#e8ddf0', paper='#fff9ee'

function Building({roof,face,side,children}:{roof:string,face:string,side:string,children:ReactNode}) {
  return <>
    <path d="M-50-11-12-42 50-21v44L12 42-50 21Z" fill={side}/>
    <path d="M-50-11 12 9v33l-62-21Z" fill={face}/>
    <path d="m-50-11 38-31 62 21L12 9Z" fill={roof}/>
    {children}
  </>
}

export default function FoundationArt({art}:{art:ActorArt}) {
  let graphic:ReactNode
  switch (art) {
    case 'farm': case 'plant': case 'depot': case 'truck': return <SupplyActorArt actor={art}/>
    case 'processor': graphic=<Building roof={violet} face="#f2eaf6" side="#c5b2d5">
      <path d="m-32 3 16 4 13 8-14 7-15-5Z" fill={amber}/>
      <path d="m-17 22 .5 9 13-9v-7" fill="none"/>
      <path d="m20 12 22-11v14L20 26Z" fill={paper}/>
    </Building>;break
    case 'cold': graphic=<Building roof={blue} face={paper} side="#abc6d6">
      <path d="M-38 0 0 12v25l-38-12Z" fill={blue}/>
      <path d="M-18 11v15m-6-13 12 10m-12-3 12-5" fill="none"/>
    </Building>;break
    case 'authority': graphic=<>
      <path d="M-54 24-5 42 52 25 2 9Z" fill={sageSide}/>
      <path d="M-41-12 2-36 43-12 2 2Z" fill={violet}/>
      <path d="M-37-8 1 6v32l-38-14Z" fill={paper}/>
      <path d="M1 6 39-7v32L1 38Z" fill="#c6b8d4"/>
      <path d="M-30-1v24m11-20v23m12-19v23M11 9v22M25 4v23" fill="none" strokeWidth="3"/>
      <path d="M-11-15h21" stroke={ink}/>
    </>;break
    case 'shop': graphic=<Building roof={amber} face={paper} side="#c2a881">
      <path d="M-48-10 11 8l-8 15-60-19Z" fill="#ecd4ad"/>
      <path d="m-40-6-8 13m25-7-8 13m25-7-8 13" fill="none"/>
      <path d="m21 15 20-9v16l-20 8Z" fill={blue}/>
    </Building>;break
    case 'phone': graphic=<>
      <rect x="-28" y="-42" width="54" height="86" rx="10" fill="#b5c8af" transform="translate(5 4)"/>
      <rect x="-28" y="-42" width="54" height="86" rx="10" fill={sage}/>
      <rect x="-22" y="-31" width="42" height="59" rx="4" fill={paper}/>
      <path d="M-12-16h8v8h-8Zm15 0h8v8H3ZM-12-1h8v8h-8ZM4 1h7m-5 5h6m-25 10h25" fill="none" strokeWidth="2"/>
      <path d="M-6 35h10" fill="none"/>
    </>;break
    case 'checker': graphic=<>
      <circle cx="-19" cy="-19" r="16" fill={amber}/>
      <path d="M-47 24c0-16 9-25 28-25S9 8 9 24v10h-56Z" fill={sage}/>
      <rect x="-4" y="-3" width="48" height="36" rx="5" fill={paper} transform="rotate(-10 20 14)"/>
      <path d="m5 13 5 5 7-10m5 2 13-2m-13 9 12-2" fill="none"/>
    </>;break
    case 'monitor': graphic=<>
      <path d="M-10 21h22l9 15-39 5-12-7Z" fill={sageSide}/>
      <rect x="-44" y="-30" width="90" height="58" rx="7" fill="#a9c3d6" transform="translate(5 4)"/>
      <rect x="-44" y="-30" width="90" height="58" rx="7" fill={blue}/>
      <rect x="-36" y="-22" width="74" height="36" rx="4" fill={paper}/>
      <path d="M-29 3h13l6-12 10 18 9-10 7 3h14" fill="none" stroke="#47714e" strokeWidth="2"/>
      <circle cx="31" cy="21" r="2" fill={sageSide}/>
    </>;break
    case 'package': graphic=<>
      <path d="m-48-15 40-20 54 17v36L7 39-48 20Z" fill="#cfb48b"/>
      <path d="m-48-15 40-20 54 17L7 3Z" fill={amber}/>
      <path d="M-48-15 7 3v36l-55-19Z" fill="#e8cfac"/>
      <path d="m-24-26 55 18-13 7-55-18Z" fill={paper}/>
      <path d="m-37-3 34 11v13l-34-11Z" fill={paper}/>
      <path d="M-31 2v6m5-5v6m7-4v6m4-5v7m6-5v7" fill="none"/>
    </>;break
  }
  return <g className="kit-art foundation-art">{graphic}</g>
}
