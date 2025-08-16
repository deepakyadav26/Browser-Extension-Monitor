const mongoose = require('mongoose');

const KeywordSchema = new mongoose.Schema({
  keyword: { type: String, required: true, unique: true },
  client: { type: String }, // Optional: associate with a client/user
  dateAdded: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Keyword', KeywordSchema);


