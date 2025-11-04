const express = require('express');
const db = require('../../db');   // database connection pool
const router = express.Router();

// Middleware: verify user is logged in
function ensureAuth(req, res, next) {
  if (!req.session.user)
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  next();
}

// Helper: send standardized JSON success responses
function ok(res, data = {}) {
  return res.json({ ok: true, ...data });
}

// Helper: send standardized JSON error responses
function fail(res, message = 'Error', status = 400) {
  return res.status(status).json({ ok: false, error: message });
}

// Show all posts (JSON response)
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM blogs ORDER BY date_created DESC');
    res.json({ ok: true, blogs: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Failed to load posts' });
  }
});

// Create a new blog post
router.post('/', ensureAuth, async (req, res) => {
  try {
    const { title, body } = req.body;

    // Validation: required fields
    if (!title || !body)
      return fail(res, 'Missing fields');

    const user = req.session.user;

    // Insert new post into database
    const { rows } = await db.query(
      'INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1,$2,$3,$4) RETURNING *',
      [user.name, user.user_id, title, body]
    );

    // Respond with created post
    return ok(res, { blog: rows[0] });
  } catch (e) {
    console.error('Create blog error:', e);
    return fail(res, 'Failed to create blog', 500);
  }
});

// Update an existing blog post
router.put('/:id', ensureAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const { title, body } = req.body;
    const user_id = req.session.user.user_id;

    // Verify ownership of blog post
    const own = await db.query(
      'SELECT creator_user_id FROM blogs WHERE blog_id=$1',
      [id]
    );

    if (own.rows.length === 0)
      return fail(res, 'Post not found', 404);

    if (own.rows[0].creator_user_id !== user_id)
      return fail(res, 'Forbidden: not your post', 403);

    // Update the post
    const { rows } = await db.query(
      'UPDATE blogs SET title=$1, body=$2 WHERE blog_id=$3 RETURNING *',
      [title, body, id]
    );

    // Respond with updated post
    return ok(res, { blog: rows[0] });
  } catch (e) {
    console.error('Update blog error:', e);
    return fail(res, 'Failed to update blog', 500);
  }
});

// Delete a blog post
router.delete('/:id', ensureAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const user_id = req.session.user.user_id;

    // Verify ownership of blog post
    const own = await db.query(
      'SELECT creator_user_id FROM blogs WHERE blog_id=$1',
      [id]
    );

    if (own.rows.length === 0)
      return fail(res, 'Post not found', 404);

    if (own.rows[0].creator_user_id !== user_id)
      return fail(res, 'Forbidden: not your post', 403);

    // Delete the post
    await db.query('DELETE FROM blogs WHERE blog_id=$1', [id]);

    // Respond with success
    return ok(res);
  } catch (e) {
    console.error('Delete blog error:', e);
    return fail(res, 'Failed to delete blog', 500);
  }
});

// Export the router to be mounted in src/server.js
module.exports = router;
