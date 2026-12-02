#!/usr/bin/env node
// Prints documentation/RESOURCE-LIBRARY-GUIDE.html to PDF (A4) with Chromium via Playwright.
// Run after: python3 tools/build-guide.py
const path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'documentation/RESOURCE-LIBRARY-GUIDE.html'), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  await p.pdf({ path: path.join(ROOT, 'documentation/RESOURCE-LIBRARY-GUIDE.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#8a867c;font-family:sans-serif">Biblioteca de Recursos · guia · página <span class="pageNumber"></span> de <span class="totalPages"></span></div>',
    margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' } });
  await b.close(); console.log('PDF written: documentation/RESOURCE-LIBRARY-GUIDE.pdf');
})();
