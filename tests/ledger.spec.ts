import { createHash } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { consensusSnapshot, makeConsensusSample, simulateConsensus, verifyConsensusCandidate } from '../src/consensus'
import { candidateResultKey, candidateStorageKey, productionHistory, productionIntakeTip, serializeRecord, withheldResultKey } from '../src/production'

const sha=(text:string)=>createHash('sha256').update(text).digest('hex')
const press=(page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click()
const next=(page:Page,label:string)=>press(page,`Next · ${label}`)

test('the Page 08 classroom history hashes every link and recognises the earlier dispatch anchor',async ()=>{
  const history=await productionHistory()
  expect(history.map(block=>block.index)).toEqual([0,1,2,3])
  expect(history[0].previousHash).toBe('0'.repeat(64))
  for (const block of history) {
    expect(block.digest).toBe(sha(serializeRecord(block.body)))
    if (block.index>0) expect(block.previousHash).toBe(history[block.index-1].digest)
  }
  const proposal=(await makeConsensusSample())!
  expect(proposal.previousHash).toBe(history[3].digest)
  const legacy=await productionHistory(true)
  expect(legacy[2].previousHash).toBeNull()
  expect(legacy[3].previousHash).toBe(legacy[2].digest)
  const body={...JSON.parse(proposal.body),previousHash:(await productionIntakeTip(true)).hash}
  const digest=sha(serializeRecord(body))
  expect((await verifyConsensusCandidate({body,digest}))?.digest).toBe(digest)
})

test('Page 08 follows Page 06 and Page 07 through all eight ledger steps without writing history again',async ({page})=>{
  await page.goto('/?page=6')
  await page.getByLabel('Submitting participant').selectOption('Slaughter House')
  await press(page,'Select Batch 2411')
  for (const [step,action] of [
    ['Collect evidence','Collect and hash evidence'],['Draft transaction','Create unsigned transaction'],
    ['Sign','Sign transaction (simulated)'],['Submit','Submit to pending tray'],['Validate','Run validation'],['Form candidate','Prepare candidate'],
  ]) {
    await next(page,step)
    if (step==='Collect evidence') await page.getByLabel('Evidence method').selectOption('modern')
    await press(page,action)
  }
  const staged=await page.evaluate(key=>sessionStorage.getItem(key),candidateStorageKey)
  const digest=JSON.parse(staged!).digest
  await page.getByRole('link',{name:'Open PBFT consensus'}).click()
  await page.getByLabel('Fault scenario').selectOption('one')
  await press(page,'Send request')
  for (const [step,action] of [['Pre-Prepare','Broadcast proposal'],['Prepare','Exchange prepares'],['Commit','Exchange commits'],['Reply','Apply and reply']]) {
    await next(page,step)
    await press(page,action)
  }
  const applied=await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)
  expect(JSON.parse(applied!).digest).toBe(digest)
  await page.getByRole('link',{name:'Open blockchain ledger'}).click()
  await expect(page.getByRole('heading',{name:'Blockchain Ledger',exact:true})).toBeVisible()
  const diagram=page.locator('.kit-diagram')
  const caseBox=await diagram.boundingBox()
  await expect(diagram.locator('[data-ledger-link]')).toHaveCount(3)
  const genesis=page.getByRole('button',{name:'Inspect Block 00'})
  await genesis.press('Enter')
  await expect(page.getByRole('heading',{name:'Block 00 · Genesis'})).toBeFocused()
  await press(page,'Return to step details')
  await expect(genesis).toBeFocused()
  await next(page,'Candidate')
  await expect(page.locator('.finding')).toContainText('Previous hash matches Block 03')
  await expect(page.locator('.inspect-body code').filter({hasText:digest})).toHaveCount(1)
  await next(page,'Contents')
  await expect(diagram.locator('.ledger-open-lid')).toBeVisible()
  await press(page,'Inspect Production record')
  await expect(page.locator('.inspect-body')).toContainText('Modern monitoring')
  await press(page,'Inspect Evidence store')
  await expect(page.locator('.inspect-body')).toContainText('Evidence 2411')
  await press(page,'Return to step details')
  await next(page,'SHA-256')
  await page.getByRole('button',{name:'Calculate SHA-256'}).press('Enter')
  await expect(page.getByRole('status').filter({hasText:'Fingerprint matches'})).toBeFocused()
  await page.getByLabel('Block copy').selectOption('altered')
  await press(page,'Calculate SHA-256')
  await expect(page.getByRole('status').filter({hasText:'Fingerprint mismatch'})).toBeVisible()
  const hashes=await page.locator('.finding code').allTextContents()
  expect(hashes[1]).toBe(digest)
  expect(hashes[0]).not.toBe(digest)
  await next(page,'Consensus')
  await expect(page.locator('.finding')).toContainText('3 of 4 validators applied Block 04')
  await next(page,'Append')
  await press(page,'Show recorded append')
  await expect(diagram.locator('[data-ledger-piece="4"]')).toHaveCount(1)
  await press(page,'Replay current step')
  await expect(diagram.locator('[data-ledger-piece="4"]')).toHaveCount(1)
  await next(page,'Replicas')
  await press(page,'Inspect Validator D')
  await expect(page.locator('.inspect-body')).toContainText('Block 03')
  await press(page,'Inspect Validator A')
  await expect(page.locator('.inspect-body')).toContainText('Block 04')
  await expect(page.locator('.inspect-body code')).toHaveText(digest)
  await next(page,'Trace')
  await press(page,'Look up Batch 2411')
  const traceLedger=diagram.locator('[data-ledger-piece="History"]')
  await expect(diagram.locator('[data-supply-actor=depot]')).toBeVisible()
  await expect(page.getByRole('region',{name:'Batch ID tag',exact:true})).toContainText('4 records found')
  await expect(traceLedger.locator('[data-ledger-block]')).toHaveText(['02','03','04'])
  await expect(traceLedger.locator('[data-ledger-reference="4-3"]')).toHaveCount(1)
  await expect(page.locator('.ledger-trace li')).toHaveCount(4)
  await expect(page.locator('.ledger-trace')).toContainText('Production 2411')
  expect((await diagram.boundingBox())?.height).toBe(caseBox?.height)
  await press(page,'Reset lesson')
  await expect(page.getByRole('heading',{name:'Start with the existing ledger'})).toBeVisible()
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBe(applied)
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateStorageKey)).toBe(staged)
})

