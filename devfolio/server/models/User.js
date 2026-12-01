const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['developer', 'recruiter'], default: 'developer' },

    headline: String,
    bio: String,
    location: String,
    photo: String,
    githubUsername: String,
    links: { github: String, linkedin: String, website: String },

    skills: [{ name: String, endorsedBy: [{ type: ObjectId, ref: 'User' }] }],
    education: [{ school: String, degree: String, years: String }],
    experience: [{ company: String, role: String, years: String, description: String }],

    followers: [{ type: ObjectId, ref: 'User' }],
    following: [{ type: ObjectId, ref: 'User' }],
    shortlist: [{ type: ObjectId, ref: 'User' }], // used by recruiters
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
