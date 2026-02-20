import React from 'react';
import './ResultCard.css';

export default function ResultCard({ prediction, confidence, explanation }) {
  const isReal = prediction === 'Real';
  const color = isReal ? '#10b981' : '#ef4444';

  return (
    <div className="result-card">
      <div className={`result-header ${isReal ? 'real' : 'fake'}`}>
        <h2>Analysis Result</h2>
      </div>

      <div className="result-content">
        <div className="result-prediction">
          <span className="prediction-label">Prediction:</span>
          <span className="prediction-value" style={{ color }}>
            {prediction}
          </span>
        </div>

        <div className="confidence-bar">
          <span className="confidence-label">Confidence</span>
          <div className="bar-container">
            <div
              className="bar-fill"
              style={{ width: `${confidence}%`, backgroundColor: color }}
            />
          </div>
          <span className="confidence-value">{Math.round(confidence)}%</span>
        </div>

        <div className="explanation">
          <h3>Why?</h3>
          <p>{explanation}</p>
        </div>
      </div>
    </div>
  );
}
