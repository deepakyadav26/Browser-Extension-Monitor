const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/extension_monitor';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const extensionsRouter = require('./routes/extensions');
const keywordsRouter = require('./routes/keywords');

app.use('/api/extensions', extensionsRouter);
app.use('/api/keywords', keywordsRouter);

// Start scheduler (cron jobs) when app boots
try {
  require('./scheduler');
} catch (e) {
  console.warn('Failed to start scheduler:', e.message || e);
}

module.exports = app;

