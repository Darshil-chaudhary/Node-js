const jwt = require('jsonwebtoken');

// Verify the token cookie and attach its user info to req.user
exports.loadUser = (req, res, next) => {
  req.user = null;
  if (req.cookies.token) {
    try {
      req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    } catch {
      res.clearCookie('token');
    }
  }
  res.locals.user = req.user;
  next();
};

exports.requireAuth = (req, res, next) => (req.user ? next() : res.redirect('/login'));

exports.requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).send('Access denied.');
