import { createHash } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { consensusSnapshot, makeConsensusSample, simulateConsensus } from '../src/consensus'
import { runFailureScenario } from '../src/failure'
import { failureScenarios, type FailureScenarioId } from '../src/failureScenarios'
import { candidateResultKey, candidateStorageKey, serializeRecord } from '../src/production'

const expected={
  forged:{status:'Request rejected',rule:'SC03.3',tip:3},
  expired:{status:'Request rejected',rule:'SC03.3',tip:3},
  duplicate:{status:'Request rejected',rule:'SC01',tip:3},
  manual:{status:'Request rejected',rule:'SC03.7',tip:3},
  sensor:{status:'Request rejected',rule:'SC03.7',tip:3},
  unauthorised:{status:'Request rejected',rule:'CR03',tip:3},
  one:{status:'Block applied',rule:'CR10',tip:4},
  two:{status:'Block withheld',rule:'CR10',tip:3},
  altered:{status:'Alteration detected',rule:'CR09',tip:4},
  contamination:{status:'Batch placed on hold',rule:'SC07.2',tip:5},
  dishonest:{status:'False report recorded',rule:'External',tip:4},
} as const satisfies Record<FailureScenarioId,{status:string,rule:string,tip:number}>

const ids=Object.keys(expected) as FailureScenarioId[]

test('all eleven failure cases evaluate the planned checks and produce isolated ledger outcomes',async ()=>{
  expect(Object.keys(failureScenarios)).toEqual(ids)
  for (const id of ids) {
    const result=await runFailureScenario(id)
    expect(result.status,id).toBe(expected[id].status)
    expect(result.checks.map(check=>check.id),id).toContain(expected[id].rule)
    expect(result.ledger.at(-1)?.index,id).toBe(expected[id].tip)
    expect(new Set(result.ledger.map(block=>block.index)).size,id).toBe(result.ledger.length)
    if (result.status==='Request rejected') {
      expect(result.checks.some(check=>check.status==='Fail' && check.id===expected[id].rule),id).toBe(true)
      expect(result.ledger.at(-1)?.digest,id).toBe(result.previousTip.digest)
    }
  }
  const normal=(await makeConsensusSample())!
  const onlyOne=await runFailureScenario('one')
  expect(onlyOne.replicas?.filter(replica=>replica.committed).map(replica=>replica.id)).toEqual(['A','B','C'])
  const two=await runFailureScenario('two')
  expect(two.replicas?.every(replica=>!replica.committed)).toBe(true)

  const altered=await runFailureScenario('altered')
  expect(altered.digests?.saved).toBe(normal.digest)
  expect(altered.digests?.calculated).not.toBe(altered.digests?.saved)
  expect(altered.ledger.at(-1)?.digest).toBe(normal.digest)

  for (const decision of ['Hold','Recall'] as const) {
    const violation=await runFailureScenario('contamination',decision)
    expect(violation.transferBlocked).toBe(true)
    expect(violation.ledger[4].digest).toBe(normal.digest)
    expect(violation.ledger[5].previousHash).toBe(normal.digest)
    expect(violation.ledger[5].digest).toBe(createHash('sha256').update(serializeRecord(violation.ledger[5].body)).digest('hex'))
    expect(violation.ledger[5].body).toMatchObject({transactions:[{draft:{action:decision,batchId:'Batch 2411'}}]})
  }
})

