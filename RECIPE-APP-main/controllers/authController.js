const jwt = require('jsonwebtoken');
const User = require('../models/User');

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };

exports.showRegister = (req, res) => res.render('register', { error: null });
exports.showLogin = (req, res) => res.render('login', { error: null });

exports.register = async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const fail = (error) => res.status(400).render('register', { error });

  if (!username || password.length < 6) return fail('Enter a username and a password of 6+ characters.');
  if (await User.findOne({ username })) return fail('That username is taken.');
  await User.create({ username, password }); // role is never taken from the form
  res.redirect('/login');
};

exports.login = async (req, res) => {
  const user = await User.findOne({ username: String(req.body.username || '').trim() });
  if (!user || !(await user.comparePassword(String(req.body.password || '')))) {
    return res.status(401).render('login', { error: 'Wrong username or password.' });
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
  res.cookie('token', token, { ...cookieOptions, maxAge: 86400000 });
  res.redirect('/recipes');
};

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions);
  res.redirect('/login');
};
