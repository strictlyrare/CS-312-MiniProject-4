import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'

export default function EditPost() {
  const { id } = useParams()
  const [form, setForm] = useState({ title: '', body: '' })
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/blogs').then(res => {
      const p = res.data.blogs.find(b => String(b.blog_id) === String(id))
      if (p) setForm({ title: p.title, body: p.body })
    })
  }, [id])

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async e => {
    e.preventDefault()
    await api.put('/blogs/' + id, form)
    navigate('/')
  }

  return (
    <form onSubmit={onSubmit}>
      <h3>Edit Post</h3>
      <input name="title" value={form.title} onChange={onChange} />
      <textarea name="body" value={form.body} onChange={onChange} />
      <button type="submit">Save</button>
    </form>
  )
}