const click=(page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click()
const next=(page:Page,label:string)=>click(page,`Next · ${label}`)

async function reachesOutcome(page:Page,id:FailureScenarioId) {
  await next(page,'Submit')
  await expect(page.getByRole('button',{name:'Next · Check'})).toBeDisabled()
  await click(page,'Submit example')
  await next(page,'Check')
  await expect(page.getByRole('button',{name:'Next · Explain'})).toBeDisabled()
  await click(page,'Run checks')
  await expect(page.locator('.transaction-checks')).toContainText(expected[id].rule)
  await next(page,'Explain')
  await expect(page.locator('.kit-step-actions li')).toHaveText(failureScenarios[id].rule.map(([label,detail])=>label+' '+detail))
  await next(page,'Outcome')
}

for (const cases of [ids.slice(0,6),ids.slice(6)] as const) {
  test(`each ${cases[0]==='forged' ? 'request failure' : 'consensus and ledger'} scenario shows all seven steps in Chrome`,async ({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/?page=9')
    await expect(page.getByRole('heading',{name:'Contract Failure & Fraud',exact:true})).toBeVisible()
    await expect(page.locator('nav [aria-current=page]')).toContainText('09')
    const picker=page.getByRole('combobox',{name:'Scenario',exact:true})
    await expect(picker.locator('option')).toHaveCount(11)
    const diagram=page.locator('.kit-diagram')
    const firstFrame=await diagram.boundingBox()
    for (const id of cases) {
      await picker.selectOption(id)
      await expect(page.getByRole('heading',{name:failureScenarios[id].title,exact:true})).toBeVisible()
      await expect(page.locator('.kit-step-actions li')).toHaveText(failureScenarios[id].setup.map(([label,detail])=>label+' '+detail))
      await reachesOutcome(page,id)
      const outcome=page.locator('.failure-result')
      await expect(outcome).toContainText(expected[id].status)
      const ledgerCard=page.getByRole('region',{name:'Sandbox ledger',exact:true})
      await expect(ledgerCard).toContainText(expected[id].status)
      await expect(ledgerCard).toContainText(`Block 0${expected[id].tip}`)
      await expect(diagram.locator('[data-failure-piece=History]')).toContainText(`Block 0${expected[id].tip}`)
      const applied=id==='one' || id==='contamination' || id==='dishonest'
      await expect(diagram.locator('[data-failure-route=History]')).toHaveCount(applied ? 1 : 0)
      await next(page,'Response')
      await expect(page.locator('.inspect-body')).toContainText(failureScenarios[id].response)
      await next(page,'Reset')
      await expect(page.getByText('Scenario reviewed')).toBeVisible()
      await page.getByRole('button',{name:'Reset sandbox'}).press('Enter')
      await expect(picker).toBeFocused()
      await expect(page.locator('.failure-result')).toHaveCount(0)
      await expect(diagram.locator('[data-failure-piece]')).toHaveCount(1)
      expect((await diagram.boundingBox())?.height).toBe(firstFrame?.height)
    }
    expect(await page.evaluate(()=>sessionStorage.length)).toBe(0)
  })
}

test('the Page 08 handoff opens the recall sandbox and preserves the staged candidate and consensus result',async ({page})=>{
  const candidate=(await makeConsensusSample())!
  const existing={
    [candidateStorageKey]:JSON.stringify({digest:candidate.digest,body:JSON.parse(candidate.body)}),
    [candidateResultKey]:serializeRecord(consensusSnapshot(simulateConsensus(candidate,'one'))),
  }
  await page.addInitScript(records=>{for (const [key,value] of Object.entries(records)) sessionStorage.setItem(key,value)},existing)
  await page.goto('/?page=8')
  await click(page,'08 Trace')
  await click(page,'Look up Batch 2411')
  await page.getByRole('link',{name:'Open failure scenarios'}).click()
  await page.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('contamination')
  await page.getByLabel('Decision to test').selectOption('Recall')
  await reachesOutcome(page,'contamination')
  await expect(page.locator('.failure-result')).toContainText('Batch recalled')
  await expect(page.locator('.inspect-body')).toContainText('Blocked by POH')
  await click(page,'Replay current step')
  const ledger=page.getByRole('button',{name:'Inspect Sandbox ledger'})
  await ledger.press('Space')
  await expect(page.getByRole('complementary',{name:'Selected details'}).getByRole('heading',{name:'Sandbox ledger',exact:true})).toBeFocused()
  await expect(page.locator('.inspect-body code').last()).toHaveText(candidate.digest)
  await page.getByText('View latest block body',{exact:true}).click()
  await expect(page.locator('.transaction-json')).toContainText('Recall')
  await click(page,'Return to step details')
  await expect(ledger).toBeFocused()
  await click(page,'Reset lesson')
  await expect(page.getByLabel('Decision to test')).toHaveValue('Hold')
  expect(await page.evaluate(()=>Object.fromEntries(Object.entries(sessionStorage)))).toEqual(existing)
})

test('Page 09 supports a four-component hold outcome on a 320 px phone with reduced motion',async ({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  try {
    const page=await context.newPage()
    await page.goto('/?page=9')
    await page.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('contamination')
    const diagram=page.locator('.kit-diagram')
    const height=(await diagram.boundingBox())?.height
    for (const action of ['Next · Submit','Submit example','Next · Check','Run checks','Next · Explain','Next · Outcome','Next · Response','Next · Reset']) {
      await page.getByRole('button',{name:action,exact:true}).tap()
      expect((await diagram.boundingBox())?.height).toBe(height)
      await expect(diagram.locator('animateMotion')).toHaveCount(0)
    }
    await expect(diagram.locator('[data-failure-piece]')).toHaveCount(4)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
    await page.getByRole('button',{name:'Reset sandbox',exact:true}).tap()
    await expect(page.getByRole('heading',{name:'Contamination after approval',exact:true})).toBeVisible()
  } finally { await context.close() }
})
