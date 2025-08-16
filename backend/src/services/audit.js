const ExtensionChange = require('../models/ExtensionChange');

async function recordChange({ extensionId, browser, changeType, before, after, changedBy = 'system' }) {
  try {
    const rec = new ExtensionChange({ extensionId, browser, changeType, before, after, changedBy });
    await rec.save();
  } catch (e) {
    console.error('[audit] recordChange failed', e.message || e);
  }
}

module.exports = { recordChange };
