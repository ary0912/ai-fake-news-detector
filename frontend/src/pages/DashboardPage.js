import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import './DashboardPage.css';
import { historyService } from '../services/api';

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadHistory();
  }, [page]);

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await historyService.getHistory(page);
      setAnalyses(response.data.data.analyses);
      setTotal(response.data.data.pagination.total);
    } catch (err) {
      setError('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="logo">CredCheck</Link>
          <div className="nav-links">
            <Link to="/analyze">Analyze</Link>
            <Link to="/dashboard" className="active">Dashboard</Link>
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
        </div>
      </nav>

      <div className="container dashboard-container">
        <div className="dashboard-header">
          <h1>Your Analysis History</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading your analyses...</div>
        ) : analyses.length === 0 ? (
          <div className="empty-state">
            <h2>No analyses yet</h2>
            <p>Start analyzing articles to see them here</p>
            <Link to="/analyze">
              <Button>Go to Analyzer</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="analyses-list">
              {analyses.map((analysis) => (
                <div key={analysis.id} className="analysis-item">
                  <div className="analysis-header">
                    <div className={`prediction-badge ${analysis.prediction.toLowerCase()}`}>
                      {analysis.prediction}
                    </div>
                    <span className="confidence">{Math.round(analysis.confidence)}% confidence</span>
                    <span className="date">
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="explanation">{analysis.explanation}</p>
                  <details className="text-details">
                    <summary>View Full Text</summary>
                    <div className="text-content">
                      {/* Truncate text for display */}
                      {analysis.text.substring(0, 200)}...
                    </div>
                  </details>
                </div>
              ))}
            </div>

            {total > 0 && (
              <div className="pagination">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="btn-pagination"
                >
                  Previous
                </button>
                <span className="page-info">
                  Page {page}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={analyses.length === 0}
                  className="btn-pagination"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
