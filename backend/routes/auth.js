const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

function readCredentials(body = {}) {
  const { email, password } = body;
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) return null;
  if (typeof password !== 'string' || password.length < 6) return null;
  return { email: email.trim().toLowerCase(), password };
}
const BAD_INPUT = 'Enter a valid email and a password of at least 6 characters';

router.post('/signup', wrap(async (req, res) => {
  const data = readCredentials(req.body);
  if (!data) return res.status(400).json({ message: BAD_INPUT });
  if (await User.findOne({ email: data.email })) {
    return res.status(409).json({ message: 'That email is already registered' });
  }
  const user = await User.create({ email: data.email, password: await bcrypt.hash(data.password, 10) });
  res.status(201).json({ token: sign(user), email: user.email });
}));

router.post('/login', wrap(async (req, res) => {
  const data = readCredentials(req.body);
  if (!data) return res.status(400).json({ message: BAD_INPUT });
  const user = await User.findOne({ email: data.email });
  if (!user || !(await bcrypt.compare(data.password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json({ token: sign(user), email: user.email });
}));

module.exports = router;
