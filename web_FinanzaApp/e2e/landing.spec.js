import { expect, test } from '@playwright/test'

test('la landing muestra el hero y enlaza al registro', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: /las cuentas claras/i }),
  ).toBeVisible()
  await page.getByRole('link', { name: /crear cuenta gratis/i }).first().click()
  await expect(page).toHaveURL(/\/registro/)
})
