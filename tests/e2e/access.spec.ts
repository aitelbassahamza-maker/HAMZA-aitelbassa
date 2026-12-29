import { expect, test } from '@playwright/test';
import { adminPage, login, png, register } from './helpers';

test('doors stay closed', async ({ page, browser, request }) => {
  await page.goto('/fr/app');
  await expect(page).toHaveURL(/\/fr\/login/);
  await page.goto('/fr/admin');
  await expect(page).toHaveURL(/\/fr\/login/);
  expect((await request.get('/api/admin/clients')).status()).toBe(404);
  await register(page);
  expect((await page.goto('/fr/admin'))?.status()).toBe(404);
  expect((await page.goto('/fr/admin/clients'))?.status()).toBe(404);
  expect((await page.request.get('/api/admin/clients')).status()).toBe(404);

  // Another client cannot open this client's files or documents.
  await page.goto('/fr/app/product');
  await page.getByLabel('Nom').fill('Secret');
  await page.getByLabel('Photo').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { name: 'Secret' })).toBeVisible();
  const photo = (await page.locator('main img').first().getAttribute('src'))!;
  const sheet = (await page.getByRole('link', { name: 'Fiche produit (PDF)' }).getAttribute('href'))!;
  const other = await (await browser.newContext()).newPage();
  await register(other);
  for (const url of [photo, sheet]) {
    expect((await page.request.get(url)).status()).toBe(200);
    expect((await other.request.get(url)).status()).toBe(404);
    expect((await request.get(url)).status()).toBe(404);
  }
  // The AI route refuses other sites and visitors.
  const form = { tool: 'studio', content_type: 'facebook_post', product: 'x', language: 'fr' };
  const own = new URL(page.url()).origin;
  expect((await page.request.post('/api/ai/generate', { multipart: form, headers: { origin: 'https://evil.test' } })).status()).toBe(403);
  expect((await request.post('/api/ai/generate', { multipart: form, headers: { origin: own } })).status()).toBe(401);
  expect((await other.request.post('/api/ai/generate', { multipart: { ...form, photo_id: photo.split('/').pop()! }, headers: { origin: own } })).status()).toBe(400);
  // Eight texts a minute at most, even when all are sent together.
  const burst = await Promise.all(Array.from({ length: 12 }, () => other.request.post('/api/ai/generate', { multipart: form, headers: { origin: own } })));
  expect(burst.filter((r) => r.status() === 200).length).toBeLessThanOrEqual(8);
  expect(burst.some((r) => r.status() === 429)).toBe(true);
});

test('wrong password, same message for unknown address', async ({ page }) => {
  for (const email of ['inconnu@demo.test', 'admin@demo.test']) {
    await login(page, { email, password: 'faux-mot-de-passe' });
    await expect(page.getByText('E-mail ou mot de passe incorrect.')).toBeVisible();
  }
});

const site = ['', '/about', '/services', '/services/contenu-ia', '/pricing', '/contact', '/privacy', '/credits', '/login', '/register', '/forgot'];
const app = ['', '/studio', '/studio/history', '/product', '/ads', '/websites', '/websites/new', '/audit/new', '/training', '/training/photo-produit', '/support', '/billing', '/business'].map((p) => `/app${p}`);
const staff = ['', '/clients', '/billing', '/requests', '/audits', '/courses', '/courses/photo-produit', '/support', '/plans', '/settings'].map((p) => `/admin${p}`);

for (const [who, pages] of [['visitor', site], ['client', app], ['admin', staff]] as const) for (const locale of ['fr', 'ar'] as const) {
  test(`${who} pages in ${locale} fit a phone and a tablet`, async ({ page: first, browser }) => {
    test.setTimeout(90_000);
    let page = first;
    if (who === 'client') await register(page);
    if (who === 'admin') page = await adminPage(browser);
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(`${page.url()} ${e}`));
    page.on('console', (m) => m.type() === 'error' && problems.push(`${page.url()} ${m.text()}`));
    for (const path of pages) for (const width of [360, 820]) {
      await page.setViewportSize({ width, height: 780 });
      const response = await page.goto(`/${locale}${path}`);
      if (response!.status() !== 200) problems.push(`${path} ${response!.status()}`);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (wide > 0) problems.push(`${path} ${width}px overflows by ${wide}px`);
      const unnamed = await page.evaluate(() => [...document.querySelectorAll('button, a, input:not([type=hidden], [aria-hidden=true]), select, textarea')].filter((e) => {
        const field = e as HTMLInputElement;
        return !(e.getAttribute('aria-label') || e.textContent?.trim() || field.labels?.length || e.querySelector('img[alt]:not([alt=""])'));
      }).map((e) => e.outerHTML.slice(0, 120)));
      problems.push(...unnamed.map((u) => `${path} has no name: ${u}`));
      const h1 = await page.locator('h1').count();
      if (h1 !== 1) problems.push(`${path} has ${h1} main titles`);
    }
    expect(problems).toEqual([]);
  });
}

test('the logo and the photos load without an account', async ({ page }) => {
  for (const file of ['/icon.png', '/apple-icon.png', '/brand/symbol.png', '/brand/wordmark.png', '/brand/symbol-light.png', '/brand/wordmark-light.png', '/brand/logo.png', '/brand/share.png', '/photos/tisseuse.jpg']) {
    const response = await page.request.get(file);
    expect(response.status(), file).toBe(200);
    expect(response.headers()['content-type'], file).toContain('image/');
  }
});
