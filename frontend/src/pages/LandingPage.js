import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return (
    <div className="landing-page">
      <nav className="navbar-landing">
        <div className="container">
          <div className="logo">CredCheck</div>
          <div className="nav-right">
            {user ? (
              <>
                <span className="welcome">Welcome, {user.name}!</span>
                <Link to="/analyze" className="nav-btn">Analyze</Link>
                <Link to="/dashboard" className="nav-btn">Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-btn">Login</Link>
                <Link to="/register" className="nav-btn register-btn">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <h1>Is This News Real or Fake?</h1>
          <p>Use AI to check the credibility of any article instantly</p>
          <div className="hero-cta">
            <Button size="lg" onClick={() => navigate(user ? '/analyze' : '/register')}>
              {user ? 'Start Analyzing' : 'Get Started Free'}
            </Button>
          </div>
        </div>
      </header>

      <section className="features">
        <div className="container">
          <h2>How It Works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Paste Text</h3>
              <p>Copy and paste any news article or text</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>AI Analysis</h3>
              <p>Our ML model analyzes the content</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✅</div>
              <h3>Get Results</h3>
              <p>Real vs Fake with confidence score</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <h2>Ready to Check?</h2>
          <p>Start analyzing articles in seconds</p>
          <Button size="lg" onClick={() => navigate(user ? '/analyze' : '/register')}>
            {user ? 'Go to Analyzer' : 'Create Free Account'}
          </Button>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 CredCheck. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
