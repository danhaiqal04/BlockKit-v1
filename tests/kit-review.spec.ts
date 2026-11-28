import { expect, test, type Page } from '@playwright/test'
import { linkPath } from '../src/diagramRoutes'
import { caseStudy, kit, kitHistory, kitIds, kitSteps, kitSnapshot } from '../src/kit'
import { STEP_MS } from '../src/useLessonPlayer'

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
const heading=(page:Page,name:string)=>page.getByRole('heading',{name,exact:true})
const diagram=(page:Page)=>page.locator('.kit-diagram')
const current=(page:Page)=>page.locator('.timeline [aria-current=step]')
const route='/?page=5'
const focusedPieces:Partial<Record<number,string[]>> = {
  5:['M06','M07','M09','M08'],
  6:['M08','M10'],
  7:['M10'],
}

test('connectors use straight segments and circular quarter turns',()=>{
  expect(linkPath([[0,0],[30,15]])).toBe('M0 0 L30 15')
  expect(linkPath([[0,0],[45,0],[45,30],[60,30]])).toBe('M0 0 L36 0 A9 9 0 0 1 45 9 L45 24 A6 6 0 0 0 51 30 L60 30')
})

test('the illustrated review opens from the library, a direct link and browser history',async ({page})=>{
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/?page=1')
  await page.getByRole('link',{name:/05 Overall Digital BlocKit/}).click()
  await expect(heading(page,'The POH BlocKit')).toBeVisible()
  await expect(diagram(page)).toHaveAccessibleName('Label the batch · '+kit.M01.label)
  await expect(diagram(page)).toHaveAccessibleDescription(/Supplier\. Batch 2411, 100 chickens\./)
  await expect(page.getByRole('link',{name:caseStudy.company})).toHaveAttribute('href',caseStudy.source)
  const walkthrough=page.getByRole('complementary',{name:'Walkthrough'})
  const actions=walkthrough.getByRole('list').getByRole('listitem')
  await expect(actions).toHaveCount(2)
  await expect(actions.first()).toHaveText(/Supplier \(Company A\).*Batch ID tag.*100 chickens.*Batch 2411/)
  await expect(actions.last()).toHaveText(/Slaughter House \(Company B\).*from the Supplier/)
  await expect(page.getByText('Classroom simulation · Sample records')).toBeVisible()
  await expect(page.locator('nav [aria-current=page]')).toContainText('05')
  await expect(page.locator('.module:disabled')).toHaveCount(0)
  await expect(page.locator('.timeline ol button')).toHaveCount(8)
  await page.reload()
  await expect(diagram(page)).toBeVisible()
  await page.goBack()
  await expect(heading(page,'Introduction')).toBeVisible()
  await page.getByRole('link',{name:'Preview BlocKit'}).click()
  await expect(heading(page,'Meet the BlocKit')).toBeVisible()
  await page.getByRole('link',{name:'Open the full walkthrough'}).click()
  await expect(heading(page,'BlocKit overview')).toBeVisible()
  expect(errors).toEqual([])
})

test('all twelve illustrated pieces can be inspected by pointer and keyboard in Full kit',async ({page})=>{
  await page.goto(route)
  const stageHeight=await diagram(page).evaluate(svg=>svg.getBoundingClientRect().height)
  await button(page,'Full kit').click()
  await expect(diagram(page)).toHaveAccessibleName('Complete POH kit with twelve pieces')
  await expect(diagram(page).locator('.kit-company-name')).toHaveText(['Supplier','Slaughter House','Distributor'])
  await expect(diagram(page).locator('.kit-company-caption')).toHaveText('Looks up Batch 2411')
  await expect.poll(()=>diagram(page).evaluate((svg:SVGSVGElement)=>svg.viewBox.baseVal.height)).toBeCloseTo(714*1.14)
  expect(await diagram(page).evaluate(svg=>svg.getBoundingClientRect().height)).toBe(stageHeight)
  await expect(page.getByRole('region',{name:'Components in this step'})).toHaveCount(0)
  await expect(page.locator('.kit-node[role=button]')).toHaveCount(12)
  for (const id of kitIds) {
    const piece=button(page,'Inspect '+kit[id].label)
    await piece.focus()
    await page.keyboard.press(id==='M03' ? 'Space' : 'Enter')
    await expect(heading(page,kit[id].label)).toBeFocused()
    await expect(page.locator('.lesson-note')).toContainText(kit[id].handling)
    await button(page,'Back to kit').click()
    await expect(piece).toBeFocused()
    await expect(current(page)).toHaveText(/01Batch/)
  }
  await button(page,'Inspect Halal certificate').click()
  await expect(heading(page,'Halal certificate')).toBeVisible()
})

