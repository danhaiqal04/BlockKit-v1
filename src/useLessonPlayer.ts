import { useEffect, useState } from 'react'
import { steps } from './lesson'

export const STEP_MS = 14000
export interface Playback {
  step: number
  mode: 'paused' | 'play' | 'replay'
  elapsed: number
  startedAt: number
}
const stopped = (step:number): Playback => ({step, mode:'paused', elapsed:0, startedAt:0})

export function progressAt(clock:Playback, now:number) {
  const elapsed = clock.elapsed + (clock.mode === 'paused' ? 0 : Math.max(0,now-clock.startedAt))
  return Math.min(elapsed / STEP_MS,1)
}

export function useLessonPlayer(stepCount=steps.length) {
  const [clock,setClock] = useState(() => stopped(0))
  useEffect(() => {
    if (clock.mode === 'paused') return
    const timer = window.setTimeout(() => {
      setClock(current => {
        if (current !== clock) return current
        if (current.mode === 'replay' || current.step === stepCount-1) {
          return {...stopped(current.step),elapsed:STEP_MS}
        }
        return {...stopped(current.step+1),mode:'play',startedAt:performance.now()}
      })
    }, STEP_MS * (1-progressAt(clock,performance.now())))
    return () => window.clearTimeout(timer)
  }, [clock,stepCount])

  function visit(step:number) {
    setClock(stopped(Math.max(0,Math.min(step,stepCount-1))))
  }
  function pause() {
    const now = performance.now()
    setClock(current => current.mode === 'paused' ? current :
      {...stopped(current.step),elapsed:progressAt(current,now)*STEP_MS})
  }
  function play() {
    const now = performance.now()
    setClock(current => {
      const initial = current.elapsed >= STEP_MS ? stopped((current.step+1) % stepCount) : current
      return {...initial,mode:'play',startedAt:now}
    })
  }
  function replay() {
    setClock(current => ({...stopped(current.step),mode:'replay',startedAt:performance.now()}))
  }
  return {clock,visit,pause,play,replay}
}
