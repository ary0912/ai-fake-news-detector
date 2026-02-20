import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import './AnalyzePage.css';
import ResultCard from '../components/ResultCard';
import { analysisService } from '../services/api';

export default function AnalyzePage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleAnalyze = async () => {
    if (text.trim().length === 0) {
      setError('Please enter some text to analyze');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await analysisService.analyze(text);
      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze text');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analyze-page">
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="logo">CredCheck</Link>
          <div>
            {user ? (
              <div className="nav-links">
                <Link to="/dashboard">Dashboard</Link>
                <button
                  className="logout-btn"
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/');
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="nav-links">
                <Link to="/login">Login</Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="container analyze-container">
        <div className="analyze-header">
          <h1>Check Your Article</h1>
          <p>Paste any news article or text below to check its credibility</p>
        </div>

        <div className="analyze-form">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the article text here... (minimum 10 characters)"
            className="text-input"
            disabled={loading}
          />

          <div className="char-count">
            {text.length}/5000 characters
          </div>

          {error && <div className="error-message">{error}</div>}

          <Button
            onClick={handleAnalyze}
            disabled={loading || text.trim().length === 0}
            size="lg"
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </Button>
        </div>

        {result && <ResultCard {...result} />}
      </div>
    </div>
  );
}
