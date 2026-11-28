import { Check, CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

export type WalkthroughActions=readonly (readonly [label:string,detail:string])[]

export function StepActions({actions}: {actions:WalkthroughActions}) {
  return <ul className="kit-step-actions">{actions.map(([label,detail])=>
    <li key={label}><strong>{label}</strong>{' '}{detail}</li>
  )}</ul>
}

export function Fields({rows}: {rows: readonly (readonly [string, ReactNode])[]}) {
  return <dl className="record-fields">{rows.map(([name, value]) =>
    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
}

export function Finding({pass, title, children}: {pass: boolean, title: string, children: string}) {
  const Icon = pass ? Check : CircleAlert
  return <div className={'finding ' + (pass ? 'pass' : 'caution')} role="status">
    <strong><Icon size={15}/>{title}</strong><p>{children}</p>
  </div>
}
