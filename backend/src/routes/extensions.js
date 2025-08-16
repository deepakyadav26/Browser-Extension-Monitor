const express = require('express');
const Extension = require('../models/Extension');
const router = express.Router();
const { scoreAndFlagExtension } = require('../services/riskScorer');
const { matchExtension } = require('../services/keywordMatcher');

// GET /api/extensions - search/filter/sort
router.get('/', async (req, res) => {
  try {
    const {
      q, // search term
      browser,
      riskScore,
      dateFrom,
      dateTo,
      sortBy = 'dateAdded',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const query = {};
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { developer: { $regex: q, $options: 'i' } },
        { keywords: { $regex: q, $options: 'i' } }
      ];
    }
    if (browser) query.browser = browser;
    if (riskScore) query.riskScore = { $gte: Number(riskScore) };
    if (dateFrom || dateTo) {
      query.dateAdded = {};
      if (dateFrom) query.dateAdded.$gte = new Date(dateFrom);
      if (dateTo) query.dateAdded.$lte = new Date(dateTo);
    }

    // Sorting
    const sortOptions = {};
    const allowedSort = {
      dateAdded: 'dateAdded',
      popularity: 'installs',
      ratings: 'ratings.average',
      riskScore: 'riskScore'
    };
    if (allowedSort[sortBy]) {
      sortOptions[allowedSort[sortBy]] = sortOrder === 'asc' ? 1 : -1;
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Extension.countDocuments(query);
    const extensions = await Extension.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      page: Number(page),
      limit: Number(limit),
      extensions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/extensions/:id - get extension by ID
router.get('/:id', async (req, res) => {
  try {
    const ext = await Extension.findById(req.params.id);
    if (!ext) return res.status(404).json({ error: 'Extension not found' });
    res.json(ext);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/extensions - add new extension
router.post('/', async (req, res) => {
  try {
    const extData = req.body;
    // run risk scoring
  const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(extData);
  extData.riskScore = riskScore;
  extData.riskLevel = riskLevel;
  extData.flagged = flagged;

    // match client-specific keywords
    try {
      const { matchedKeywords, matchedClients } = await matchExtension(extData);
      if (matchedKeywords.length > 0) {
        extData.matchedKeywords = matchedKeywords;
        extData.matchedClients = matchedClients;
        extData.flagged = true; // flag for review if keyword matched
      }
    } catch (e) {
      console.warn('Keyword matching failed:', e.message || e);
    }

    const ext = new Extension(extData);
    await ext.save();
    res.status(201).json(ext);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/extensions/:id/score - rescore and reflag an extension
router.patch('/:id/score', async (req, res) => {
  try {
    const ext = await Extension.findById(req.params.id);
    if (!ext) return res.status(404).json({ error: 'Extension not found' });
  const { riskScore, riskLevel, flagged } = scoreAndFlagExtension(ext);
  ext.riskScore = riskScore;
  ext.riskLevel = riskLevel;
  ext.flagged = flagged;
    await ext.save();
    res.json(ext);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