test('the opening illustration zooms and resets with a fixed view',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(route)
  const image=diagram(page)
  await expect(image.locator('.kit-node')).toHaveCount(1)
  await expect(image.locator('.kit-link')).toHaveCount(0)
  await expect(image.locator('[data-piece=M01] [data-supply-actor=farm]')).toBeVisible()
  const tag=page.getByRole('region',{name:'Batch ID tag',exact:true})
  await expect(tag).toContainText('Batch 2411 · 100 chickens')
  await expect(tag.locator('svg .kit-art')).toContainText(/BATCH\s*2411/)
  await expect(image.locator('.kit-art')).not.toContainText(/BATCH\s*2411/)
  await expect(page.locator('#scene-readout')).toContainText('100 chickens')
  const home=await image.getAttribute('viewBox')
  await button(page,'Zoom in').click()
  await expect(image).not.toHaveAttribute('viewBox',home!)
  await button(page,'Reset view').click()
  await expect(image).toHaveAttribute('viewBox',home!)
  await image.focus()
  await page.keyboard.press('+')
  await expect(image).not.toHaveAttribute('viewBox',home!)
  await page.keyboard.press('r')
  await expect(image).toHaveAttribute('viewBox',home!)
  const bounds=(await image.boundingBox())!
  await page.mouse.move(bounds.x+60,bounds.y+50)
  await page.mouse.down()
  await page.mouse.move(bounds.x+160,bounds.y+100,{steps:5})
  await page.mouse.up()
  await expect(image).toHaveAttribute('viewBox',home!)
})

