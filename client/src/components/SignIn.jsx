import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function SignIn({ onSignedIn }) {
  const [form, setForm] = useState({ user_id: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async e => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/signin', form)
      if (res.data.ok) {
        onSignedIn(res.data.user)
        navigate('/') // Redirect to homepage
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Sign in failed')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h3>Sign In</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <label>User ID </label><br />
      <input
        name="user_id"
        placeholder="User ID"
        value={form.user_id}
        onChange={onChange}
        required
      /><br />

      <label>Password</label><br />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={form.password}
        onChange={onChange}
        required
      /><br />

      <button type="submit">Sign In</button>
    </form>
  )
}
