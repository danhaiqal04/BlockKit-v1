import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function BlockchainMark({onSettled}: {onSettled?:()=>void}) {
  return <img className="blockchain-mark" src="./poh-blockchain.webp" width={384} height={213} alt=""
    onLoad={onSettled} onError={onSettled}/>
}

export function WelcomeSplash({ready,onEnter}: {ready:boolean,onEnter:()=>void}) {
  const welcome=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const [imageSettled,setImageSettled]=useState(false)
  const complete=ready && imageSettled

  useLayoutEffect(()=>{
    const dialog=welcome.current
    if (!dialog) return
    dialog.showModal()
    heading.current?.focus()
    return ()=>dialog.close()
  },[])

  useEffect(()=>{
    if (!complete) return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const finish=window.setTimeout(onEnter,reduced ? 150 : 1050)
    return ()=>window.clearTimeout(finish)
  },[complete,onEnter])

  return <dialog className="poh-welcome" ref={welcome} data-ready={complete} aria-labelledby="welcome-title"
    onCancel={event=>{event.preventDefault();onEnter()}}>
    <div className="welcome-content">
      <BlockchainMark onSettled={()=>setImageSettled(true)}/>
      <h2 id="welcome-title" ref={heading} tabIndex={-1}>Proof of Halal</h2>
      <div className="welcome-track" role="progressbar" aria-label="Opening BlocKit" aria-valuetext={complete ? 'Ready' : 'Loading'}
        aria-valuenow={complete ? 100 : undefined}><span/></div>
      <p>{complete ? 'Opening BlocKit' : 'Loading BlocKit'}</p>
      <button className="welcome-skip" onClick={onEnter}>Skip welcome</button>
    </div>
  </dialog>
}