test('visible pieces and connections persist while new ones draw in',async ({page})=>{
  await page.goto(route)
  const openingFrame=await diagram(page).getAttribute('viewBox')
  const tag=await diagram(page).locator('[data-piece=M01]').elementHandle()
  await button(page,'Next · Evidence').click()
  await expect(diagram(page)).not.toHaveAttribute('viewBox',openingFrame!)
  await expect(diagram(page)).toHaveAttribute('data-angled','true')
  expect(await tag!.evaluate(node=>node.isConnected)).toBe(true)
  await expect(diagram(page).locator('[data-piece=M03] .kit-art')).toContainText('CERTIFICATE')
  const arriving=diagram(page).locator('[data-piece=M11] .kit-node-arrival')
  await expect(arriving.locator('[data-supply-actor=plant]')).toBeVisible()
  await expect(arriving.locator('.kit-count-note')).toHaveText('100 received')
  const countCard=page.getByRole('region',{name:'Receiving count',exact:true})
  await expect(countCard.locator('svg .kit-art')).toContainText(caseStudy.batch.toUpperCase())
  await expect(page.getByRole('region',{name:'Batch ID tag',exact:true})).toHaveCount(0)
  await expect(arriving).toHaveCSS('animation-name','kit-arrival')
  const newArrow=diagram(page).locator('[data-from=M01][data-to=M11] .kit-link-stroke')
  await expect(diagram(page).locator('[data-from=M01][data-to=M11] .kit-link-label')).toHaveText('Delivery')
  await expect(diagram(page).locator('[data-company="Slaughter House"] .kit-company-arrival')).toHaveCSS('animation-name','kit-arrival')
  await expect(newArrow).toHaveCSS('animation-name','kit-connect')
  await expect.poll(()=>newArrow.evaluate(element=>getComputedStyle(element).strokeDashoffset)).toBe('0px')
  const scope=page.getByRole('region',{name:'Certificate scope'})
  await expect(scope).toContainText(caseStudy.certificate.site)
  await expect(scope).toContainText(caseStudy.certificate.activity)
  await expect(scope).toContainText(caseStudy.certificate.validity)
  await expect(page.locator('.kit-step-actions')).toContainText('The Halal certificate is linked to the receipt in Step 3, Sign.')
  const existingArrow=await newArrow.elementHandle()
  const trail=await newArrow.getAttribute('d')
  const priorPositions=await diagram(page).locator('.kit-node').evaluateAll(
    nodes=>Object.fromEntries(nodes.map(node=>[node.getAttribute('data-piece'),node.getAttribute('style')])),
  )
  await button(page,'Next · Sign').click()
  expect(await tag!.evaluate(node=>node.isConnected)).toBe(true)
  expect(await existingArrow!.evaluate(node=>node.isConnected)).toBe(true)
  await expect(newArrow).toHaveAttribute('d',trail!)
  for (const [id,style] of Object.entries(priorPositions)) {
    await expect(diagram(page).locator(`[data-piece=${id}]`)).toHaveAttribute('style',style!)
  }
  for (const link of await diagram(page).locator('.kit-link[data-active=true] .kit-link-stroke').all()) {
    expect(await link.evaluate((path:SVGPathElement)=>{
      const a=path.getPointAtLength(0), b=path.getPointAtLength(path.getTotalLength())
      return Math.abs((b.y-a.y)/(b.x-a.x))
    })).toBeCloseTo(.5)
  }
  await expect(diagram(page).locator('[data-from=M01][data-to=M11]')).toHaveAttribute('data-active','false')
  await expect(diagram(page).locator('[data-from=M02][data-to=M04] .kit-link-label')).toHaveText('Signature')
  const allAligned=await diagram(page).locator('.kit-link-label').evaluateAll(labels=>labels.every(label=>{
    const line=label.parentElement?.querySelector<SVGPathElement>('.kit-link-stroke')
    const matrix=(label as SVGTextElement).transform.baseVal.consolidate()?.matrix
    if (!line || !matrix || matrix.a<=0) return false
    const start=line.getPointAtLength(0), end=line.getPointAtLength(line.getTotalLength())
    return Math.abs(matrix.b/matrix.a-(end.y-start.y)/(end.x-start.x))<.001
  }))
  expect(allAligned).toBe(true)
  await expect(scope).toHaveCount(0)
  const signature=await diagram(page).locator('[data-from=M02][data-to=M04] .kit-link-stroke').getAttribute('d')
  await button(page,'Next · Queue').click()
  await expect(diagram(page).locator('[data-from=M02][data-to=M04] .kit-link-stroke')).toHaveAttribute('d',signature!)
  await expect(diagram(page).locator('[data-from=M04][data-to=M05][data-active=true]')).toHaveCount(1)
  await button(page,'Previous walkthrough step').click()
  const tray=diagram(page).locator('[data-piece=M05]')
  await expect(tray).toHaveAttribute('data-leaving','true')
  await expect(diagram(page).locator('[data-from=M04][data-to=M05]')).toHaveAttribute('data-leaving','true')
  await expect(tray).toHaveAttribute('aria-hidden','true')
  expect(await tag!.evaluate(node=>node.isConnected)).toBe(true)
  await expect(tray).toHaveCount(0)
  await button(page,'Next · Queue').focus()
  await page.keyboard.press('Enter')
  await expect(tray.locator('.kit-node-arrival')).toHaveCSS('animation-name','kit-arrival')
})

