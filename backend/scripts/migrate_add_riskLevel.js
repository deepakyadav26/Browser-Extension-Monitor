const mongoose = require('mongoose');
const Extension = require('../src/models/Extension');
const { scoreAndFlagExtension } = require('../src/services/riskScorer');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/extension_monitor';

(async () => {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('[migrate] Connected to MongoDB');
  try {
    const cursor = Extension.find().cursor();
    let updated = 0;
    for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
      const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(doc.toObject());
      doc.riskScore = riskScore;
      doc.riskLevel = riskLevel;
      doc.flagged = flagged;
      await doc.save();
      updated++;
    }
    console.log('[migrate] Updated', updated, 'documents');
  } catch (e) {
    console.error('[migrate] Error', e);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
