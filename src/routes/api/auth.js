const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../../db');   // database connection pool
const router = express.Router();

// Helper: send standardized JSON success responses
function ok(res, data = {}) {
  return res.json({ ok: true, ...data });
}

// Helper: send standardized JSON error responses 
function fail(res, message = 'Error', status = 400) {
  return res.status(status).json({ ok: false, error: message });
}

// Registers a new user
router.post('/signup', async (req, res) => {
  try {
    const { user_id, password, name } = req.body;

    // Validation: all fields required
    if (!user_id || !password || !name)
      return fail(res, 'Missing fields');

    // Check if user_id already exists
    const { rowCount } = await db.query(
      'SELECT 1 FROM users WHERE user_id=$1',
      [user_id]
    );
    if (rowCount > 0)
      return fail(res, 'User already exists', 409);

    // Hash password using bcrypt
    const hashed = await bcrypt.hash(password, 10);

    // Insert new user into database
    await db.query(
      'INSERT INTO users (user_id, password, name) VALUES ($1,$2,$3)',
      [user_id, hashed, name]
    );

    // Create a session for the new user
    req.session.user = { user_id, name };

    // Respond with success and user data
    return ok(res, { user: req.session.user });

  } catch (e) {
    console.error('Signup error:', e);
    return fail(res, 'Signup failed', 500);
  }
});

// Logs in an existing user
router.post('/signin', async (req, res) => {
  try {
    const { user_id, password } = req.body;

    // Validation: all fields required
    if (!user_id || !password)
      return fail(res, 'Missing credentials');

    // Fetch user by ID
    const { rows } = await db.query(
      'SELECT user_id, password, name FROM users WHERE user_id=$1',
      [user_id]
    );

    if (rows.length === 0)
      return fail(res, 'Invalid credentials', 401);

    const user = rows[0];

    // Compare plaintext password with stored hash
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return fail(res, 'Invalid credentials', 401);

    // Store user info in session (no password)
    req.session.user = { user_id: user.user_id, name: user.name };

    // Respond with session user
    return ok(res, { user: req.session.user });

  } catch (e) {
    console.error('Signin error:', e);
    return fail(res, 'Signin failed', 500);
  }
});

// Logs out the current user (destroys session)
router.post('/signout', (req, res) => {
  req.session.destroy(() => ok(res));
});

// Returns current logged-in user (if any)
router.get('/me', (req, res) => {
  // If not logged in, return
  if (!req.session.user)
    return ok(res, { user: null });

  // If logged in, return user info
  return ok(res, { user: req.session.user });
});

// Updates user info (name and/or password)
router.put('/update', async (req, res) => {
  try {
    if (!req.session.user) {
      return fail(res, 'Unauthorized', 401);
    }

    const { name, password } = req.body;
    const user_id = req.session.user.user_id;

    if (!name && !password) {
      return fail(res, 'No changes provided', 400);
    }

    let query = 'UPDATE users SET ';
    const params = [];
    let index = 1;

    if (name) {
      query += `name=$${index++}`;
      params.push(name);
    }

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      if (name) query += ', ';
      query += `password=$${index++}`;
      params.push(hashed);
    }

    query += ` WHERE user_id=$${index} RETURNING user_id, name`;
    params.push(user_id);

    const { rows } = await db.query(query, params);

    // Update session user with new data
    req.session.user = rows[0];

    return ok(res, { user: rows[0] });
  } catch (err) {
    console.error('Update profile error:', err);
    return fail(res, 'Failed to update profile', 500);
  }
});


//Export the router to be mounted in src/server.js
module.exports = router;