test('all eight steps retain the built diagram and highlight the current receipt flow',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(route)
  const image=diagram(page)
  const stageHeight=await image.evaluate(svg=>svg.getBoundingClientRect().height)
  let priorGeometry: Record<string,string>={}
  for (const [index,step] of kitSteps.entries()) {
    await expect(heading(page,step.title)).toBeVisible()
    await expect(page.locator('.kit-step-actions li')).toHaveText(step.actions.map(([label,detail])=>label+' '+detail))
    await expect(page.locator('.kit-step-actions li strong')).toHaveText(step.actions.map(([label])=>label))
    const components=page.getByRole('region',{name:'Components in this step'})
    await expect(components.locator('dt')).toHaveText(step.pieces.map(id=>kit[id].label))
    await expect(components.locator('dd')).toHaveText(step.components.map(([,description])=>description))
    await expect(image.locator('.kit-company-name')).toHaveText(
      index===0 ? ['Supplier'] : index===7 ? ['Supplier','Slaughter House','Distributor'] : ['Supplier','Slaughter House'],
    )
    await expect(image.locator('.kit-company-caption')).toHaveCount(index===7 ? 1 : 0)
    const shown=kitHistory[index]
    expect(await image.evaluate(svg=>svg.getBoundingClientRect().height)).toBe(stageHeight)
    await expect.poll(async()=> (await image.locator('.kit-node-label text').allTextContents()).sort())
      .toEqual(shown.pieces.filter(id=>id!=='M01' && id!=='M11').map(id=>kit[id].label).sort())
    await expect(image.locator('.kit-link')).toHaveCount(shown.links.length)
    await expect(image.locator('.kit-link[data-active=true]')).toHaveCount(step.links.length)
    const geometry=await image.locator('.kit-node,.kit-link-stroke').evaluateAll(elements=>Object.fromEntries(elements.map(element=>{
      const edge=element.closest('.kit-link')
      return edge ? [edge.getAttribute('data-from')+'-'+edge.getAttribute('data-to'),element.getAttribute('d')!] :
        [element.getAttribute('data-piece')!,element.getAttribute('style')!]
    })))
    expect(geometry).toMatchObject(priorGeometry)
    priorGeometry=geometry
    for(const [from,to] of step.links) await expect(image.locator(`[data-from=${from}][data-to=${to}][data-active=true]`)).toHaveCount(1)
    await expect(image.locator('.kit-peer-line[marker-start][marker-end]')).toHaveCount(index===5?6:0)
    await assertDiagramClear(page,shown.pieces.length,focusedPieces[index])
    await expect(page.locator('.kit-readout strong')).toHaveText(index<6?'Receipt pending':'Receipt recorded')
    await expect(page.locator('main')).not.toContainText(/\bDEMO\b|CHK-001|SLH-001/i)
    if (index<7) await button(page,'Next · '+kitSteps[index+1].label).click()
  }
  await expect(button(page,'Next step')).toBeDisabled()
  const ledger=image.locator('[data-piece=M10]')
  await expect(ledger.locator('[data-ledger-block]')).toHaveText(['01','02','03'])
  await expect(ledger.locator('[data-ledger-reference="2-1"]')).toHaveCount(1)
  await expect(ledger.locator('[data-ledger-reference="3-2"]')).toHaveCount(1)
  const trace=image.locator('[data-from=M10][data-to=M01]')
  await expect(trace.locator('.kit-link-label')).toHaveText('Trace to Supplier')
  await expect(trace.locator('.kit-link-stroke')).toHaveAttribute('d',/ A\d/)
  const endpointGap=await trace.locator('.kit-link-tip').evaluate((path:SVGPathElement)=>{
    const endpoint=path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!)
    const farm=path.closest('svg')!.querySelector('[data-supply-actor=farm]')!.getBoundingClientRect()
    return endpoint.y>farm.top && endpoint.y<farm.bottom ? farm.left-endpoint.x : Infinity
  })
  expect(endpointGap).toBeGreaterThanOrEqual(0)
  expect(endpointGap).toBeLessThan(20)
  await expect(image.locator('.kit-company-caption')).toHaveText('Looks up Batch 2411')
  await expect(image.locator('[data-company="Distributor"] .kit-company-arrival')).toHaveCSS('animation-name','none')
  await button(page,'Previous walkthrough step').click()
  await expect(image.locator('.kit-company-name')).toHaveText(['Supplier','Slaughter House'])
  await expect(image.locator('.kit-company-caption')).toHaveCount(0)
  await expect(image.locator('[data-leaving=true]')).toHaveCount(0)
  await button(page,'Next · Trace').click()
  await button(page,'Start again').click()
  await expect(heading(page,kitSteps[0].title)).toBeVisible()
  await button(page,'05 Propose').focus()
  await page.keyboard.press('Enter')
  await expect(heading(page,kitSteps[4].title)).toBeVisible()
  await button(page,'Previous walkthrough step').click()
  await expect(heading(page,kitSteps[3].title)).toBeVisible()
  await expect(image.locator('.kit-node')).toHaveCount(7)
  expect(kitSteps.map((_,i)=>kitSnapshot(i).candidate)).toEqual([false,false,false,false,true,true,false,false])
  expect(kitSteps.map((_,i)=>kitSnapshot(i).queued)).toEqual([false,false,false,true,false,false,false,false])
})

