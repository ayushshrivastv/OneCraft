import { expect, test } from '@playwright/test'
import { INSTALL_COMMAND } from '../../src/utils/installCommand.js'

for (const width of [375, 768, 1280]) {
  test(`install dialog fits at ${width}px and supports keyboard dismissal`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')

    const trigger = page.locator('.app-hero').getByRole('button', { name: 'Install with npx' })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog', { name: 'Install OneCraft' })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('code')).toHaveText(INSTALL_COMMAND)
    await expect(dialog.getByRole('heading', { name: 'Install OneCraft' })).toBeFocused()

    const bounds = await dialog.boundingBox()
    expect(bounds.x).toBeGreaterThanOrEqual(0)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(800)

    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((node) => node.contains(node.ownerDocument.activeElement))).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })
}
