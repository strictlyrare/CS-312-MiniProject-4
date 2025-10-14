const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Show all posts
router.get('/', async (req, res) => {
  const { rows } = await db.query('SELECT * FROM blogs ORDER BY date_created DESC');
  res.render('index', { posts: rows });
});

// Create post
router.post('/posts', requireAuth, async (req, res) => {
  const user = req.session.user;
  const { title, body } = req.body;
  await db.query(
    'INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created) VALUES ($1,$2,$3,$4,NOW())',
    [user.name, user.user_id, title, body]
  );
  res.redirect('/');
});

// Edit form
router.get('/posts/:id/edit', requireAuth, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM blogs WHERE blog_id=$1', [req.params.id]);
  const post = rows[0];
  if (post.creator_user_id !== req.session.user.user_id) return res.status(403).send('Forbidden');
  res.render('edit', { post });
});

// Update
router.post('/posts/:id', requireAuth, async (req, res) => {
  const { title, body } = req.body;
  await db.query('UPDATE blogs SET title=$1, body=$2 WHERE blog_id=$3', [title, body, req.params.id]);
  res.redirect('/');
});

// Delete
router.post('/posts/:id/delete', requireAuth, async (req, res) => {
  await db.query('DELETE FROM blogs WHERE blog_id=$1', [req.params.id]);
  res.redirect('/');
});

module.exports = router;
