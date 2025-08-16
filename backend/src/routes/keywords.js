const express = require('express');
const Keyword = require('../models/Keyword');
const Extension = require('../models/Extension');
const { matchExtension } = require('../services/keywordMatcher');
const { scoreAndFlagExtension } = require('../services/riskScorer');
const { recordChange } = require('../services/audit');
const router = express.Router();

// GET /api/keywords - list keywords
router.get('/', async (req, res) => {
  try {
    const keywords = await Keyword.find().sort({ dateAdded: -1 });
    res.json(keywords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/keywords - add new keyword
router.post('/', async (req, res) => {
  try {
    const { keyword, client } = req.body;
    if (!keyword) return res.status(400).json({ error: 'Keyword is required' });
    const exists = await Keyword.findOne({ keyword });
    if (exists) return res.status(409).json({ error: 'Keyword already exists' });
    const newKeyword = new Keyword({ keyword, client });
    await newKeyword.save();
    res.status(201).json(newKeyword);

    // Background: re-check existing extensions against updated keywords
    (async () => {
      try {
        console.log('[keywords] Triggering re-check of extensions for new keyword');
        // find extensions that contain the keyword in text fields (simple regex)
        const q = { $or: [ { name: { $regex: keyword, $options: 'i' } }, { description: { $regex: keyword, $options: 'i' } }, { keywords: { $regex: keyword, $options: 'i' } } ] };
        const cursor = Extension.find(q).cursor();
        for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
          const before = doc.toObject();
          // use matchExtension to compute matchedKeywords/Clients
          const { matchedKeywords, matchedClients } = await matchExtension(doc.toObject());
          doc.matchedKeywords = matchedKeywords;
          doc.matchedClients = matchedClients;
          // rescore
          const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(doc.toObject());
          doc.riskScore = riskScore;
          doc.riskLevel = riskLevel;
          doc.flagged = flagged;
          await doc.save();
          await recordChange({ extensionId: doc.extensionId || doc._id, browser: doc.browser || 'unknown', changeType: 'keyword-update', before, after: doc.toObject() });
        }
        console.log('[keywords] Re-check completed');
      } catch (e) {
        console.error('[keywords] Re-check failed', e.message || e);
      }
    })();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
