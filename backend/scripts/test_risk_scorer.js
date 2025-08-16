const { scoreAndFlagExtension } = require('../src/services/riskScorer');

const samples = [
  {
    name: 'Simple AdBlock',
    developer: 'SomeDev',
    permissions: ['tabs','storage'],
    description: 'Lightweight adblock extension',
    keywords: ['adblock','ads'],
    ratings: { average: 4.2, count: 1200 },
    installs: 50000,
    matchedKeywords: [],
    matchedClients: []
  },
  {
    name: 'Suspicious VPN',
    developer: 'badactor',
    permissions: ['proxy','nativeMessaging'],
    description: 'Free VPN and proxy service',
    keywords: ['vpn','proxy'],
    ratings: { average: 2.1, count: 12 },
    installs: 50,
    matchedKeywords: ['vpn'],
    matchedClients: ['clientA']
  },
  {
    name: 'Unknown Tool',
    developer: '',
    permissions: [],
    description: 'Does something useful',
    keywords: [],
    ratings: { average: 4.5, count: 5 },
    installs: 10,
    matchedKeywords: [],
    matchedClients: []
  }
];

for (const s of samples) {
  const out = scoreAndFlagExtension(s);
  console.log('===', s.name, '===');
  console.log('score:', out.riskScore, 'level:', out.riskLevel, 'flagged:', out.flagged);
}
