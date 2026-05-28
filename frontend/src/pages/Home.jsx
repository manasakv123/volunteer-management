import React from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/home.css'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="home-wrapper">

      {/* Navbar */}
      <nav className="home-nav">
        <div className="home-nav-logo">
          <span className="logo-heart">❤️</span>
          <span className="logo-text">VolunteerHub</span>
        </div>
        <div className="home-nav-actions">
          <button className="btn-login" onClick={() => navigate('/login')}>Login</button>
          <button className="btn-register" onClick={() => navigate('/register')}>Register</button>
        </div>
      </nav>

      {/* Hero */}
      <div className="home-hero">
        <div className="hero-left">
          <h1 className="hero-title">
            Join and Manage<br />Community Events
          </h1>
          <p className="hero-subtitle">
            Organize, volunteer, and track all your<br />
            community activities in one place.
          </p>
          <button className="btn-get-started" onClick={() => navigate('/register')}>
            Get Started
          </button>
        </div>
      </div>

    </div>
  )
}
