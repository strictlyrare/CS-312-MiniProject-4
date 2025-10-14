function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/signin');
  next();
}

function injectUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
}

module.exports = { requireAuth, injectUser };
