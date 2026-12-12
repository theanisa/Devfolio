const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const projectSchema = new mongoose.Schema(
  {
    author: { type: ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    techStack: [String],
    liveLink: String,
    githubLink: String,
    images: [String],
    screenRecordings: [String],
    likes: [{ type: ObjectId, ref: 'User' }],
    comments: [
      {
        user: { type: ObjectId, ref: 'User' },
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
