const Keyword = require('../models/Keyword');

// Load keywords grouped by client from DB
async function loadKeywordsByClient() {
  const rows = await Keyword.find();
  const map = new Map();
  for (const r of rows) {
    const client = r.client || 'global';
    if (!map.has(client)) map.set(client, []);
    map.get(client).push(r.keyword.toLowerCase());
  }
  return map;
}

// Given extension data (name, description, developer, keywords), return matched keywords and clients
async function matchExtension(extension) {
  const text = `${extension.name || ''} ${extension.description || ''} ${(extension.keywords || []).join(' ')}`.toLowerCase();
  const map = await loadKeywordsByClient();
  const matchedKeywords = new Set();
  const matchedClients = new Set();

  for (const [client, keywords] of map.entries()) {
    for (const kw of keywords) {
      if (!kw) continue;
      if (text.includes(kw)) {
        matchedKeywords.add(kw);
        matchedClients.add(client);
      }
    }
  }

  return { matchedKeywords: Array.from(matchedKeywords), matchedClients: Array.from(matchedClients) };
}

module.exports = { matchExtension, loadKeywordsByClient };
