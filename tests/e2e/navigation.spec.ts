import { expect, test } from '@playwright/test';

const session = (authenticated: boolean) => (route: import('@playwright/test').Route) =>
  authenticated
    ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ authenticated: true, login: 'LieLust' }) })
    : route.fulfill({ status: 401, contentType: 'application/json', body: '{"authenticated":false}' });

test('sans session : aucune page métier, seul le lien de connexion', async ({ page }) => {
  await page.route('**/api/me', session(false));
  await page.goto('/#/coffre');
  await expect(page.getByRole('link', { name: 'Se connecter avec GitHub' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Coffre' })).toHaveCount(0);
});

test('avec session : navigation entre les pages', async ({ page }) => {
  await page.route('**/api/me', session(true));
  await page.goto('/');
  await expect(page).toHaveURL(/#\/accueil$/);
  const nav = page.getByRole('navigation', { name: /Navigation/ }).filter({ visible: true });
  await nav.getByRole('link', { name: 'Réglages' }).click();
  await expect(page.getByRole('heading', { name: 'Réglages' })).toBeVisible();
  await nav.getByRole('link', { name: 'Coffre' }).click();
  await expect(page.getByRole('heading', { name: 'Coffre' })).toBeVisible();
});

test('thème sombre appliqué et persisté', async ({ page }) => {
  await page.route('**/api/me', session(true));
  await page.goto('/#/reglages');
  await page.getByRole('button', { name: 'Sombre' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('déconnexion appelle POST /api/auth/logout', async ({ page }) => {
  await page.route('**/api/me', session(true));
  let method = '';
  await page.route('**/api/auth/logout', (route) => {
    method = route.request().method();
    route.fulfill({ status: 204 });
  });
  await page.goto('/#/accueil');
  await page.goto('/#/reglages');
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect.poll(() => method).toBe('POST');
});
