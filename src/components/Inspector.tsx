import { useLayoutEffect, useRef } from 'react'
import { BookOpen, Box, ChevronLeft, FileBadge, FileText, PanelRight, Tag } from 'lucide-react'
import { introduction, models, steps, type Examples, type ModelId, type Panel } from '../lesson'
import CertificateInspector from './CertificateInspector'
import TransactionInspector from './TransactionInspector'
import BatchInspector from './BatchInspector'

interface Props {
  index:number
  panel:Panel
  examples:Examples
  inspect:(id:ModelId)=>void
  choose:()=>void
  back:()=>void
  change:(fields:Partial<Examples>)=>void
}
const icons = {M01:Tag,M03:FileBadge,M04:FileText}

export default function Inspector({index,panel,examples,inspect,choose,back,change}:Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const step = steps[index]
  const selected = panel === 'step' || panel === 'choose' ? null : panel
  const Icon = selected ? icons[selected] : BookOpen
  useLayoutEffect(() => {
    if (selected) {
      heading.current?.focus({preventScroll:true})
      if (window.matchMedia('(max-width: 680px)').matches) heading.current?.scrollIntoView({block:'nearest'})
    }
  }, [selected])
  return <aside className="inspector card" aria-labelledby="inspector-heading">
    <div className="panel-heading"><PanelRight size={18}/><h2 id="inspector-heading">Inspector</h2></div>
    <div className="switch" role="group" aria-label="Inspector view">
      <button id="step-tab" aria-pressed={panel === 'step'} onClick={back}>Step details</button>
      <button aria-pressed={panel !== 'step'} onClick={choose}>Component</button>
    </div>
    <div className="inspect-body">
      {panel === 'step' ? <>
        <div className="inspect-meta"><span className="icon-tile sage"><BookOpen size={22}/></span>
          <span className="eyebrow">Step {String(index+1).padStart(2,'0')} / 05</span></div>
        <h3>{step.title}</h3>
        <p>{step.explanation}</p>
        <div className="lesson-note"><h4>{step.noteTitle}</h4><p>{step.note}</p></div>
        <button className="inspect-action" onClick={() => inspect(step.focus)}><Box size={15}/>Inspect {models[step.focus].short.toLowerCase()}</button>
        <details className="inspector-disclosure"><summary>Project focus</summary><p>{introduction.projectTitle}</p></details>
      </> : panel === 'choose' ? <>
        <h3>Choose a component</h3><p>Select an object in the diagram or use its name below.</p>
        <div className="picker">{introduction.models.map(id =>
          <button key={id} onClick={() => inspect(id)}><i className={'swatch '+models[id].tone}/>{models[id].name}</button>)}</div>
      </> : <>
        <div className="inspect-meta"><span className={'icon-tile '+models[panel].tone}><Icon size={22}/></span>
          <span className="eyebrow">{panel} · Component</span></div>
        <h3 ref={heading} tabIndex={-1}>{models[panel].name}</h3>
        {panel === 'M03' && <CertificateInspector example={examples.certificate} change={certificate => change({certificate})}/>}
        {panel === 'M04' && <TransactionInspector example={examples.receipt} change={receipt => change({receipt})}/>}
        {panel === 'M01' && <BatchInspector example={examples.history} change={history => change({history})}/>}
      </>}
    </div>
    {panel !== 'step' && <button className="inspector-back" onClick={back}><ChevronLeft size={16}/>Return to step details</button>}
    {panel === 'step' && <div className="legend"><h3 className="eyebrow">Diagram legend</h3>
      <span><i className="swatch batch"/>Batch</span><span><i className="swatch evidence"/>Credential</span><span><i className="swatch transaction"/>Transaction</span>
    </div>}
  </aside>
}
