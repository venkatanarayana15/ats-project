import React, { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';
import '../styles/ScoreGauge.css';

const ScoreGauge = ({ score, size = 170, showLabel = true }) => {
  const [currentScore, setCurrentScore] = useState(0);

  useEffect(() => {
    const controls = animate(0, score, {
      duration: 1,
      onUpdate: (latest) => setCurrentScore(Math.round(latest)),
      ease: "easeOut"
    });
    return controls.stop;
  }, [score]);

  const radius = (size / 2) - 14;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (currentScore / 100) * circumference;

  const getColor = (s) => {
    if (s >= 90) return "#10b981";
    if (s >= 75) return "#22d3ee";
    if (s >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const grade = (s) => (s >= 90 ? 'ATS-Approved' : s >= 75 ? 'Good' : s >= 50 ? 'Needs Work' : 'Critical');

  return (
    <div className="gauge-wrap">
      <div className="gauge-container">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="gauge-svg">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={getColor(score)} />
              <stop offset="100%" stopColor={score >= 75 ? "#10b981" : getColor(score)} />
            </linearGradient>
          </defs>
          <circle cx={cx} cy={cy} r={radius} stroke="#1e293b" strokeWidth="13" fill="transparent" />
          <motion.circle
            cx={cx}
            cy={cy}
            r={radius}
            stroke="url(#gaugeGrad)"
            strokeWidth="13"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </svg>
        <div className="gauge-text">
          <motion.span
            key={currentScore}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            className="score-number"
            style={{ color: getColor(currentScore), fontSize: size * 0.24 }}
          >
            {currentScore}
          </motion.span>
          {showLabel && <span className="score-label">ATS Score</span>}
        </div>
      </div>
      <div className="gauge-grade" style={{ color: getColor(score) }}>
        {grade(score)}
      </div>
    </div>
  );
};

export default ScoreGauge;
