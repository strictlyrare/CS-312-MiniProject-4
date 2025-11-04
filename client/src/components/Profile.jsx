import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Profile({ currentUser, onUserUpdate }) {
  const [form, setForm] = useState({ name: '', password: '' });
  const [message, setMessage] = useState('');
  const [myPosts, setMyPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null); // track post being edited
  const navigate = useNavigate();

  // Load user info and their posts
  useEffect(() => {
    if (currentUser) {
      // Prefill form with current user data
      setForm({ name: currentUser.name || '', password: '' });

      // Fetch all blogs, then filter to this user
      api.get('/blogs').then(res => {
        if (res.data.ok) {
          const mine = res.data.blogs.filter(
            b => b.creator_user_id === currentUser.user_id
          );
          setMyPosts(mine);
        }
      });
    }
  }, [currentUser]);

  if (!currentUser)
    return <p>You must be signed in to view your profile.</p>;

  // Controlled form inputs
  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Handle profile update
  const onSubmit = async e => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await api.put('/auth/update', form);
      if (res.data.ok) {
        setMessage('Profile updated successfully!');
        if (onUserUpdate) onUserUpdate(res.data.user); // refresh name in navbar
      } else {
        setMessage(res.data.error || 'Update failed.');
      }
    } catch (err) {
      setMessage(err.response?.data?.error || 'Update failed.');
    }
  };

  // Handle post deletion
  const deletePost = async id => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      const res = await api.delete(`/blogs/${id}`);
      if (res.data.ok) {
        setMyPosts(myPosts.filter(p => p.blog_id !== id));
      }
    } catch (err) {
      alert('Failed to delete post.');
    }
  };

  // Handle post editing (inline)
  const saveEdit = async e => {
    e.preventDefault();
    try {
      const res = await api.put(`/blogs/${editingPost.blog_id}`, {
        title: editingPost.title,
        body: editingPost.body
      });
      if (res.data.ok) {
        setMyPosts(
          myPosts.map(p =>
            p.blog_id === editingPost.blog_id ? res.data.blog : p
          )
        );
        setEditingPost(null);
      }
    } catch (err) {
      alert('Failed to update post.');
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <button onClick={() => navigate(-1)}>← Back</button>
      <h2>My Profile</h2>

      <p><strong>Username:</strong> {currentUser.user_id}</p>

      <form onSubmit={onSubmit}>
        <label>Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={onChange}
        />

        <label>New Password</label>
        <input
          type="password"
          name="password"
          placeholder="Leave blank to keep current password"
          value={form.password}
          onChange={onChange}
        />

        <button type="submit">Save Changes</button>
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}

      <h3 style={{ marginTop: '2rem' }}>My Posts</h3>

      {myPosts.length === 0 ? (
        <p>You haven’t posted anything yet.</p>
      ) : (
        myPosts.map(post => (
          <div
            key={post.blog_id}
            style={{
              border: '1px solid #ccc',
              borderRadius: '6px',
              padding: '12px',
              marginBottom: '12px',
              backgroundColor: '#fafafa'
            }}
          >
            {editingPost && editingPost.blog_id === post.blog_id ? (
              <form onSubmit={saveEdit}>
                <input
                  type="text"
                  value={editingPost.title}
                  onChange={e =>
                    setEditingPost({ ...editingPost, title: e.target.value })
                  }
                />
                <textarea
                  value={editingPost.body}
                  onChange={e =>
                    setEditingPost({ ...editingPost, body: e.target.value })
                  }
                />
                <button type="submit">Save</button>
                <button type="button" onClick={() => setEditingPost(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <h4>{post.title}</h4>
                <p>{post.body}</p>
                <small>
                  Created on {new Date(post.date_created).toLocaleString()}
                </small>
                <div style={{ marginTop: 8 }}>
                  <button
                    style={{ marginRight: 8 }}
                    onClick={() => setEditingPost(post)}
                  >
                    Edit
                  </button>
                  <button onClick={() => deletePost(post.blog_id)}>Delete</button>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}
