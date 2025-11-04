import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

export default function PostList({ currentUser }) {
  const [posts, setPosts] = useState([])

  useEffect(() => {
    api.get('/blogs').then(res => {
      if (res.data.ok) setPosts(res.data.blogs)
    })
  }, [])

  const canEdit = p => currentUser && p.creator_user_id === currentUser.user_id

  const doDelete = async id => {
    if (!confirm('Delete this post?')) return
    await api.delete('/blogs/' + id)
    setPosts(posts.filter(p => p.blog_id !== id))
  }

  return (
    <div>
      <h3>All Posts</h3>
      {posts.map(p => (
        <article key={p.blog_id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 12 }}>
          <h4>{p.title}</h4>
          <p>{p.body}</p>
          <small>By {p.creator_name} on {new Date(p.date_created).toLocaleString()}</small>
          <div style={{ marginTop: 8 }}>
            {canEdit(p) && <Link to={`/edit/${p.blog_id}`}>Edit</Link>}
            {canEdit(p) && <button onClick={() => doDelete(p.blog_id)} style={{ marginLeft: 8 }}>Delete</button>}
          </div>
        </article>
      ))}
    </div>
  )
}
