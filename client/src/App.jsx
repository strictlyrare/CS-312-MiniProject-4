import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import SignIn from './components/SignIn'
import SignUp from './components/SignUp'
import PostList from './components/PostList'
import BlogPostForm from './components/BlogPostForm'
import EditPost from './components/EditPost'
import Profile from './components/Profile'
import api from './api'

export default function App() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/auth/me').then(r => {
      if (r.data.ok) setUser(r.data.user)
    })
  }, [])

  const signOut = async () => {
    await api.post('/auth/signout')
    setUser(null)
    navigate('/signin')
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 16 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2><Link to="/">MiniProject4</Link></h2>

        <nav style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {!user && <Link to="/signin">Sign In</Link>}
            {!user && <Link to="/signup">Sign Up</Link>}
            {user && (
            <>
                <span>Hello, {user.name}</span>
                <Link to="/">Home</Link>
                <Link to="/profile">My Profile</Link>
                <button onClick={signOut}>Sign Out</button>
            </>
            )}
        </nav>
        </header>

      <Routes>
        <Route path="/" element={
            <>
            {user && <BlogPostForm onCreated={() => {}} />}
            <PostList currentUser={user} />
            </>
        }
        />
        <Route path="/edit/:id" element={<EditPost />} />
        <Route path="/profile" element={<Profile currentUser={user} onUserUpdate={setUser} />} />
        <Route path="/signin" element={user ? <Navigate to="/" /> : <SignIn onSignedIn={setUser} />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <SignUp onSignedUp={setUser} />} />
      </Routes>
    </div>
  )
}