test('playback animates packets, respects reduced motion and can replay without advancing',async ({page})=>{
  await page.goto(route)
  await button(page,'06 Agree').click()
  await button(page,'Play lesson').click()
  const packet=diagram(page).locator('.kit-link-packet')
  await expect(packet).toBeAttached()
  const at=await packet.evaluate(node=>node.getCTM()?.e)
  await expect.poll(()=>packet.evaluate(node=>node.getCTM()?.e)).not.toBe(at)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(packet).toHaveCount(0)
  await expect(diagram(page).locator('.kit-link[data-active=true] .kit-link-stroke')).toHaveCSS('animation-name','none')
  await button(page,'Full kit').click()
  await page.getByLabel('Find a piece').selectOption('M08')
  await expect(heading(page,'Validator peers')).toBeVisible()
  await expect(button(page,'Play lesson')).toBeVisible()
  await button(page,'Back to kit').click()
  await button(page,'Return to walkthrough').click()
  await page.clock.install()
  await button(page,'Replay current step').click()
  await page.clock.fastForward(STEP_MS+100)
  await expect(current(page)).toHaveText(/06Agree/)
  await button(page,'Play lesson').click()
  await expect(current(page)).toHaveText(/07Append/)
  await page.clock.fastForward(STEP_MS+100)
  await expect(current(page)).toHaveText(/08Trace/)
  await page.clock.fastForward(STEP_MS+100)
  await expect(page.locator('.playback [role=status]')).toHaveText('Step finished')
  await button(page,'Reset lesson').click()
  await expect(current(page)).toHaveText(/01Batch/)
})

test('late walkthrough steps follow the active area and allow exploring the earlier board',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(route)
  const image=diagram(page)
  await button(page,'05 Propose').click()
  const propose=await image.getAttribute('viewBox')
  await expect(image).toHaveAttribute('data-pannable','false')
  await button(page,'06 Agree').click()
  await expect(image).toHaveAttribute('data-pannable','true')
  await expect(image).toHaveAccessibleDescription(/arrow keys to pan/)
  const agree=await image.getAttribute('viewBox')
  const height=await image.evaluate((svg:SVGSVGElement)=>svg.viewBox.baseVal.height)
  const flock=image.locator('[data-piece=M01] [data-supply-actor=farm]')
  const earlierPiece=image.locator('[data-piece=M01]')
  await expect(earlierPiece).toHaveCSS('opacity','0.34')
  await expect(flock).not.toBeInViewport()
  await image.scrollIntoViewIfNeeded()
  const bounds=(await image.boundingBox())!
  await page.mouse.move(bounds.x+40,bounds.y+55)
  await page.mouse.down()
  await page.mouse.move(bounds.x+250,bounds.y+260,{steps:6})
  await expect(image).toHaveAttribute('data-dragging','true')
  await page.mouse.up()
  await expect(image).toHaveAttribute('data-dragging','false')
  await expect(image).not.toHaveAttribute('viewBox',agree!)
  await expect(flock).toBeInViewport({ratio:.9})
  await expect(earlierPiece).toHaveCSS('opacity','1')
  await button(page,'Reset view').click()
  await expect(image).toHaveAttribute('viewBox',agree!)
  await image.focus()
  await page.keyboard.press('ArrowDown')
  await expect(image).not.toHaveAttribute('viewBox',agree!)
  await button(page,'07 Append').click()
  const append=await image.getAttribute('viewBox')
  await button(page,'08 Trace').click()
  await expect(image).not.toHaveAttribute('viewBox',append!)
  await button(page,'Full kit').click()
  expect(await image.evaluate((svg:SVGSVGElement)=>svg.viewBox.baseVal.height)).toBeGreaterThan(height)
  await expect(flock).toBeInViewport({ratio:.9})
  await button(page,'06 Agree').click()
  await expect(image).toHaveAttribute('viewBox',agree!)
  await button(page,'Previous walkthrough step').click()
  await expect(image).toHaveAttribute('viewBox',propose!)
})

