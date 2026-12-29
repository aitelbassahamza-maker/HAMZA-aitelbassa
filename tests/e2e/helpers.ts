import { expect, type APIRequestContext, type Browser, type Page } from '@playwright/test';

export const admin = { email: process.env.ADMIN_EMAIL ?? 'admin@demo.test', password: process.env.ADMIN_PASSWORD ?? 'demo-admin' };
/** A real 40 by 40 image */
export const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAIAAAADnC86AAAACXBIWXMAAAPoAAAD6AG1e1JrAAAASUlEQVRYhe3YwQkAMAxC0e7ktO7kUN2hl14e5B6QxI+eNV/mWFxSz3HFO5WBjGUGJAqLgcXC4mAxsFhYHCxKixHMq4qY8iXPGlzMFvaI/bNejgAAAABJRU5ErkJggg==', 'base64');

let count = 0;
export async function register(page: Page, business = 'Coop Test') {
  const email = `e2e-${Date.now()}-${process.pid}-${count++}@demo.test`;
  await page.goto('/fr/register');
  await page.getByLabel('Votre nom').fill('Nadia Test');
  await page.getByLabel('Nom de votre coopérative ou commerce').fill(business);
  await page.getByLabel('Votre activité').selectOption('food');
  await page.getByLabel('Votre ville').fill('Agadir');
  await page.getByLabel('Votre téléphone').fill('0600000000');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Mot de passe').fill('un-mot-long');
  await page.getByRole('button', { name: 'Créer mon espace' }).click();
  await expect(page.getByRole('heading', { name: 'Bonjour Nadia' })).toBeVisible();
  return email;
}
export async function login(page: Page, who: { email: string; password: string }) {
  await page.goto('/fr/login');
  await page.getByLabel('E-mail').fill(who.email);
  await page.getByLabel('Mot de passe').fill(who.password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}
export async function adminPage(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await login(page, admin);
  await expect(page.getByRole('heading', { name: 'Vue d’ensemble' })).toBeVisible();
  return page;
}
export async function isPdf(request: APIRequestContext, url: string) {
  const response = await request.get(url);
  expect(response.status(), url).toBe(200);
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
}
