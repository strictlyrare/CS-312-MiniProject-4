const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db');
const { requireAuth } = require('../middleware/auth'); // ✅ import middleware
const router = express.Router();

// -------------------- SIGN UP --------------------
router.get('/signup', (req, res) => {
  res.render('signup', { error: null });
});

router.post('/signup', async (req, res) => {
  try {
    const { user_id, password, name } = req.body;

    // Check if user already exists
    const existing = await db.query('SELECT * FROM users WHERE user_id = $1', [user_id]);
    if (existing.rows.length > 0) {
      return res.render('signup', { error: 'User ID already exists. Please choose another.' });
    }

    // Hash password and insert user
    const hash = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (user_id, password, name) VALUES ($1,$2,$3)', [user_id, hash, name]);

    res.redirect('/signin');
  } catch (err) {
    console.error(err);
    res.render('signup', { error: 'Database error. Please try again later.' });
  }
});

// -------------------- SIGN IN --------------------
router.get('/signin', (req, res) => {
  res.render('signin', { next: req.query.next || '/', error: null });
});

router.post('/signin', async (req, res) => {
  try {
    const { user_id, password } = req.body;
    const { rows } = await db.query('SELECT * FROM users WHERE user_id=$1', [user_id]);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.render('signin', { error: 'Invalid credentials', next: '/' });
    }

    // Save user session
    req.session.user = { user_id: user.user_id, name: user.name };
    res.redirect(req.body.next || '/');
  } catch (err) {
    console.error(err);
    res.render('signin', { error: 'Login failed. Please try again later.', next: '/' });
  }
});

// -------------------- SIGN OUT --------------------
router.post('/signout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// -------------------- ACCOUNT (GET + POST) --------------------

// Protect access to account page
router.get('/account', requireAuth, (req, res) => {
  res.render('account', { info: null, error: null });
});

router.post('/account', requireAuth, async (req, res) => {
  try {
    const { new_user_id, new_name, new_password } = req.body;
    const currentId = req.session.user.user_id;
    const updates = [];
    const params = [];

    // Build dynamic SQL update query
    if (new_user_id) {
      updates.push(`user_id=$${params.length + 1}`);
      params.push(new_user_id);
    }

    if (new_name) {
      updates.push(`name=$${params.length + 1}`);
      params.push(new_name);
    }

    if (new_password) {
      const hash = await bcrypt.hash(new_password, 10);
      updates.push(`password=$${params.length + 1}`);
      params.push(hash);
    }

    // Prevent empty updates
    if (updates.length === 0) {
      return res.render('account', { info: 'Nothing to update.', error: null, user: req.session.user });
    }

    // Update database
    params.push(currentId);
    console.log('Updating user:', currentId, updates, params);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE user_id=$${params.length}`, params);

    // Update session if user_id or name changed
    if (new_user_id) req.session.user.user_id = new_user_id;
    if (new_name) req.session.user.name = new_name;

    // Sync locals for immediate template update
    res.locals.user = req.session.user;

    // Render with updated user info
    res.render('account', {
      info: 'Account updated successfully!',
      error: null,
      user: req.session.user
    });

  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.render('account', { info: 'User ID already exists. Please choose another.', error: null, user: req.session.user });
    }
    res.render('account', { info: 'Database error. Please try again later.', error: null, user: req.session.user });
  }
});


module.exports = router;
