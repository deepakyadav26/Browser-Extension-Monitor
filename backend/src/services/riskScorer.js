// Risk scoring and flagging logic for browser extensions

const HIGH_RISK_PERMISSIONS = [
  'tabs', 'webRequest', 'webRequestBlocking', 'history', 'cookies', 'management', 'nativeMessaging', 'clipboardWrite', 'clipboardRead', 'downloads', 'proxy', 'host_permissions'
];

// Words that commonly appear in fraudulent/suspicious descriptions
const SUSPICIOUS_KEYWORDS = [
  'adblock', 'vpn', 'crypto', 'wallet', 'proxy', 'unlock', 'hack', 'free', 'unblock', 'bypass', 'cheat', 'steal', 'inject', 'remote', 'monitor', 'spy'
];

// Known malicious developer identifiers (developer name, id or email fragments)
// This should be configurable in production (env, DB), kept small here for demo
const KNOWN_MALICIOUS_DEVS = [
  'badactor', 'maliciousdev', 'suspicious@example.com'
];

function computeRiskLevel(score) {
  if (score >= 70) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

function scoreAndFlagExtension(extension) {
  let riskScore = 0;
  let flagged = false;

  // 1. High-risk permissions
  if (Array.isArray(extension.permissions)) {
    const risky = extension.permissions.filter(p => HIGH_RISK_PERMISSIONS.includes(p));
    // each high-risk permission adds more weight
    riskScore += risky.length * 12;
    if (risky.length >= 2) flagged = true;
  }

  // 2. Known malicious developer
  if (extension.developer) {
    const devLower = String(extension.developer).toLowerCase();
    if (KNOWN_MALICIOUS_DEVS.some(d => devLower.includes(d))) {
      riskScore += 50;
      flagged = true;
    }
  }

  // 3. Suspicious keywords in name/description/keywords or matchedKeywords
  const text = `${extension.name || ''} ${extension.description || ''} ${(extension.keywords || []).join(' ')} ${(extension.matchedKeywords || []).join(' ')}`.toLowerCase();
  let matchedSuspicious = 0;
  SUSPICIOUS_KEYWORDS.forEach(word => { if (text.includes(word)) matchedSuspicious++; });
  if (matchedSuspicious > 0) {
    riskScore += matchedSuspicious * 12;
    flagged = true;
  }

  // 4. Keyword matches for clients (higher weight if matches multiple clients)
  if (Array.isArray(extension.matchedClients) && extension.matchedClients.length > 0) {
    riskScore += extension.matchedClients.length * 10;
    flagged = true;
  }

  // 5. Low ratings
  if (extension.ratings && extension.ratings.average !== undefined) {
    if (extension.ratings.average < 3) {
      riskScore += 18;
      flagged = true;
    } else if (extension.ratings.average < 4) {
      riskScore += 8;
    }
  }

  // 6. Few installs
  if (extension.installs !== undefined) {
    if (extension.installs < 1000) {
      riskScore += 8;
      if (extension.installs < 100) flagged = true;
    }
  }

  // 7. New developer (no developer or suspicious short name)
  if (!extension.developer || String(extension.developer).length < 3) {
    riskScore += 8;
    flagged = true;
  }

  // 8. Recently added (less than 30 days old)
  if (extension.dateAdded) {
    const daysOld = (Date.now() - new Date(extension.dateAdded).getTime()) / (1000 * 60 * 60 * 24);
    if (daysOld < 30) {
      riskScore += 4;
    }
  }

  // Clamp and compute human level
  if (riskScore > 100) riskScore = 100;
  const riskLevel = computeRiskLevel(riskScore);

  return { riskScore, riskLevel, flagged };
}

module.exports = { scoreAndFlagExtension, computeRiskLevel, KNOWN_MALICIOUS_DEVS };