test('Page 05 renders its SVG and certificate scope with WebGL blocked',async ({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]) {
      return type.includes('webgl') ? null : Reflect.apply(get,this,[type,...args])
    } as typeof get
  })
  await page.goto(route)
  await expect(diagram(page)).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await button(page,'Next · Evidence').click()
  await expect(page.getByRole('region',{name:'Certificate scope'})).toBeVisible()
  await button(page,'Full kit').click()
  await expect(diagram(page).locator('[role=button]')).toHaveCount(12)
})

test('phone touch navigation and labels fit every scene at 320 and 390 px',async ({browser,baseURL})=>{
  const phone=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  try {
    const page=await phone.newPage()
    for(const width of [320,390]) {
      await page.setViewportSize({width,height:844})
      await page.goto(route)
      const stageHeight=await diagram(page).evaluate(svg=>svg.getBoundingClientRect().height)
      for(const [index,step] of kitSteps.entries()) {
        await expect(heading(page,step.title)).toBeVisible()
        expect(await diagram(page).evaluate(svg=>svg.getBoundingClientRect().height)).toBe(stageHeight)
        await assertDiagramClear(page,kitHistory[index].pieces.length,focusedPieces[index])
        if(index>0) await expect(diagram(page).locator('[data-current=true]')).toBeInViewport({ratio:.9})
        if(index===7) await expect(diagram(page).locator('[data-current=true]')).toHaveAttribute('data-company','Distributor')
        if (index<7) await button(page,'Next · '+kitSteps[index+1].label).tap()
      }
      if (width===390) {
        const image=diagram(page)
        const home=await image.getAttribute('viewBox')
        await image.scrollIntoViewIfNeeded()
        const bounds=(await image.boundingBox())!
        const x=Math.round(bounds.x+30), y=Math.round(bounds.y+110)
        const touch=await phone.newCDPSession(page)
        await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
        await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+55,y:y+85}]})
        await expect(image).toHaveAttribute('data-dragging','true')
        // Leave time for Chromium to process the drag before releasing the contact.
        await page.waitForTimeout(80)
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await expect(image).not.toHaveAttribute('viewBox',home!)
        await button(page,'Reset view').tap()
        await expect(image).toHaveAttribute('viewBox',home!)
        await touch.detach()
      }
      await button(page,'Full kit').tap()
      await assertDiagramClear(page,12)
      await button(page,'Inspect Halal certificate').tap()
      await expect(heading(page,'Halal certificate')).toBeVisible()
    }
  } finally {
    await phone.close()
  }
})

