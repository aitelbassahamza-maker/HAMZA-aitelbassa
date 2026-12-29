import { expect, test } from '@playwright/test';
import { isPdf, png, register } from './helpers';

test('business profile, logo and products', async ({ page }) => {
  await register(page);
  await page.goto('/fr/app/business');
  await page.getByLabel('Votre activité en quelques phrases').fill('Nous préparons du miel.');
  await page.getByLabel(/Compte Instagram/).fill('@coop.test');
  await page.getByLabel('Logo').setInputFiles({ name: 'faux.png', mimeType: 'image/png', buffer: Buffer.from('<svg onload=alert(1)>') });
  await page.getByRole('button', { name: 'Enregistrer' }).first().click();
  await expect(page.getByText('Ce fichier n’est pas une image')).toBeVisible();
  await expect(page.getByLabel('Votre activité en quelques phrases')).toHaveValue('Nous préparons du miel.');
  await page.getByLabel('Logo').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Enregistrer' }).first().click();
  await expect(page.getByText('Enregistré.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/Compte Instagram/)).toHaveValue('https://www.instagram.com/coop.test');
  const logo = await page.locator('main img').first().getAttribute('src');
  expect((await page.request.get(logo!)).headers()['content-type']).toMatch(/image\/(png|jpeg)/);

  await page.goto('/fr/app/product');
  await page.getByLabel('Nom').fill('Miel de thym');
  await page.getByLabel(/Prix en MAD/).fill('80,50');
  await page.getByLabel('Photo').setInputFiles({ name: 'p.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { name: 'Miel de thym' })).toBeVisible();
  await page.getByRole('button', { name: /Bénéfices du produit/ }).click();
  await expect(page.getByRole('button', { name: 'Garder dans mes textes' })).toBeVisible();
  for (const name of ['Fiche produit (PDF)', 'Carte de prix (PDF)', 'Mon catalogue (PDF)']) await isPdf(page.request, (await page.getByRole('link', { name }).getAttribute('href'))!);
});

test('studio: write, another version, edit, keep, find again, delete', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await register(page);
  await page.goto('/fr/app/studio');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByText('Ce champ est nécessaire.')).toBeVisible();
  await page.getByLabel('Nom du produit').fill('Miel de thym');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByText('Touristes').click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByText('Message WhatsApp').click();
  await page.getByRole('button', { name: 'Générer le texte' }).click();
  await expect(page.getByText(/reste 9/)).toBeVisible();
  await page.getByRole('button', { name: 'Autre version' }).click();
  await expect(page.getByText(/reste 8/)).toBeVisible();
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByLabel(/^Texte/).fill('Mon texte à moi');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Mon texte à moi')).toBeVisible();
  await page.getByRole('button', { name: 'Copier' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Mon texte à moi');
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter' }).click();
  expect((await file).suggestedFilename()).toBe('Miel-de-thym.txt');
  await page.goto('/fr/app/studio/history?saved=1');
  await expect(page.getByText('Mon texte à moi')).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.getByText('Mon texte à moi')).toBeHidden();
});

test('audit, report and PDF in three languages', async ({ page }) => {
  await register(page);
  await page.goto('/fr/app/audit');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByText('Étape 1 sur 9')).toBeVisible(); // an unanswered question blocks the next screen
  for (let i = 1; i <= 9; i++) {
    for (const group of await page.getByRole('group').all()) if (await group.isVisible()) await group.locator('label').last().click();
    await page.getByRole('button', { name: i < 9 ? 'Suivant' : 'Voir mon rapport' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Votre rapport digital' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Votre plan sur six mois' })).toBeVisible();
  const id = page.url().split('/').pop();
  await Promise.all(['fr', 'ar', 'en'].map((l) => isPdf(page.request, `/api/pdf/audit/${id}?lang=${l}`)));
});

test('website request, tracking and extra service', async ({ page }) => {
  await register(page);
  await page.goto('/fr/app/websites/new');
  await page.getByText('Boutique en ligne').click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByLabel('Produits ou services à présenter').fill('Miel');
  await page.getByLabel('Décrivez ce que vous souhaitez').fill('Une petite boutique');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await expect(page.getByText('Votre demande est envoyée')).toBeVisible();
  await expect(page.locator('li[aria-current=step]')).toContainText('Demande reçue');
  await page.goto('/fr/app/websites');
  await page.getByRole('button', { name: 'Demander ce service' }).first().click();
  await page.getByRole('button', { name: 'Envoyer' }).click();
  await expect(page.getByRole('heading', { name: 'Services demandés' })).toBeVisible();
});

test('training: finish a course and download its sheet', async ({ page }) => {
  await register(page);
  await page.goto('/fr/app/training/photo-produit');
  await isPdf(page.request, (await page.getByRole('link', { name: 'Télécharger en PDF' }).getAttribute('href'))!);
  await page.getByRole('link', { name: 'Commencer' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'J’ai terminé cette leçon' }).click();
    await expect(page.getByRole('button', { name: 'Marquer comme non terminée' })).toBeVisible();
    if (i < 2) await page.getByRole('link', { name: 'Leçon suivante' }).click();
  }
  await page.goto('/fr/app/training/photo-produit');
  await expect(page.getByText('Bravo, vous avez terminé ce cours.')).toBeVisible();
});

test('advertising plan from a template', async ({ page }) => {
  await register(page);
  await page.goto('/fr/app/ads');
  await page.getByRole('link', { name: 'Utiliser ce modèle' }).first().click();
  await expect(page).toHaveURL(/template=/);
  await expect(page.getByLabel('Nom de la campagne')).not.toHaveValue('');
  await page.getByLabel('Budget par jour (MAD)').fill('100');
  await page.getByLabel('Durée en jours').fill('10');
  await expect(page.getByText(/^50\s000$/)).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer mon plan' }).click();
  await expect(page.getByText('Aucun plan enregistré.')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Supprimer' })).toBeVisible();
});
