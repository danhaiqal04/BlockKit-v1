import { expect, test, type Page } from '@playwright/test'
import { candidateResultKey, makeConsensusSample, matchingMessageCount, replicaTip, simulateConsensus, validators, verifyConsensusCandidate } from '../src/consensus'
import { candidateStorageKey } from '../src/production'

test('PBFT prepares, commits and replies only with matching messages from distinct eligible replicas',async ()=>{
  const sample=await makeConsensusSample()
  expect(sample).not.toBeNull()
  const proposal=sample!
  const normal=simulateConsensus(proposal,'normal')
  const one=simulateConsensus(proposal,'one')
  const two=simulateConsensus(proposal,'two')
  expect(normal.packets.map(packets=>packets.length)).toEqual([1,3,9,12,4])
  expect(normal.replicas.every(peer=>peer.prepared && peer.committed)).toBe(true)
  expect(one.replicas.filter(peer=>peer.committed).map(peer=>peer.id)).toEqual(['A','B','C'])
  expect(replicaTip(proposal,one.replicas[3].committed)).toEqual({index:proposal.blockIndex-1,digest:proposal.previousHash})
  expect(one.replyCount).toBe(3)
  expect(two.replicas.every(peer=>!peer.prepared && !peer.committed)).toBe(true)
  expect(two.packets[3]).toHaveLength(0)
  expect(two.accepted).toBe(false)
  const message=normal.packets[3].find(packet=>packet.from==='B' && packet.to==='A')!
  expect(matchingMessageCount([
    message,message,{...message,from:'C',digest:'0'.repeat(64)},
    {...message,from:'D',sequence:message.sequence+1},{...message,from:'C',view:message.view+1},
    {...message,from:'C',authenticated:false},{...message,from:'C',to:'B'},
  ],'Commit','A',proposal,validators)).toBe(1)
  expect(matchingMessageCount([{...message,phase:'Prepare',from:'A',to:'B'}],'Prepare','B',proposal,validators)).toBe(0)
  expect(await verifyConsensusCandidate({digest:proposal.digest,body:{...JSON.parse(proposal.body),index:12}})).toBeNull()
})

async function act(page:Page,label:string) {
  await page.getByRole('button',{name:label,exact:true}).click()
}

async function finishRound(page:Page,replyAction='Apply and reply') {
  await act(page,'Send request')
  await act(page,'Next · Pre-Prepare')
  await act(page,'Broadcast proposal')
  await act(page,'Next · Prepare')
  await act(page,'Exchange prepares')
  await act(page,'Next · Commit')
  await act(page,'Exchange commits')
  await act(page,'Next · Reply')
  await act(page,replyAction)
}

test('Page 07 receives the staged candidate, inspects messages, and applies each local copy once',async ({page})=>{
  const proposal=(await makeConsensusSample())!
  await page.addInitScript(({key,saved})=>sessionStorage.setItem(key,saved),{
    key:candidateStorageKey,saved:JSON.stringify({digest:proposal.digest,body:JSON.parse(proposal.body)}),
  })
  await page.goto('/?page=6')
  await page.getByRole('link',{name:/07 PBFT consensus/i}).click()
  await expect(page.getByRole('heading',{name:'PBFT Consensus',exact:true})).toBeVisible()
  await expect(page.getByText('Candidate details · Page 6 handoff')).toBeVisible()
  const diagram=page.locator('.kit-diagram')
  const size=await diagram.boundingBox()
  const frame=page.locator('.kit-card-frame')
  const timelineTop=(await page.locator('.timeline').boundingBox())!.y
  await act(page,'Send request')
  await expect(diagram.locator('.consensus-route')).toHaveCount(1)
  await page.getByText('Message log · 1 message',{exact:true}).click()
  await act(page,'Slaughter House → Validator A')
  await expect(page.getByRole('heading',{name:'Request message'})).toBeFocused()
  await expect(page.locator('.inspect-body code')).toHaveText(proposal.digest)
  await act(page,'Return to step details')
  await expect(page.getByText('Message log · 1 message',{exact:true})).toBeFocused()
  await act(page,'Next · Pre-Prepare')
  await act(page,'Broadcast proposal')
  await expect(diagram.locator('.consensus-route')).toHaveCount(3)
  await act(page,'Next · Prepare')
  await expect(frame).toHaveAttribute('data-card-corner','upper-right')
  expect((await frame.boundingBox())!.height).toBe(size?.height)
  expect((await page.locator('.timeline').boundingBox())!.y).toBe(timelineTop)
  await act(page,'Exchange prepares')
  await expect(page.locator('#scene-readout')).toContainText('Prepare quorum reached')
  await act(page,'Next · Commit')
  await act(page,'Exchange commits')
  await expect(page.locator('#scene-readout')).toContainText('Commit quorum reached')
  await expect(page.getByRole('region',{name:'Commit messages',exact:true})).toContainText('Commit quorum reached')
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBeNull()
  await act(page,'Next · Reply')
  await expect(frame).toHaveAttribute('data-card-corner','upper-right')
  expect((await page.locator('.timeline').boundingBox())!.y).toBe(timelineTop)
  await page.getByRole('button',{name:'Apply and reply',exact:true}).press('Enter')
  await expect(page.locator('#scene-readout')).toContainText('Reply accepted')
  await expect(page.locator('.consensus-result')).toBeFocused()
  await expect(page.locator('.consensus-result')).toContainText('4 of 4 validators applied Block 4')
  await expect(page.getByText('Walkthrough complete')).toBeVisible()
  const result=await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)
  expect(JSON.parse(result!).replicas.filter((peer:{applied:boolean})=>peer.applied)).toHaveLength(4)
  expect(JSON.parse(result!).replicas.map((peer:{tip:{digest:string}})=>peer.tip.digest)).toEqual(Array(4).fill(proposal.digest))
  await act(page,'Replay current step')
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBe(result)
  const after=await diagram.boundingBox()
  expect(after?.width).toBe(size?.width)
  expect(after?.height).toBe(size?.height)
  await act(page,'Zoom in')
  await expect(frame).toHaveAttribute('data-card-corner','upper-right')
  expect((await frame.boundingBox())!.height).toBe(size?.height)
  await act(page,'Reset view')
  await act(page,'Previous walkthrough step')
  await act(page,'Next · Reply')
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBe(result)
  await page.getByRole('button',{name:'Run another scenario'}).press('Enter')
  await expect(page.getByRole('heading',{name:'Send the production request'})).toBeFocused()
  await expect(page.getByRole('button',{name:'Send request',exact:true})).toBeEnabled()
  await expect(page.getByRole('button',{name:'Next · Pre-Prepare'})).toBeDisabled()
  await expect(page.getByText('Walkthrough complete')).toHaveCount(0)
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBeNull()
})

