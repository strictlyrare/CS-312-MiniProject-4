import React, { useState } from 'react'
import api from '../api'

export default function BlogPostForm({ onCreated }) {
  const [form, setForm] = useState({ title: '', body: '' })
  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })
  const onSubmit = async e => {
    e.preventDefault()
    await api.post('/blogs', form)
    setForm({ title: '', body: '' })
    onCreated && onCreated()
    window.location.reload()
  }
  return (
    <form onSubmit={onSubmit}>
      <h3>Create a Post</h3>
      <input name="title" placeholder="Title" value={form.title} onChange={onChange} />
      <textarea name="body" placeholder="Body" value={form.body} onChange={onChange} /><br />
      <button type="submit">Post</button>
    </form>
  )
}
