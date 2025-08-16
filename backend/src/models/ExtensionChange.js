const mongoose = require('mongoose');

const ExtensionChangeSchema = new mongoose.Schema({
  extensionId: { type: String, required: true, index: true },
  browser: { type: String, enum: ['chrome','firefox'], required: true },
  changeType: { type: String, enum: ['create','update','rescore','keyword-update'], required: true },
  before: { type: mongoose.Schema.Types.Mixed },
  after: { type: mongoose.Schema.Types.Mixed },
  changedAt: { type: Date, default: Date.now },
  changedBy: { type: String, default: 'system' }
});

module.exports = mongoose.model('ExtensionChange', ExtensionChangeSchema);