test('Page 07 shows three replies with one silent validator and withholds the block with two',async ({page})=>{
  await page.goto('/?page=7')
  await expect(page.getByText('Candidate needed',{exact:true})).toBeVisible()
  await act(page,'Load classroom sample')
  await page.getByLabel('Fault scenario').selectOption('one')
  await finishRound(page)
  await expect(page.getByText('3 matching replies received.',{exact:false})).toBeVisible()
  await expect(page.locator('.consensus-result')).toContainText('3 of 4 validators applied Block 4')
  await expect(page.locator('[data-station=D]')).toContainText('Withheld · Unchanged')
  await act(page,'Reset lesson')
  await page.getByLabel('Fault scenario').selectOption('two')
  await finishRound(page,'Check consensus result')
  await expect(page.locator('#scene-readout')).toContainText('Block withheld')
  await expect(page.getByRole('region',{name:'Validator replies',exact:true})).toContainText('Block withheld')
  await expect(page.locator('#scene-readout')).toContainText('No replica replies')
  await expect(page.locator('.consensus-result')).toContainText('All four classroom ledger copies remain unchanged')
  await expect(page.getByText('Walkthrough complete')).toBeVisible()
  await expect(page.getByText('Message log · 0 messages',{exact:true})).toBeVisible()
  expect(await page.evaluate(key=>sessionStorage.getItem(key),candidateResultKey)).toBeNull()
})

test('Page 07 rejects a damaged handoff and keeps all five touch steps inside the fixed frame',async ({browser,baseURL})=>{
  const phone=await browser.newContext({baseURL,viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  try {
    const page=await phone.newPage()
    await page.addInitScript(key=>sessionStorage.setItem(key,'malformed'),candidateStorageKey)
    await page.goto('/?page=7')
    await expect(page.getByText('Candidate verification failed',{exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Load classroom sample'}).tap()
    await page.getByRole('button',{name:'Send request'}).tap()
    const diagram=page.locator('.kit-diagram')
    const height=await diagram.evaluate(svg=>svg.getBoundingClientRect().height)
    const frame=page.locator('.kit-card-frame')
    const phases=[['Pre-Prepare','Broadcast proposal'],['Prepare','Exchange prepares'],['Commit','Exchange commits'],['Reply','Apply and reply']]
    for (const [phase,action] of phases) {
      await page.getByRole('button',{name:`Next · ${phase}`,exact:true}).tap()
      expect((await frame.boundingBox())!.height).toBe(height)
      if (phase==='Prepare' || phase==='Reply') await expect(frame).toHaveAttribute('data-card-corner','upper-right')
      await page.getByRole('button',{name:action,exact:true}).tap()
      expect(await diagram.evaluate(svg=>svg.getBoundingClientRect().height)).toBe(height)
      await expect(diagram.locator('animateMotion')).toHaveCount(0)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
    await expect(diagram.locator('[data-station=A]')).toContainText('Applied')
    await page.getByRole('button',{name:'Run another scenario'}).tap()
    await expect(page.getByLabel('Fault scenario')).toBeVisible()
  } finally {
    await phone.close()
  }
})
