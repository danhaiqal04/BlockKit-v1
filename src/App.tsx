import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BookOpen, Boxes, ChevronDown, ChevronRight, CircleHelp, FolderClosed } from 'lucide-react'
import { modules, moduleCount } from './lesson'
import KitReview from './components/KitReview'
import { BlockchainMark, WelcomeSplash } from './components/WelcomeSplash'
import { caseStudy } from './kit'

const FoundationLesson = lazy(() => import('./components/FoundationLesson'))
const KitGuide = lazy(() => import('./components/KitGuide'))
const TransactionLesson = lazy(() => import('./components/TransactionLesson'))
const ConsensusLesson = lazy(() => import('./components/ConsensusLesson'))
const LedgerLesson = lazy(() => import('./components/LedgerLesson'))
const FailureLesson = lazy(() => import('./components/FailureLesson'))
const welcomeSeenKey='poh.loader-seen'

function WelcomeReady({onReady}: {onReady:(ready:boolean)=>void}) {
  useEffect(()=>onReady(true),[onReady])
  return null
}

const navigationFoot=[
  ['Preview BlocKit','?page=4'],['Back to introduction','?page=1'],['Back to supply chain','?page=2'],['Back to evidence methods','?page=3'],
  ['Back to BlocKit guide','?page=4'],['Back to BlocKit','?page=5'],['Back to transaction','?page=6'],['Back to consensus','?page=7'],['Back to ledger','?page=8'],
] as const

function Navigation({current}: {current:number}) {
  const [expanded, setExpanded] = useState(false)
  const moduleNumber=String(current+1).padStart(2,'0')
  const [backLabel,backHref]=navigationFoot[current]
  return <nav className="nav" aria-label="Modules">
    <div className="nav-heading"><span className="eyebrow">Module library</span><BookOpen size={18}/></div>
    <button className="mobile-nav" aria-expanded={expanded} aria-controls="module-list" onClick={() => setExpanded(!expanded)}>
      <BookOpen size={17}/> Modules <span>{moduleNumber} / {moduleCount}</span><ChevronDown size={16}/>
    </button>
    <div id="module-list" className={expanded ? 'module-list expanded' : 'module-list'}>
      {['Foundations', 'Digital BlocKit'].map((group, k) => <section key={group}>
        <h2 className="nav-group"><FolderClosed size={14}/>{group}</h2>
        {modules.map((name,i) => {
          if ((i < 3) !== (k === 0)) return null
          const label = <><span className="module-no">{String(i+1).padStart(2,'0')}</span><span>{name}</span></>
          return <a key={name} className={'module '+(i === current ? 'current' : 'available')} href={`?page=${i+1}`}
            aria-current={i === current ? 'page' : undefined} onClick={event => {
              if (i === current) {event.preventDefault(); setExpanded(false); document.getElementById('intro')?.focus()}
            }}>{label}{i === current ? <span className="active-dot"/> : <ChevronRight size={13}/>}</a>
        })}
      </section>)}
    </div>
    <div className="nav-foot"><a href={backHref}><Boxes size={16}/>{backLabel}<ChevronRight size={14}/></a></div>
  </nav>
}

export default function App() {
  const page=new URLSearchParams(window.location.search).get('page')
  const foundation=page==='2' ? 2 : page==='3' ? 3 : 1
  const guide=page==='4', review=page==='5', transaction=page==='6', consensus=page==='7', ledger=page==='8', failure=page==='9'
  const current=(guide || review || transaction || consensus || ledger || failure ? Number(page) : foundation)-1
  const [showWelcome,setShowWelcome]=useState(()=>{
    if (page!==null) return false
    try { return sessionStorage.getItem(welcomeSeenKey)!=='true' } catch { return true }
  })
  const [welcomeReady,setWelcomeReady]=useState(false)
  const foundationTitle=foundation===2 ? 'Halal Poultry Supply Chain' : foundation===3 ? 'Traditional vs Modern' : 'Introduction'

  const enterLesson=useCallback(()=>{
    try { sessionStorage.setItem(welcomeSeenKey,'true') } catch { /* The welcome still closes without storage. */ }
    setShowWelcome(false)
    requestAnimationFrame(()=>document.getElementById('intro')?.focus())
  },[])

  return <>
    <a className="skip" href="#intro">Skip to lesson</a>
    <header className="mast"><div className="brand"><span className="brand-mark"><BlockchainMark/></span><strong>POH</strong><span className="brand-rule"/><span>Proof of Halal</span></div>
      <div className="mast-meta"><span className="course">ICM666</span><span className="version">Prototype v0.1</span></div>
    </header>
    <div className="app-grid"><Navigation current={current}/>
      <main className={failure ? 'kit-review failure-review' : ledger ? 'kit-review ledger-review' : consensus ? 'kit-review consensus-review' : transaction ? 'kit-review transaction-review' : review || guide ? 'kit-review' : 'kit-review foundation-review'}>
        <div className="crumb"><BookOpen size={15}/> {current<3 ? 'Foundations' : 'Digital BlocKit'} <ChevronRight size={13}/> {failure ? 'Failure scenarios' : ledger ? 'Ledger lesson' : consensus ? 'Consensus lesson' : transaction ? 'Transaction lesson' : review ? 'Design review' : guide ? 'Component guide' : foundationTitle}</div>
        <div className="intro"><div className="eyebrow"><span className="module-bar"/>Module {String(current+1).padStart(2,'0')} / {moduleCount}</div>
          <h1 id="intro" tabIndex={-1}>{failure ? 'Contract Failure & Fraud' : ledger ? 'Blockchain Ledger' : consensus ? 'PBFT Consensus' : transaction ? 'Transaction & Smart Contract' : review ? 'The POH BlocKit' : guide ? 'Meet the BlocKit' : foundationTitle}</h1>
          {failure ? <p>{caseStudy.batch} · Classroom sandbox</p> : ledger ? <p>{caseStudy.batch} · Recorded history</p> : consensus ? <p>{caseStudy.batch} · Four-validator simulation</p> : transaction ? <p>{caseStudy.batch} · Production example</p> : guide ? <p>Meet the people, records and rules behind Batch 2411.</p> : review ? <p className="kit-case">
            Industry reference <a href={caseStudy.source} target="_blank" rel="noreferrer">{caseStudy.company}</a>
            <span> · {caseStudy.location}</span>
          </p> : <p>{foundation===3 ? 'Compare manual inspection with monitoring-assisted evidence.' : foundation===2 ? 'Follow Batch 2411 from the supplier to a consumer lookup.' : 'Follow one batch from the farm to the shelf and see what each record can tell you.'}</p>}
        </div>
        <Suspense fallback={<div className="scene-loading kit-surface">Loading the diagram…</div>}>
          {failure ? <FailureLesson/> : ledger ? <LedgerLesson/> : consensus ? <ConsensusLesson/> :
            transaction ? <TransactionLesson/> : review ? <KitReview/> : guide ? <KitGuide/> : <FoundationLesson page={foundation}/>}
          {showWelcome && <WelcomeReady onReady={setWelcomeReady}/>}
        </Suspense>
        <footer className="foot"><span><CircleHelp size={14}/>{consensus ? 'Classroom simulation · Hypothetical validators' : failure || ledger || review || transaction ? 'Classroom simulation · Sample records' : 'Educational simulation · Fictional data'}</span><span>POH Digital BlocKit</span></footer>
      </main>
    </div>
    {showWelcome && <WelcomeSplash ready={welcomeReady} onEnter={enterLesson}/>}
  </>
}
