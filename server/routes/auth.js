const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const clean = (doc) => {
  const u = doc.toObject();
  delete u.password;
  return u;
};

// POST /api/auth/register
router.post('/register', wrap(async (req, res) => {
  const { name, username, email, password, role } = req.body || {};
  if ([name, username, email, password].some((value) => typeof value !== 'string' || !value.trim()))
    return res.status(400).json({ message: 'All fields are required' });
  const cleanName = name.trim();
  const cleanUsername = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length > 80)
    return res.status(400).json({ message: 'Name must be 80 characters or fewer' });
  if (!/^[a-z0-9_-]{3,20}$/.test(cleanUsername))
    return res.status(400).json({ message: 'Username: 3-20 letters, numbers, - or _' });
  if (password.length < 6 || password.length > 128)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254)
    return res.status(400).json({ message: 'Enter a valid email address' });

  const exists = await User.findOne({
    $or: [{ email: cleanEmail }, { username: cleanUsername }],
  });
  if (exists) return res.status(409).json({ message: 'Email or username already taken' });

  const user = await User.create({
    name: cleanName,
    username: cleanUsername,
    email: cleanEmail,
    password: await bcrypt.hash(password, 10),
    role: role === 'recruiter' ? 'recruiter' : 'developer',
  });
  res.json({ token: sign(user._id), user: clean(user) });
}));

// POST /api/auth/login
router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(400).json({ message: 'Wrong email or password' });
  res.json({ token: sign(user._id), user: clean(user) });
}));

// GET /api/auth/me  (current logged-in user)
router.get('/me', auth, wrap(async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}));

module.exports = router;
