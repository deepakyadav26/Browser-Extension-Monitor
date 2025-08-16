const mongoose = require('mongoose');
const Extension = require('../src/models/Extension');
const { matchExtension } = require('../src/services/keywordMatcher');
const { scoreAndFlagExtension } = require('../src/services/riskScorer');
const { recordChange } = require('../src/services/audit');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/extension_monitor';

(async () => {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  try {
    const keyword = 'vpn';
    const q = { $or: [ { name: { $regex: keyword, $options: 'i' } }, { description: { $regex: keyword, $options: 'i' } }, { keywords: { $regex: keyword, $options: 'i' } } ] };
    const docs = await Extension.find(q);
    console.log('found', docs.length);
    let i = 0;
    for (const doc of docs) {
      const before = doc.toObject();
      const { matchedKeywords, matchedClients } = await matchExtension(doc.toObject());
      doc.matchedKeywords = matchedKeywords;
      doc.matchedClients = matchedClients;
      const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(doc.toObject());
      doc.riskScore = riskScore;
      doc.riskLevel = riskLevel;
      doc.flagged = flagged;
      await doc.save();
      await recordChange({ extensionId: doc.extensionId || doc._id, browser: doc.browser || 'unknown', changeType: 'keyword-update', before, after: doc.toObject() });
      i++;
    }
    console.log('updated', i);
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
