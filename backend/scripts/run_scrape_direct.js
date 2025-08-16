// One-off direct scraper to populate DB without importing scheduler (avoids scheduler file encoding issues)
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const mongoose = require('mongoose');
// lightweight concurrency runner to avoid ESM-only p-limit import
function runWithConcurrency(tasks, concurrency = 3) {
  return new Promise((resolve) => {
    const results = new Array(tasks.length);
    let i = 0;
    let active = 0;

    function next() {
      if (i === tasks.length && active === 0) return resolve(results);
      while (active < concurrency && i < tasks.length) {
        const idx = i++;
        active++;
        tasks[idx]().then(res => { results[idx] = res; }).catch(err => { results[idx] = err; }).finally(() => {
          active--;
          next();
        });
      }
    }

    next();
  });
}
const Extension = require('../src/models/Extension');
const { fetchExtensions: fetchFirefox } = require('../src/services/firefoxApi');
const { fetchExtensions: fetchChrome, fetchExtensionDetails, getBrowser, closeBrowser } = require('../src/services/chromeScraper');
const { scoreAndFlagExtension } = require('../src/services/riskScorer');
const { matchExtension } = require('../src/services/keywordMatcher');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/extension_monitor';

async function run() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('[run_scrape_direct] Connected to MongoDB');

  try {
    // Fetch Firefox first page
    console.log('[run_scrape_direct] Fetching Firefox page 1');
    const fx = await fetchFirefox({ page: 1, page_size: 25 });
    function normalizeName(n) {
      if (!n) return '';
      if (typeof n === 'string') return n;
      if (typeof n === 'object') {
        return n['en-US'] || n['en'] || Object.values(n)[0] || '';
      }
      return String(n);
    }
    function normalizeDescription(d) {
      if (!d) return '';
      if (typeof d === 'string') return d;
      if (typeof d === 'object') {
        // prefer en-US, then en, then first available locale
        return d['en-US'] || d['en'] || Object.values(d)[0] || '';
      }
      return String(d);
    }

    if (fx && fx.results) {
      for (const ext of fx.results) {
        const extData = {
          name: normalizeName(ext.name),
          browser: 'firefox',
          developer: ext.authors?.[0]?.name || '',
          description: normalizeDescription(ext.summary),
          permissions: ext.permissions || [],
          ratings: { average: ext.ratings?.average, count: ext.ratings?.count },
          extensionId: ext.id,
          storeUrl: ext.url,
          iconUrl: ext.icon_url,
          installs: ext.average_daily_users,
          keywords: ext.tags || [],
          dateAdded: ext.created
        };
  const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(extData);
  extData.riskScore = riskScore;
  extData.riskLevel = riskLevel;
  extData.flagged = flagged;
        try {
          const { matchedKeywords, matchedClients } = await matchExtension(extData);
          if (matchedKeywords.length > 0) {
            extData.matchedKeywords = matchedKeywords;
            extData.matchedClients = matchedClients;
            extData.flagged = true;
          }
        } catch (e) {
          console.warn('[run_scrape_direct] Keyword match failed', e.message || e);
        }
        try {
          const existing = await Extension.findOne({ extensionId: ext.id, browser: 'firefox' });
          await Extension.findOneAndUpdate({ extensionId: ext.id, browser: 'firefox' }, extData, { upsert: true, new: true });
          const after = await Extension.findOne({ extensionId: ext.id, browser: 'firefox' });
          const changeType = existing ? 'update' : 'create';
          const { recordChange } = require('../src/services/audit');
          await recordChange({ extensionId: ext.id, browser: 'firefox', changeType, before: existing, after });
        } catch (e) {
          console.error('[run_scrape_direct] Audit upsert failed', e.message || e);
        }
      }
    }

    // Prepare Chrome scraping
    console.log('[run_scrape_direct] Initializing Chrome browser');
    await getBrowser();
    const chromeList = await fetchChrome({ startPage: 1, maxPages: 2, delayMs: 1000 });
    console.log('[run_scrape_direct] Found', chromeList.length, 'chrome entries');

    const tasks = chromeList.map(ext => async () => {
      try {
        const details = await fetchExtensionDetails(ext.storeUrl).catch(() => ({}));
        const extData = {
          name: details.name || ext.name,
          browser: 'chrome',
          developer: details.developer || ext.developer || '',
          description: normalizeDescription(details.description) || normalizeDescription(ext.description) || '',
          permissions: details.permissions || [],
          ratings: details.ratings || {},
          extensionId: ext.storeUrl,
          storeUrl: ext.storeUrl,
          iconUrl: ext.iconUrl || details.iconUrl || '',
          installs: details.installs || ext.installs || 0,
          keywords: details.keywords || ext.keywords || [],
          dateAdded: details.dateAdded || new Date()
        };
  const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(extData);
  extData.riskScore = riskScore;
  extData.riskLevel = riskLevel;
  extData.flagged = flagged;
        try {
          const { matchedKeywords, matchedClients } = await matchExtension(extData);
          if (matchedKeywords.length > 0) {
            extData.matchedKeywords = matchedKeywords;
            extData.matchedClients = matchedClients;
            extData.flagged = true;
          }
        } catch (e) {
          console.warn('[run_scrape_direct] Keyword match failed', e.message || e);
        }
        try {
          const existing = await Extension.findOne({ extensionId: ext.storeUrl, browser: 'chrome' });
          await Extension.findOneAndUpdate({ extensionId: ext.storeUrl, browser: 'chrome' }, extData, { upsert: true, new: true });
          const after = await Extension.findOne({ extensionId: ext.storeUrl, browser: 'chrome' });
          const changeType = existing ? 'update' : 'create';
          const { recordChange } = require('../src/services/audit');
          await recordChange({ extensionId: ext.storeUrl, browser: 'chrome', changeType, before: existing, after });
        } catch (e) {
          console.error('[run_scrape_direct] Audit upsert failed', e.message || e);
        }
      } catch (err) {
        console.error('[run_scrape_direct] Error processing chrome ext', ext.storeUrl, err.message || err);
      }
    });

    await runWithConcurrency(tasks, 3);
    console.log('[run_scrape_direct] Chrome scraping complete');

    await closeBrowser();
    console.log('[run_scrape_direct] Closed browser and finished');
  } catch (err) {
    console.error('[run_scrape_direct] Error', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();