async function assertDiagramClear(page:Page,count:number,focus?:string[]) {
  await expect.poll(()=>diagram(page).evaluate((svg,{count,focus})=>{
    const view=svg.getBoundingClientRect()
    const labels=[...svg.querySelectorAll('.kit-node-label rect')].map(label=>label.getBoundingClientRect())
    const companies=[...svg.querySelectorAll('.kit-company rect')].map(label=>label.getBoundingClientRect())
    const countNotes=[...svg.querySelectorAll('.kit-count-note rect')].map(label=>label.getBoundingClientRect())
    const angled=svg.getAttribute('data-angled')==='true'
    const artwork=angled ? [...svg.querySelectorAll('.kit-art')].map(node=>node.getBoundingClientRect()) : []
    const captionElements=angled ? [...svg.querySelectorAll<SVGTextElement>('.kit-link-label')] : []
    const captionBoxes=captionElements.map(node=>({bounds:node.getBBox(),inverse:node.getScreenCTM()!.inverse()}))
    const card=svg.closest('.kit-review-frame')?.querySelector('.kit-step-card')?.getBoundingClientRect()
    const obstacles=[...labels,...companies,...countNotes,...artwork,...captionElements.map(node=>node.getBoundingClientRect())]
    const lineObstacles=[...labels,...companies,...countNotes,...artwork,...(card && card.top<view.bottom ? [card] : [])]
    const framed=focus ? [...svg.querySelectorAll(focus.map(id=>`[data-piece=${id}] .kit-node-label rect,[data-piece=${id}] .kit-art`).join(','))]
      .map(element=>element.getBoundingClientRect()) : obstacles
    const apart=(a:DOMRect,b:DOMRect)=>a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top
    const context=`step ${svg.getAttribute('data-step')} at ${innerWidth}px`
    const buildings=svg.querySelectorAll('.kit-node [data-supply-actor]').length
    if(labels.length+buildings!==count || document.documentElement.scrollWidth>innerWidth) return `Unexpected labels or overflow, ${context}`
    if(framed.some(label=>label.left<view.left || label.right>view.right || label.top<view.top || label.bottom>view.bottom)) return `Clipped artwork or label, ${context}`
    if(obstacles.some((a,i)=>obstacles.slice(i+1).some(b=>!apart(a,b)))) return `Overlapping artwork or label, ${context}`
    if(card && obstacles.some(item=>!apart(card,item))) return `Card overlaps the board, ${context}`
    const store=svg.querySelector('[data-piece=M12]')
    if (angled && store) {
      const name=store?.querySelector('.kit-node-label')?.getBoundingClientRect()
      const art=store?.querySelector('.kit-art')?.getBoundingClientRect()
      if (!name || !art || name.bottom>=art.top) return `Store name not above artwork, ${context}`
    }
    const certificate=svg.querySelector('[data-piece=M03]')
    if (certificate) {
      const name=certificate.querySelector('.kit-node-label rect')!.getBoundingClientRect()
      const art=certificate.querySelector('.kit-art')!.getBoundingClientRect()
      if (Math.abs((name.left+name.right-art.left-art.right)/2)>2) return `Certificate name is off center, ${context}`
    }
    const receipt=svg.querySelector('[data-piece=M04]')
    if (receipt && receipt.querySelector('.kit-node-label')!.getBoundingClientRect().bottom>=receipt.querySelector('.kit-art')!.getBoundingClientRect().top) {
      return `Receipt name not above artwork, ${context}`
    }
    const checks=svg.querySelector('[data-piece=M06]')
    if (checks && checks.querySelectorAll('.kit-node-label tspan').length!==2) return `Contract checks name is not stacked, ${context}`
    const distributor=svg.querySelector('[data-company="Distributor"] rect')?.getBoundingClientRect()
    const ledger=svg.querySelector('[data-piece=M10] .kit-art')?.getBoundingClientRect()
    if (distributor && ledger && (distributor.bottom>=ledger.top || Math.abs((distributor.left+distributor.right-ledger.left-ledger.right)/2)>2)) {
      return `Distributor name is not centered above the ledger, ${context}`
    }
    for (const line of svg.querySelectorAll<SVGPathElement>('.kit-link-stroke')) {
      const matrix=line.getScreenCTM()
      if (!matrix) return `Missing arrow geometry, ${context}`
      for (let distance=0;distance<=line.getTotalLength();distance+=3) {
        const point=line.getPointAtLength(distance).matrixTransform(matrix)
        const {x,y}=point
        if (!focus && (x<view.left || x>view.right || y<view.top || y>view.bottom)) return `Clipped arrow, ${context}`
        if (lineObstacles.some(label=>x>label.left+1 && x<label.right-1 && y>label.top+1 && y<label.bottom-1)) return `Arrow crosses artwork or name, ${context}`
        if (captionBoxes.some(({bounds,inverse})=>{
          const local=point.matrixTransform(inverse)
          return local.x>=bounds.x && local.x<=bounds.x+bounds.width && local.y>=bounds.y && local.y<=bounds.y+bounds.height
        })) return `Arrow crosses caption, ${context}`
      }
    }
    return 'clear'
  },{count,focus})).toBe('clear')
}
