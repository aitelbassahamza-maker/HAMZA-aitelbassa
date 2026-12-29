import { expect, test } from '@playwright/test';
import { adminPage, isPdf, login, png, register } from './helpers';

test('plan request, payment confirmed by the team, credits received', async ({ page, browser }) => {
  const name = `Coop Paiement ${Date.now()}`;
  await register(page, name);
  await page.goto('/fr/app/billing');
  await page.getByRole('button', { name: 'Choisir cette formule' }).nth(1).click();
  await expect(page.getByText('Une facture attend déjà votre paiement')).toBeVisible();
  await isPdf(page.request, (await page.getByRole('link', { name: /Télécharger CDB/ }).first().getAttribute('href'))!);
  const team = await adminPage(browser);
  await team.goto('/fr/admin/billing?status=pending');
  const row = team.locator('li', { hasText: name });
  await row.getByLabel('Moyen de paiement').selectOption('cash');
  await row.getByRole('button', { name: 'Confirmer le paiement' }).click();
  await expect(row).toBeHidden();
  await page.reload();
  await expect(page.getByText('210', { exact: true })).toBeVisible(); // 10 trial credits + 200
  await expect(page.getByText('Actif', { exact: true })).toBeVisible();
});

test('support: question, answer, reply, end', async ({ page, browser }) => {
  await register(page);
  await page.goto('/fr/app/support');
  const subject = `Question ${Date.now()}`;
  await page.getByLabel('Sujet').fill(subject);
  await page.getByLabel('Votre message').fill('Bonjour ?');
  await page.getByRole('button', { name: 'Envoyer' }).click();
  await expect(page.getByRole('heading', { name: subject })).toBeVisible();
  const team = await adminPage(browser);
  await team.goto('/fr/admin/support');
  await team.getByRole('link', { name: new RegExp(subject) }).click();
  await team.getByLabel('Répondre').fill('Bonjour Nadia');
  await team.getByRole('button', { name: 'Envoyer' }).click();
  await expect(team.getByText('Répondu')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Bonjour Nadia')).toBeVisible();
  await page.getByLabel('Votre réponse').fill('Merci');
  await page.getByRole('button', { name: 'Envoyer' }).click();
  await expect(page.getByText('En attente de réponse')).toBeVisible();
  await team.reload();
  await team.getByRole('button', { name: 'Terminer la discussion' }).click();
  await expect(team.getByRole('button', { name: 'Rouvrir' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Cette discussion est terminée')).toBeVisible();
});

test('CRM: create, note, credits, website progress, suspend, export', async ({ page, browser }) => {
  const team = await adminPage(browser);
  const name = `Coop CRM ${Date.now()}`;
  const email = `crm-${Date.now()}@demo.test`;
  await team.goto('/fr/admin/clients');
  await team.getByText('Ajouter un client').first().click();
  await team.getByLabel('Nom de votre coopérative ou commerce').fill(name);
  await team.getByLabel('Votre nom').fill('Karim Test');
  await team.getByLabel('Votre téléphone').fill('0600000001');
  await team.getByLabel('E-mail').fill(email);
  await team.getByRole('button', { name: 'Ajouter un client' }).click();
  const password = await team.locator('code').innerText();
  await login(page, { email, password });
  await expect(page.getByRole('heading', { name: 'Bonjour Karim' })).toBeVisible();

  await team.goto(`/fr/admin/clients?q=${encodeURIComponent(name)}`);
  await team.getByRole('link', { name: new RegExp(name) }).click();
  await team.getByLabel('Suivi').selectOption('contacted');
  await team.getByLabel(/Notes internes/).fill('Note secrète');
  await team.getByRole('button', { name: 'Enregistrer' }).first().click();
  await expect(team.getByText('Enregistré.')).toBeVisible();
  await team.getByLabel('Ajouter ou retirer').fill('-50');
  await team.getByLabel('Motif').fill('essai');
  await team.getByRole('button', { name: 'Enregistrer' }).last().click();
  await expect(team.getByText('Vérifiez cette information.')).toBeVisible(); // never below zero
  await team.getByLabel('Ajouter ou retirer').fill('5');
  await team.getByRole('button', { name: 'Enregistrer' }).last().click();
  await expect(team.getByText('Solde : 15')).toBeVisible();

  const csv = await (await team.request.get(`/api/admin/clients?q=${encodeURIComponent(name)}&lang=fr`)).text();
  expect(csv).toContain(name);
  expect(csv.trim().split('\r\n')).toHaveLength(2);

  await team.getByRole('button', { name: 'Suspendre le compte' }).click();
  await expect(team.getByRole('button', { name: 'Réactiver le compte' })).toBeVisible();
  await page.goto('/fr/app');
  await expect(page.getByRole('heading', { name: 'Votre compte est suspendu' })).toBeVisible();
  expect((await page.request.get('/api/pdf/catalog/all')).status()).toBe(404);
});

test('website project moves forward for the client', async ({ page, browser }) => {
  const name = `Site ${Date.now()}`;
  await register(page, name);
  await page.goto('/fr/app/websites/new?type=catalog');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByLabel('Produits ou services à présenter').fill('Tapis');
  await page.getByLabel('Décrivez ce que vous souhaitez').fill('Simple');
  await page.getByLabel('Logo').setInputFiles({ name: 'l.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click();
  await expect(page.getByText('Votre demande est envoyée')).toBeVisible();
  const team = await adminPage(browser);
  await team.goto('/fr/admin/requests');
  await team.getByRole('link', { name: new RegExp(name) }).click();
  await expect(team.getByRole('heading', { name, level: 1 })).toBeVisible();
  await team.getByRole('combobox', { name: 'État' }).selectOption('review');
  await team.getByLabel(/Message au client/).fill('Le devis est prêt');
  await team.getByLabel(/Devis/).fill('3500');
  await team.getByRole('button', { name: 'Mettre à jour' }).click();
  await expect(team.getByText('Le devis est prêt')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Le devis est prêt')).toBeVisible();
  await expect(page.getByText(/3\s500 MAD/)).toBeVisible();
});

test('prices, courses and settings changed by the team', async ({ browser }) => {
  const team = await adminPage(browser);
  await team.goto('/fr/admin/plans');
  await team.getByText('Nouveau service').click();
  const service = `Service ${Date.now()}`;
  const last = team.locator('form').last();
  await last.getByLabel('Nom (Français)').fill(service);
  await last.getByLabel('Description (Français)').fill('Essai');
  await last.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(team.getByText('Enregistré.').or(team.getByText(service)).first()).toBeVisible();
  await team.goto('/fr/pricing');
  await expect(team.getByText(service)).toBeVisible();

  await team.goto('/fr/admin/courses');
  await team.getByText('Nouveau cours').click();
  await team.getByLabel('Titre (Français)').fill('Cours essai');
  await team.getByLabel('Description (Français)').fill('Essai');
  await team.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(team.getByRole('heading', { name: 'Cours essai' })).toBeVisible();
  await team.getByText('Nouvelle leçon').click();
  const form = team.locator('main form').nth(1);
  await form.getByLabel('Titre (Français)').fill('Leçon A');
  await form.getByLabel('Texte de la leçon (Français)').fill('Bonjour');
  await form.getByLabel(/Lien vidéo/).fill('https://exemple.test/video');
  await form.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(team.getByText('Vérifiez cette information.')).toBeVisible();
  await form.getByLabel(/Lien vidéo/).fill('https://youtu.be/dQw4w9WgXcQ');
  await form.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(team.getByText('Leçon A')).toBeVisible();
  await team.getByRole('button', { name: 'Supprimer' }).first().click();
  await team.getByRole('button', { name: 'Supprimer' }).first().click();
  await expect(team).toHaveURL(/\/admin\/courses$/);
});
