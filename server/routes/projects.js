const router = require('express').Router();
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/projectUpload');
const wrap = require('../middleware/wrap');

const full = (q) =>
  q.populate('author', 'name username photo headline').populate('comments.user', 'name username photo');

// GET /api/projects   (main feed)
router.get('/', wrap(async (req, res) => {
  res.json(await full(Project.find().sort('-createdAt').limit(50)));
}));

// GET /api/projects/following   (feed of people I follow)
router.get('/following', auth, wrap(async (req, res) => {
  const me = await User.findById(req.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });
  res.json(await full(Project.find({ author: { $in: me.following } }).sort('-createdAt').limit(50)));
}));

// POST /api/projects (any number of images and up to 2 optional recordings)
router.post('/', auth, upload.fields([
  { name: 'images' },
  { name: 'screenRecordings', maxCount: 2 },
]), wrap(async (req, res) => {
  const { title, description, techStack, liveLink, githubLink } = req.body || {};
  if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim())
    return res.status(400).json({ message: 'Title and description are required' });
  const p = await Project.create({
    author: req.userId,
    title: title.trim(),
    description: description.trim(),
    techStack: typeof techStack === 'string' ? [...new Set(techStack.split(',').map((s) => s.trim()).filter(Boolean))] : [],
    liveLink,
    githubLink,
    images: (req.files?.images || []).map((f) => '/uploads/' + f.filename),
    screenRecordings: (req.files?.screenRecordings || []).map((f) => '/uploads/' + f.filename),
  });
  res.json(await full(Project.findById(p._id)));
}));

// POST /api/projects/:id/like   (toggle)
router.post('/:id/like', auth, wrap(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Project not found' });
  const i = p.likes.findIndex((x) => x.equals(req.userId));
  if (i >= 0) p.likes.splice(i, 1);
  else p.likes.push(req.userId);
  await p.save();
  res.json(await full(Project.findById(p._id)));
}));

// POST /api/projects/:id/comments
router.post('/:id/comments', auth, wrap(async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ message: 'Comment is empty' });
  const p = await Project.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Project not found' });
  p.comments.push({ user: req.userId, text });
  await p.save();
  res.json(await full(Project.findById(p._id)));
}));

// DELETE /api/projects/:id   (owner only)
router.delete('/:id', auth, wrap(async (req, res) => {
  const p = await Project.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Project not found' });
  if (!p.author.equals(req.userId)) return res.status(403).json({ message: 'Not your project' });
  await p.deleteOne();
  res.json({ ok: true });
}));

module.exports = router;
