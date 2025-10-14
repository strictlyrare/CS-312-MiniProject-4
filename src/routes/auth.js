const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const router = express.Router();

// Sign up
router.get('/signup', (_, res) => res.render('signup'));
router.post('/signup', async (req, res) => {
  const { user_id, password, name } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await db.query('INSERT INTO users (user_id, password, name) VALUES ($1,$2,$3)', [user_id, hash, name]);
  res.redirect('/signin');
});

// Sign in (GET)
router.get('/signin', (req, res) => {
  res.render('signin', { next: req.query.next || '/', error: null });
});

// Sign in (POST)
router.post('/signin', async (req, res) => {
  const { user_id, password } = req.body;
  const { rows } = await db.query('SELECT * FROM users WHERE user_id=$1', [user_id]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.render('signin', { error: 'Invalid credentials', next: '/' }); // 👈 Add next here
  }

  req.session.user = { user_id: user.user_id, name: user.name };
  res.redirect(req.body.next || '/'); // 👈 redirect to next if it exists
});

// Sign out
router.post('/signout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// Account update
router.get('/account', (req, res) => res.render('account'));
router.post('/account', async (req, res) => {
  const { new_user_id, new_password } = req.body;
  const currentId = req.session.user.user_id;
  const updates = [];
  const params = [];

  if (new_user_id) { updates.push('user_id=$1'); params.push(new_user_id); }
  if (new_password) {
    const hash = await bcrypt.hash(new_password, 10);
    updates.push(`password=$${params.length + 1}`);
    params.push(hash);
  }
  params.push(currentId);
  await db.query(`UPDATE users SET ${updates.join(',')} WHERE user_id=$${params.length}`, params);
  res.render('account', { info: 'Updated!' });
});

module.exports = router;
