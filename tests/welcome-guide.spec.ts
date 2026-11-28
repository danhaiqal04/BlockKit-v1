import { expect, test } from '@playwright/test'

test('the home splash loads the generated blockchain mark, then opens the lesson once per tab',async ({page})=>{
  await page.goto('/')
  const welcome=page.getByRole('dialog',{name:'Proof of Halal'})
  await expect(welcome).toBeVisible()
  const mark=welcome.locator('img.blockchain-mark')
  await expect(mark).toHaveAttribute('src','./poh-blockchain.webp')
  await expect(mark).toHaveCSS('animation-name','welcome-arrive')
  await expect.poll(()=>mark.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(384)
  await expect(welcome.getByRole('progressbar')).toHaveAttribute('aria-valuenow','100')
  await expect(welcome).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'Introduction',exact:true})).toBeFocused()
  await page.reload()
  await expect(welcome).toHaveCount(0)
})

test('reduced-motion splash shows a static state and can be skipped while the image loads',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  let finishImage=()=>{}
  const pending=new Promise<void>(resolve=>{finishImage=resolve})
  await page.route('**/poh-blockchain.webp',async route=>{await pending;await route.abort()})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  const welcome=page.getByRole('dialog',{name:'Proof of Halal'})
  await expect(welcome.locator('.blockchain-mark')).toHaveCSS('animation-name','none')
  await expect(welcome.getByRole('progressbar')).toHaveAttribute('aria-valuetext','Loading')
  await page.keyboard.press('Tab')
  await expect(welcome.getByRole('button',{name:'Skip welcome'})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(welcome).toHaveCount(0)
  finishImage()
})

test('the lesson opens even when the generated logo fails to load',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.route('**/poh-blockchain.webp',route=>route.abort())
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'Introduction',exact:true})).toBeFocused()
})

test('Page 04 previews all actors and pieces and explains the protocol separately from PBFT',async ({page})=>{
  await page.goto('/?page=4')
  await expect(page.getByRole('heading',{name:'Meet the BlocKit',exact:true})).toBeVisible()
  const preview=page.locator('.guide-preview')
  const card=preview.locator('.kit-step-card')
  const library=page.getByRole('complementary',{name:'Browse the kit'})
  await expect(card).toContainText('Batch 2411 · 100 chickens')
  await page.getByRole('button',{name:'Inspect Batch ID tag',exact:true}).click()
  await expect(library.getByRole('button',{name:'Records',exact:true})).toHaveAttribute('aria-pressed','true')
  await library.getByRole('button',{name:'Companies',exact:true}).click()

  for (const [group,names] of [
    ['Companies',['Supplier','Slaughter House','Distributor']],
    ['Records',['Batch ID tag','Halal certificate','Receiving count','Evidence store','Signing wallet','Intake receipt']],
    ['Checks & ledger',['Pending tray','Contract checks','Protocol rules','Candidate block','Validator peers · PBFT','Linked ledger']],
  ] as const) {
    await library.getByRole('button',{name:group,exact:true}).click()
    await expect(library.getByRole('group',{name:group,exact:true}).getByRole('button')).toHaveCount(names.length)
    for (const label of names) {
      const choice=library.getByRole('button',{name:label,exact:true})
      await choice.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed','true')
      await expect(preview.locator('.kit-art').first()).toBeVisible()
      await expect(preview.getByRole('img')).toHaveAccessibleName(label.replace(' · PBFT','')+' preview')
    }
  }
  await library.getByRole('button',{name:'Contract checks',exact:true}).click()
  await expect(page.locator('.guide-notes dt')).toHaveCount(7)
  await library.getByRole('button',{name:'Protocol rules',exact:true}).click()
  await expect(page.locator('.guide-notes dt')).toHaveCount(10)
  await library.getByRole('button',{name:'Validator peers · PBFT',exact:true}).click()
  await expect(page.getByRole('heading',{name:'How four validators agree'})).toBeVisible()
  await expect(page.getByRole('link',{name:'Open the PBFT lesson'})).toHaveAttribute('href','?page=7')
  await page.getByRole('link',{name:'Open the full walkthrough'}).click()
  await expect(page.getByRole('heading',{name:'The POH BlocKit',exact:true})).toBeVisible()
})

test('a focused canvas zooms with Ctrl and the mouse wheel while plain scrolling keeps the scale',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/?page=4')
  const diagram=page.locator('.kit-diagram')
  await diagram.click({position:{x:26,y:70}})
  await expect(diagram).toBeFocused()
  const original=await diagram.getAttribute('viewBox')
  await page.keyboard.down('Control')
  await page.mouse.wheel(0,-100)
  await expect(diagram).not.toHaveAttribute('viewBox',original!)
  await page.mouse.wheel(0,100)
  await expect.poll(async ()=>Number((await diagram.getAttribute('viewBox'))?.split(' ')[2])).toBeCloseTo(Number(original?.split(' ')[2]))
  await page.keyboard.up('Control')
  const box=await diagram.getAttribute('viewBox')
  const defaultAllowed=await diagram.evaluate(svg=>svg.dispatchEvent(new WheelEvent('wheel',{
    bubbles:true,cancelable:true,deltaY:150,
  })))
  expect(defaultAllowed).toBe(true)
  await expect(diagram).toHaveAttribute('viewBox',box!)
})
