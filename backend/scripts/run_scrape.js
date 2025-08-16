// One-off script to run the scheduler update functions for testing
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const scheduler = require('../src/scheduler');

async function run() {
  console.log('[run_scrape] Starting one-off scrape');
  try {
    if (typeof scheduler.updateFirefoxExtensions === 'function') {
      await scheduler.updateFirefoxExtensions();
    }
    if (typeof scheduler.updateChromeExtensions === 'function') {
      await scheduler.updateChromeExtensions();
    }
    console.log('[run_scrape] One-off scrape finished');
    process.exit(0);
  } catch (err) {
    console.error('[run_scrape] Error during scrape', err);
    process.exit(1);
  }
}

run();
