import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function SignUp({ onSignedUp }) {
  const [form, setForm] = useState({ user_id: '', password: '', name: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async e => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/signup', form)
      if (res.data.ok) {
        onSignedUp(res.data.user)
        navigate('/') // Redirect to homepage
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Sign up failed')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h3>Sign Up</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <label>User ID</label><br />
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

      <label>Name</label><br />
      <input
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={onChange}
        required
      /><br />

      <button type="submit">Create Account</button>
    </form>
  )
}
