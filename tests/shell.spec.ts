import { expect, test } from '@playwright/test'

const headings=[
  'Introduction','Halal Poultry Supply Chain','Traditional vs Modern','Meet the BlocKit','The POH BlocKit',
  'Transaction & Smart Contract','PBFT Consensus','Blockchain Ledger','Contract Failure & Fraud',
]

test('the module library opens all nine pages and marks the active route',async ({page})=>{
  page.on('pageerror',error=>{throw error})
  await page.goto('/?page=1')
  const nav=page.getByRole('navigation',{name:'Modules'})
  await expect(nav.locator('.module')).toHaveCount(headings.length)
  await expect(nav.locator('.module:disabled')).toHaveCount(0)
  for (const [index,title] of headings.entries()) {
    const number=String(index+1).padStart(2,'0')
    await nav.locator('.module').nth(index).click()
    await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible()
    await expect(nav.locator('[aria-current=page]')).toContainText(number)
  }
})

test('the new tabletop can be reached and zoomed with the keyboard',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/?page=1')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link',{name:'Skip to lesson'})).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('h1')).toBeFocused()
  const board=page.locator('.kit-diagram')
  await expect(board).toHaveAttribute('viewBox',/ /)
  const initial=await board.getAttribute('viewBox')
  await board.press('+')
  await expect(board).not.toHaveAttribute('viewBox',initial!)
  await board.press('r')
  await expect(board).toHaveAttribute('viewBox',initial!)
})

test('desktop lessons keep the diagram, timeline and step controls in one viewport',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const [width,height] of [[1534,782],[1366,768],[1024,768]]) {
    await page.setViewportSize({width,height})
    for (const index of [1,4,5,7,9]) {
      await page.goto('/?page='+index)
      await expect(page.locator('.kit-diagram')).toBeVisible()
      expect(await page.evaluate(()=>document.scrollingElement!.scrollHeight)).toBe(height)
      const controls=page.locator(index===4 ? '.guide-continue' : '.timeline')
      await expect(controls).toBeInViewport({ratio:1})
      if (index===4) {
        const preview=page.getByRole('region',{name:'Component preview'})
        expect(await preview.evaluate(panel=>panel.scrollHeight-panel.clientHeight)).toBe(0)
        expect((await preview.locator('.kit-diagram').boundingBox())!.height).toBeGreaterThan(height/2)
        await expect(preview.getByRole('button',{name:'Inspect Batch ID tag'})).toBeInViewport({ratio:1})
      } else await expect(page.locator('.review-turn')).toBeInViewport({ratio:1})
    }
  }
})

test('Pages 06–09 keep detail cards clear of the full-size diagrams',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const [width,height] of [[1440,900],[390,844]]) {
    await page.setViewportSize({width,height})
    await page.goto('/?page=5')
    const board=page.locator('.kit-diagram')
    await expect(board).toHaveAttribute('viewBox',/ /)
    const standardHeight=(await board.boundingBox())!.height
    for (const [index,title] of [[6,'Transaction flow'],[7,'Consensus flow'],[8,'Ledger history'],[9,'Failure simulation']] as const) {
      await page.goto('/?page='+index)
      await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible()
      await expect(board).toHaveAttribute('viewBox',/ /)
      const card=page.locator('.scene .kit-step-card')
      await expect(card).toBeVisible()
      await expect(page.locator('.kit-inspector .kit-step-card')).toHaveCount(0)
      const frame=page.locator('.kit-card-frame')
      const inside=width===1440 || index===7
      if (!inside) await expect(frame).toHaveAttribute('data-card-corner','below')
      else if (index===9) await expect(frame).toHaveAttribute('data-card-corner','lower-right')
      else await expect(frame).toHaveAttribute('data-card-corner',/^(lower|upper)-/)
      const diagramBounds=(await board.boundingBox())!
      expect(diagramBounds.height).toBe(standardHeight)
      const cardBounds=(await card.boundingBox())!
      const diagramBottom=diagramBounds.y+diagramBounds.height
      if (inside) expect(cardBounds.y+cardBounds.height).toBeLessThan(diagramBottom)
      else expect(cardBounds.y).toBeGreaterThanOrEqual(diagramBottom)
      const overlaps=await frame.evaluate(element=>{
        const card=element.querySelector('.kit-step-card')!.getBoundingClientRect()
        return [...element.querySelectorAll('.kit-diagram :is(.kit-art,.kit-node-label,.kit-link-stroke,.consensus-route),.kit-zoom')]
          .some(part=>{
            const rect=part.getBoundingClientRect()
            return card.left<rect.right && card.right>rect.left && card.top<rect.bottom && card.bottom>rect.top
          })
      })
      expect(overlaps).toBe(false)
      const original=await board.getAttribute('viewBox')
      await board.press('+')
      await expect(board).not.toHaveAttribute('viewBox',original!)
      await board.press('r')
      await expect(board).toHaveAttribute('viewBox',original!)
      if (index===9 && width===1440) {
        await page.getByRole('combobox',{name:'Scenario',exact:true}).selectOption('duplicate')
        await expect(card).toContainText('Already used')
        await expect(frame).toHaveAttribute('data-card-corner','lower-right')
      }
    }
  }
})

test('phone navigation exposes all pages and opens the new foundations',async ({page})=>{
  await page.setViewportSize({width:320,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/?page=1')
  await page.getByRole('button',{name:/Modules 01/}).click()
  await expect(page.getByRole('link',{name:/09 Contract failure/})).toHaveAttribute('href','?page=9')
  await page.getByRole('link',{name:/02 Halal poultry supply chain/i}).click()
  await expect(page.getByRole('heading',{name:'Halal Poultry Supply Chain'})).toBeVisible()
  await page.getByRole('button',{name:/Modules 02/}).click()
  await page.getByRole('link',{name:/03 Traditional vs modern/i}).click()
  await expect(page.getByRole('heading',{name:'Traditional vs Modern'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
})

test('foundations still render and expose the inspectors without WebGL',async ({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]) {
      return type.includes('webgl') ? null : Reflect.apply(get,this,[type,...args])
    } as typeof get
  })
  for (const index of [1,2,3]) {
    await page.goto('/?page='+index)
    const svg=page.locator('.kit-diagram')
    await expect(svg).toBeVisible()
    await svg.getByRole('button').first().click()
    await expect(page.getByRole('complementary',{name:'Selected details'})).toBeVisible()
  }
})

