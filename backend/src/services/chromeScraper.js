const puppeteer = require('puppeteer');

let _browser = null;

async function getBrowser() {
  if (_browser) return _browser;
  _browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  return _browser;
}

async function closeBrowser() {
  if (_browser) {
    try {
      await _browser.close();
    } catch (e) {
      // ignore
    }
    _browser = null;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Fetch a list of extensions by rendering search/category pages using a shared Puppeteer browser.
async function fetchExtensions({ startPage = 1, maxPages = 3, delayMs = 1000, query = '' } = {}) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (compatible; ExtensionMonitorBot/1.0)');
  const results = [];

  try {
    for (let p = startPage; p < startPage + maxPages; p++) {
      let url = 'https://chrome.google.com/webstore/category/extensions';
      if (query) url = `https://chrome.google.com/webstore/search/${encodeURIComponent(query)}`;
      if (p > 1) url += `?hl=en&page=${p}`;

      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.waitForTimeout(1000);

      const pageItems = await page.$$eval('a[href^="/detail"], a[href^="/webstore/detail"]', anchors => {
        const seen = new Set();
        const items = [];
        anchors.forEach(a => {
          const href = a.getAttribute('href');
          const nameEl = a.querySelector('div:nth-child(2)') || a.querySelector('h2');
          const name = nameEl ? nameEl.innerText : '';
          const icon = a.querySelector('img') ? a.querySelector('img').src : '';
          if (href && name && !seen.has(href)) {
            seen.add(href);
            items.push({ name: name.trim(), storeUrl: 'https://chrome.google.com' + href, iconUrl: icon });
          }
        });
        return items;
      });

      results.push(...pageItems);

      if (p < startPage + maxPages - 1) await sleep(delayMs);
    }
  } finally {
    try { await page.close(); } catch (e) {}
  }

  // Deduplicate
  const uniq = [];
  const seenUrls = new Set();
  for (const r of results) {
    if (r && r.storeUrl && !seenUrls.has(r.storeUrl)) {
      seenUrls.add(r.storeUrl);
      uniq.push(r);
    }
  }
  return uniq;
}

// Fetch the extension detail page and extract fields using the shared browser.
async function fetchExtensionDetails(storeUrl) {
  if (!storeUrl) throw new Error('storeUrl required');
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (compatible; ExtensionMonitorBot/1.0)');
  try {
    await page.goto(storeUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(800);

    const data = await page.evaluate(() => {
      const name = document.querySelector('h1.e-f-w') ? document.querySelector('h1.e-f-w').innerText : (document.querySelector('h1') ? document.querySelector('h1').innerText : '');
      const developer = document.querySelector('.e-f-y') ? document.querySelector('.e-f-y').innerText : '';
      const descriptionMeta = document.querySelector('meta[name="Description"]');
      const description = descriptionMeta ? descriptionMeta.getAttribute('content') : (document.querySelector('#description') ? document.querySelector('#description').innerText : '');

      const permissions = [];
      const permList = document.querySelectorAll('#permissions-list li');
      permList.forEach(li => permissions.push(li.innerText.trim()));

      let ratings = {};
      const ratingEl = document.querySelector('meta[itemprop="ratingValue"]');
      const ratingCountEl = document.querySelector('meta[itemprop="ratingCount"]');
      if (ratingEl) ratings.average = parseFloat(ratingEl.getAttribute('content'));
      if (ratingCountEl) ratings.count = parseInt(ratingCountEl.getAttribute('content'), 10);

      let installs = 0;
      const installsEl = Array.from(document.querySelectorAll('span')).find(s => /installs/i.test(s.innerText));
      if (installsEl) installs = parseInt((installsEl.innerText.match(/[0-9,]+/) || ['0'])[0].replace(/,/g, ''), 10) || 0;

      return { name, developer, description, permissions, ratings, installs };
    });

    return { ...data, storeUrl };
  } finally {
    try { await page.close(); } catch (e) {}
  }
}

module.exports = {
  fetchExtensions,
  fetchExtensionDetails,
  getBrowser,
  closeBrowser
};


