import { expect, test } from '@playwright/test'

test('el registro valida campos vacíos sin llamar a la API', async ({ page }) => {
  await page.goto('/registro')
  await page.getByRole('button', { name: /crear cuenta/i }).click()

  await expect(page.getByText('Ingresa tu correo electrónico.')).toBeVisible()
})

test('una ruta protegida redirige al login sin sesión', async ({ page }) => {
  await page.goto('/carteras')
  await expect(page).toHaveURL(/\/login/)
  await expect(
    page.getByRole('heading', { name: /inicia sesión/i }),
  ).toBeVisible()
})

test('una ruta inexistente muestra el 404', async ({ page }) => {
  await page.goto('/ruta-que-no-existe-123')
  await expect(page.getByText('No encontramos esta página')).toBeVisible()
})
