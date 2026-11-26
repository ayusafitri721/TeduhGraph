const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const OUT = path.join(__dirname, 'screenshots');
const BASE = 'http://127.0.0.1:5173';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  async function shot(name, action) {
    if (action) await action();
    await page.waitForTimeout(500);
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log('captured', name);
  }

  async function go(link) {
    await page.getByRole('link', { name: link, exact: true }).first().click();
    await page.waitForTimeout(250);
  }

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.addStyleTag({
    content: '.topbar, .sidebar { position: static !important; } .drawer-backdrop, .toast-stack { display: none !important; }',
  });

  await shot('01-beranda');

  await shot('02-beranda-pencarian', async () => {
    await page.getByRole('button', { name: 'Cari tempat berteduh' }).click();
  });

  await shot('03-beranda-hujan', async () => {
    await page.getByRole('switch', { name: 'Simulasi Hujan' }).click();
    await page.getByRole('button', { name: 'Contoh: ruas sekitar Pasar Mede terganggu', exact: true }).click();
  });

  await shot('04-graph-editor', async () => {
    await page.getByRole('switch', { name: 'Simulasi Hujan' }).click();
    await go('Graph Editor');
  });

  await shot('05-form-tambah-vertex', async () => {
    await page.getByRole('button', { name: /Tambah Vertex/ }).click();
  });

  await page.keyboard.press('Escape');

  await shot('06-adjacency-list', async () => {
    await go('Representasi Graph');
  });

  await shot('07-adjacency-matrix', async () => {
    await page.getByRole('button', { name: 'Adjacency Matrix', exact: true }).click();
  });

  await shot('08-degree', async () => {
    await page.getByRole('button', { name: 'Degree', exact: true }).click();
  });

  await shot('09-shelter-finder', async () => {
    await go('Cari Berteduh');
    await page.getByRole('button', { name: 'Cari', exact: true }).click();
  });

  await shot('10-aktivitas', async () => {
    await go('Aktivitas');
  });

  await shot('11-tentang', async () => {
    await go('Tentang');
  });

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
