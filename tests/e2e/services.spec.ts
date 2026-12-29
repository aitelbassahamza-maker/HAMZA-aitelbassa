import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { login, png, register } from './helpers';

/** Needs a server started with a key and ANTHROPIC_BASE_URL pointing to tests/mock-ai.mjs. */
test('real AI path: label, photo, refund after a failure, audit analysis', async ({ page }) => {
  test.skip(!process.env.MOCK_AI, 'MOCK_AI is not set');
  await register(page);
  await page.goto('/fr/app/studio');
  const origin = new URL(page.url()).origin;
  const ask = async (product: string, photo?: Buffer) => (await page.request.post('/api/ai/generate', {
    headers: { origin }, multipart: { tool: 'studio', content_type: 'facebook_post', product, language: 'fr', ...(photo ? { photo: { name: 'p.png', mimeType: 'image/png', buffer: photo } } : {}) },
  })).json();
  expect(await ask('Miel', png)).toMatchObject({ source: 'ai', credits: 9, output: { body: 'Photo reçue.' } });
  expect(await ask('PANNE')).toEqual({ error: 'unavailable' });
  expect(await ask('REFUS')).toEqual({ error: 'refused' });
  expect(await ask('Miel')).toMatchObject({ credits: 8 }); // both failures were refunded
  await page.goto('/fr/app/studio/history');
  await expect(page.getByText('Généré par l’IA').first()).toBeVisible();
  await page.goto('/fr/app/audit/new');
  for (let i = 1; i <= 9; i++) {
    for (const group of await page.getByRole('group').all()) if (await group.isVisible()) await group.locator('label').first().click();
    await page.getByRole('button', { name: i < 9 ? 'Suivant' : 'Voir mon rapport' }).click();
  }
  await page.getByRole('button', { name: /Obtenir une analyse/ }).click();
  await expect(page.getByText('Analyse écrite par le faux service.')).toBeVisible();
});

test('forgotten password', async ({ page }) => {
  const box = process.env.MAILPIT_URL;
  const outbox = process.env.OUTBOX;
  test.skip(!box && !outbox, 'Neither MAILPIT_URL nor OUTBOX is set');
  const email = await register(page);
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await page.goto('/fr/forgot');
  await page.getByLabel('E-mail').fill(email);
  await page.getByRole('button', { name: 'Recevoir le lien' }).click();
  await expect(page.getByText(box ? 'Si un compte existe avec cette adresse' : 'Mode démonstration')).toBeVisible();
  let link = '';
  await expect(async () => {
    if (box) {
      const { messages } = await (await fetch(`${box}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json();
      const mail = await (await fetch(`${box}/api/v1/message/${messages[0].ID}`)).json();
      link = (mail.HTML as string).match(/href="([^"]+)"/)![1].replace(/&amp;/g, '&');
    } else link = (await readFile(outbox!, 'utf8')).split('\n').find((l) => l.includes(email))!.split(' ')[2];
    expect(link).toContain('token_hash=');
  }).toPass();
  await page.goto(link);
  await page.getByLabel('Nouveau mot de passe').fill('un-autre-mot');
  await page.getByLabel('Répétez le mot de passe').fill('un-autre-mot');
  await page.getByRole('button', { name: 'Enregistrer et continuer' }).click();
  await expect(page.getByRole('heading', { name: 'Bonjour Nadia' })).toBeVisible();
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await page.goto(link); // a link works once
  await expect(page.getByText('Ce lien n’est plus valable')).toBeVisible();
  await login(page, { email, password: 'un-autre-mot' });
  await expect(page.getByRole('heading', { name: 'Bonjour Nadia' })).toBeVisible();
});
