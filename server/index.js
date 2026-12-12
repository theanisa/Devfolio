require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();
const isMongoPermissionError = (err) =>
  err.code === 13 || err.code === 8000 || err.codeName === 'Unauthorized' ||
  /not allowed to do action|not authorized/i.test(err.message || '');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Uploaded images are stored in /server/uploads and served at /uploads/...
fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found' }));

// Keep API errors predictable, including errors thrown before route handlers
// (for example malformed JSON and Multer upload limits).
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const label = field === 'username' || field === 'email' ? field : 'Email or username';
    return res.status(409).json({ message: `${label} already taken` });
  }
  if (isMongoPermissionError(err)) {
    console.error('MongoDB permission error:', err.message);
    return res.status(503).json({ message: 'The database account is missing permissions. Grant it readWrite access to the DevFolio database.' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err.name === 'CastError' || err.name === 'BSONError') {
    return res.status(400).json({ message: 'Invalid identifier or value' });
  }
  if (err.name === 'MulterError') {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? err.field === 'screenRecordings'
        ? 'Screen recordings must be 100 MB or smaller'
        : 'Images must be 5 MB or smaller'
      : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
        ? 'You can upload any number of images and at most 2 screen recordings'
        : 'Invalid image upload';
    return res.status(status).json({ message });
  }
  if (err.code === 'INVALID_FILE_TYPE') {
    return res.status(400).json({ message: err.message });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  console.error('API error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required. Set it in server/.env.');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  throw new Error('JWT_SECRET must be set to at least 16 characters in server/.env.');
}

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    // Catch credentials that can connect to the cluster but cannot access app data.
    await mongoose.connection.db.collection('users').findOne({}, { projection: { _id: 1 } });
    console.log('MongoDB connected and application database permissions verified');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    if (isMongoPermissionError(err)) {
      console.error('MongoDB connected, but the configured database user cannot read DevFolio.users. Grant the user readWrite access to the DevFolio database, then restart the server.');
    } else {
      console.error('MongoDB startup failed:', err.message);
    }
    await mongoose.disconnect().catch(() => {});
    process.exitCode = 1;
  }
}

start();
