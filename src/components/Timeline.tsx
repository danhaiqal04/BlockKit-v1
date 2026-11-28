import { ChevronLeft, ChevronRight, LockKeyhole, Pause, Play, RotateCcw, Route } from 'lucide-react'
import type { ReactNode } from 'react'
import { steps } from '../lesson'
import { STEP_MS, type Playback } from '../useLessonPlayer'

interface Props {
  items?:readonly {label:string}[]
  availableSteps?:number
  gated?:boolean
  clock:Playback
  visit?:(index:number,pointer?:boolean)=>void
  toggle?:()=>void
  replay?:()=>void
  reset:()=>void
  footer?:ReactNode
}
export default function Timeline({items=steps,availableSteps=items.length,gated=false,clock,visit,toggle,replay,reset,
  footer=<button className="continue" disabled>Continue <LockKeyhole size={13}/></button>,
}:Props) {
  const playing = clock.mode !== 'paused'
  return <section className="timeline card" aria-labelledby="timeline-heading">
    <div className="timeline-title"><Route size={19}/><h2 id="timeline-heading">Lesson timeline</h2>
      <span className="small-label" aria-live="polite">Step {clock.step+1} of {items.length}</span></div>
    <ol>{items.map((step,index) => <li key={step.label}><button aria-current={index === clock.step ? 'step' : undefined}
      disabled={index>=availableSteps} title={index>=availableSteps ? gated ? 'Complete the preceding step' : 'Planned step' : undefined}
      onClick={event => visit?.(index,event.detail>0)}><span className="step-no">{String(index+1).padStart(2,'0')}</span><span>{step.label}</span></button></li>)}</ol>
    <div className="playback">
      <div className="play-controls" role="group" aria-label="Lesson playback">
        <button disabled={!visit || clock.step===0} aria-label="Previous step" title="Previous step" onClick={event => visit?.(clock.step-1,event.detail>0)}><ChevronLeft/></button>
        {toggle && <button className="play-button" aria-label={playing ? 'Pause lesson' : 'Play lesson'} onClick={toggle}>
          {playing ? <Pause/> : <Play/>}{playing ? 'Pause' : 'Play'}</button>}
        <button disabled={!visit || clock.step>=availableSteps-1} aria-label="Next step" title="Next step" onClick={event => visit?.(clock.step+1,event.detail>0)}><ChevronRight/></button>
        {replay && <button aria-label="Replay current step" title="Replay current step" onClick={replay}><RotateCcw/></button>}
      </div>
      <button className="reset-lesson" onClick={reset}>Reset lesson</button>
      {availableSteps<items.length && <span className="planned-steps">{gated ? 'Complete each step to unlock the next' : `Steps ${availableSteps+1}–${items.length} planned`}</span>}
      <span className="sr" role="status">{playing ? 'Playing' : clock.elapsed === STEP_MS ? 'Step finished' : 'Paused'}</span>
      {footer}
    </div>
  </section>
}