test('Page 08 keeps withheld and unverified proposals outside the committed batch history',async ({page})=>{
  const proposal=(await makeConsensusSample())!
  await page.goto('/?page=7')
  await press(page,'Load classroom sample')
  await page.getByLabel('Fault scenario').selectOption('two')
  await press(page,'Send request')
  for (const [step,action] of [['Pre-Prepare','Broadcast proposal'],['Prepare','Exchange prepares'],['Commit','Exchange commits'],['Reply','Check consensus result']]) {
    await next(page,step)
    await press(page,action)
  }
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBeNull()
  const withheld=await page.evaluate(key=>sessionStorage.getItem(key),withheldResultKey)
  expect(JSON.parse(withheld!).matchingReplies).toBe(0)
  await page.getByRole('link',{name:'Open blockchain ledger'}).click()
  await press(page,'05 Consensus')
  await expect(page.locator('.finding')).toContainText('Withheld · No quorum')
  await next(page,'Append')
  await expect(page.getByRole('button',{name:'Show recorded append'})).toHaveCount(0)
  await next(page,'Replicas')
  await expect(page.locator('.kit-diagram [data-ledger-piece]')).toHaveCount(4)
  for (const id of ['A','B','C','D']) await expect(page.locator(`[data-ledger-piece=${id}]`)).toContainText('Block 03')
  await next(page,'Trace')
  await press(page,'Look up Batch 2411')
  const traceLedger=page.locator('[data-ledger-piece="History"]')
  await expect(page.getByRole('region',{name:'Batch ID tag',exact:true})).toContainText('3 records found')
  await expect(traceLedger.locator('[data-ledger-block]')).toHaveText(['01','02','03'])
  await expect(traceLedger.locator('[data-ledger-reference="4-3"]')).toHaveCount(0)
  await expect(page.locator('.ledger-trace li')).toHaveCount(3)
  await expect(page.locator('.ledger-trace')).not.toContainText('Production 2411')

  const tampered={...consensusSnapshot(simulateConsensus(proposal,'normal')),matchingReplies:1}
  await page.evaluate(({candidate,result,withheldKey,candidateKey,resultKey})=>{
    sessionStorage.removeItem(withheldKey)
    sessionStorage.setItem(candidateKey,candidate)
    sessionStorage.setItem(resultKey,result)
  },{candidate:JSON.stringify({digest:proposal.digest,body:JSON.parse(proposal.body)}),result:JSON.stringify(tampered),
    withheldKey:withheldResultKey,candidateKey:candidateStorageKey,resultKey:candidateResultKey})
  await page.reload()
  await expect(page.getByText('Source: Page 06 candidate')).toBeVisible()
  await press(page,'05 Consensus')
  await expect(page.locator('.finding')).toContainText('Awaiting Page 7 outcome')
})

test('Page 08 completes the standalone lesson by touch with reduced motion and a fixed 320 px frame',async ({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  try {
    const page=await context.newPage()
    await page.goto('/?page=8')
    const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap()
    await tap('Load classroom sample')
    await expect(page.locator('#scene-readout')).toContainText('Classroom sample')
    const diagram=page.locator('.kit-diagram')
    const height=(await diagram.boundingBox())?.height
    for (const label of ['Candidate','Contents','SHA-256','Consensus','Append','Replicas','Trace']) {
      await tap(`Next · ${label}`)
      expect((await diagram.boundingBox())?.height).toBe(height)
      await expect(diagram.locator('animateMotion')).toHaveCount(0)
    }
    await tap('Look up Batch 2411')
    await expect(page.getByText('Trace complete')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
    expect(await page.evaluate(()=>sessionStorage.length)).toBe(0)
  } finally { await context.close() }
})
