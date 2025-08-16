const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
	average: { type: Number, default: 0 },
	count: { type: Number, default: 0 }
}, { _id: false });

const ExtensionSchema = new mongoose.Schema({
	name: { type: String, required: true },
	developer: { type: String, default: '' },
	browser: { type: String, enum: ['chrome', 'firefox'], required: true },
	description: { type: String, default: '' },
	permissions: { type: [String], default: [] },
	ratings: { type: RatingSchema, default: () => ({}) },
	installs: { type: Number, default: 0 },
	extensionId: { type: String, index: true },
	storeUrl: { type: String, default: '' },
	iconUrl: { type: String, default: '' },
	keywords: { type: [String], default: [] },
	matchedKeywords: { type: [String], default: [] },
	matchedClients: { type: [String], default: [] },
	dateAdded: { type: Date, default: Date.now },
	dateFetched: { type: Date, default: Date.now },
	riskScore: { type: Number, default: 0 },
	riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
	flagged: { type: Boolean, default: false }
});

// Text index to support search by name, description, developer and keywords
ExtensionSchema.index({ name: 'text', description: 'text', developer: 'text', keywords: 'text' });
// Indexes for common filters
ExtensionSchema.index({ riskScore: 1 });
ExtensionSchema.index({ flagged: 1 });
ExtensionSchema.index({ matchedClients: 1 });

module.exports = mongoose.model('Extension', ExtensionSchema);
