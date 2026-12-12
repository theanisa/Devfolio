const fs = require('fs');
const multer = require('multer');
const path = require('path');

const destination = path.join(__dirname, '..', 'uploads');
const limitsByField = {
  images: 5 * 1024 * 1024,
  screenRecordings: 100 * 1024 * 1024,
};

// Multer's built-in fileSize limit applies to every field. This storage engine
// keeps the smaller image limit while allowing larger screen recordings.
const storage = {
  _handleFile(req, file, callback) {
    const maxBytes = limitsByField[file.fieldname];
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    const filepath = path.join(destination, filename);
    let size = 0;
    let finished = false;
    const output = fs.createWriteStream(filepath, { flags: 'wx' });

    const fail = (error) => {
      if (finished) return;
      finished = true;
      const cleanup = () => fs.unlink(filepath, () => callback(error));
      if (output.closed) cleanup();
      else output.once('close', cleanup);
      output.destroy();
    };

    file.stream.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        const error = new Error('Uploaded file is too large');
        error.code = 'LIMIT_FILE_SIZE';
        error.field = file.fieldname;
        file.stream.unpipe(output);
        fail(error);
      }
    });
    output.on('error', fail);
    output.on('finish', () => {
      if (finished) return;
      finished = true;
      callback(null, { destination, filename, path: filepath, size });
    });
    file.stream.pipe(output);
  },

  _removeFile(req, file, callback) {
    fs.unlink(file.path, callback);
  },
};

module.exports = multer({
  storage,
  fileFilter: (req, file, callback) => {
    const validImage = file.fieldname === 'images' && file.mimetype.startsWith('image/');
    const validRecording = file.fieldname === 'screenRecordings' && file.mimetype.startsWith('video/');
    if (validImage || validRecording) return callback(null, true);
    const error = new Error('Upload images or video screen recordings only');
    error.code = 'INVALID_FILE_TYPE';
    callback(error);
  },
});
