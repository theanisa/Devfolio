const router = require('express').Router();
const User = require('../models/User');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const wrap = require('../middleware/wrap');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const parse = (v, fallback) => {
  if (v === undefined || v === '') return fallback;
  try { return JSON.parse(v); } catch {
    const error = new Error('Profile data is malformed JSON');
    error.status = 400;
    throw error;
  }
};
const card = 'name username photo headline skills';

// GET /api/users/search?q=&skill=   (developer directory + filter)
router.get('/search', wrap(async (req, res) => {
  const { q, skill } = req.query;
  const filter = { role: 'developer' };
  if (q) {
    const r = new RegExp(esc(q), 'i');
    filter.$or = [{ name: r }, { username: r }, { headline: r }];
  }
  if (skill) filter['skills.name'] = new RegExp(esc(skill), 'i');
  res.json(await User.find(filter).select(card).limit(50));
}));

// GET /api/users/shortlist   (recruiter's saved developers)
router.get('/shortlist', auth, wrap(async (req, res) => {
  const me = await User.findById(req.userId).populate('shortlist', card);
  if (!me) return res.status(404).json({ message: 'User not found' });
  if (me.role !== 'recruiter') return res.status(403).json({ message: 'Recruiters only' });
  res.json(me.shortlist);
}));

// POST /api/users/shortlist/:id   (toggle, recruiters only)
router.post('/shortlist/:id', auth, wrap(async (req, res) => {
  const me = await User.findById(req.userId);
  if (!me) return res.status(404).json({ message: 'User not found' });
  if (me.role !== 'recruiter') return res.status(403).json({ message: 'Recruiters only' });
  const target = await User.findById(req.params.id);
  if (!target || target.role !== 'developer') return res.status(404).json({ message: 'Developer not found' });
  const i = me.shortlist.findIndex((x) => x.equals(req.params.id));
  if (i >= 0) me.shortlist.splice(i, 1);
  else me.shortlist.push(req.params.id);
  await me.save();
  res.json({ shortlist: me.shortlist });
}));

// PUT /api/users/me   (edit own profile; multipart because of the photo)
router.put('/me', auth, upload.single('photo'), wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const b = req.body;
  ['name', 'headline', 'bio', 'location', 'githubUsername'].forEach((k) => {
    if (b[k] !== undefined) user[k] = b[k];
  });
  if (b.links) {
    const links = parse(b.links, {});
    if (!links || typeof links !== 'object' || Array.isArray(links)) return res.status(400).json({ message: 'Links must be an object' });
    user.links = links;
  }
  if (b.education) {
    const education = parse(b.education, []);
    if (!Array.isArray(education)) return res.status(400).json({ message: 'Education must be a list' });
    user.education = education;
  }
  if (b.experience) {
    const experience = parse(b.experience, []);
    if (!Array.isArray(experience)) return res.status(400).json({ message: 'Experience must be a list' });
    user.experience = experience;
  }
  if (b.skills) {
    const names = parse(b.skills, []);
    if (!Array.isArray(names) || names.some((n) => typeof n !== 'string')) return res.status(400).json({ message: 'Skills must be a list of names' });
    // keep existing endorsements for skills that are still in the list
    user.skills = [...new Set(names.map((n) => n.trim()).filter(Boolean))].map((n) => {
      const old = user.skills.find((s) => s.name.toLowerCase() === n.toLowerCase());
      return old ? { _id: old._id, name: old.name, endorsedBy: old.endorsedBy } : { name: n, endorsedBy: [] };
    });
  }
  if (req.file) user.photo = '/uploads/' + req.file.filename;
  await user.save();
  const u = user.toObject();
  delete u.password;
  res.json(u);
}));

// POST /api/users/:id/follow   (toggle)
router.post('/:id/follow', auth, wrap(async (req, res) => {
  if (req.params.id === req.userId)
    return res.status(400).json({ message: "You can't follow yourself" });
  const [me, target] = await Promise.all([User.findById(req.userId), User.findById(req.params.id)]);
  if (!me) return res.status(404).json({ message: 'User not found' });
  if (!target) return res.status(404).json({ message: 'User not found' });
  if (me.following.some((x) => x.equals(target._id))) {
    me.following.pull(target._id);
    target.followers.pull(me._id);
  } else {
    me.following.push(target._id);
    target.followers.push(me._id);
  }
  await Promise.all([me.save(), target.save()]);
  res.json({ followers: target.followers });
}));

// POST /api/users/:username/endorse/:skillId   (toggle)
router.post('/:username/endorse/:skillId', auth, wrap(async (req, res) => {
  const target = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!target) return res.status(404).json({ message: 'User not found' });
  if (target._id.equals(req.userId))
    return res.status(400).json({ message: "You can't endorse your own skill" });
  const skill = target.skills.id(req.params.skillId);
  if (!skill) return res.status(404).json({ message: 'Skill not found' });
  const i = skill.endorsedBy.findIndex((x) => x.equals(req.userId));
  if (i >= 0) skill.endorsedBy.splice(i, 1);
  else skill.endorsedBy.push(req.userId);
  await target.save();
  res.json({ skills: target.skills });
}));

// GET /api/users/:username   (public profile + their projects) -- keep this LAST
router.get('/:username', wrap(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).select('-password -shortlist');
  if (!user) return res.status(404).json({ message: 'User not found' });
  const projects = await Project.find({ author: user._id })
    .sort('-createdAt')
    .populate('author', 'name username photo headline')
    .populate('comments.user', 'name username photo');
  res.json({ user, projects });
}));

module.exports = router;
