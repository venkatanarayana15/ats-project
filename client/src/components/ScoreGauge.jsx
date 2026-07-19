import React, { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';

const ScoreGauge = ({ score }) => {
    const [currentScore, setCurrentScore] = useState(0);

    useEffect(() => {
        const controls = animate(0, score, {
            duration: 1,
            onUpdate: (latest) => setCurrentScore(Math.round(latest)),
            ease: "easeOut"
        });
        return controls.stop;
    }, [score]);

    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (currentScore / 100) * circumference;

    const getColor = (s) => {
        if (s >= 80) return "#10b981"; // Green
        if (s >= 50) return "#f59e0b"; // Yellow
        return "#ef4444"; // Red
    };

    return (
        <div className="gauge-container glass-panel">
            <svg width="160" height="160" viewBox="0 0 160 160" className="gauge-svg">
                <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    stroke="#334155"
                    strokeWidth="12"
                    fill="transparent"
                />
                <motion.circle
                    cx="80"
                    cy="80"
                    r={radius}
                    stroke={getColor(currentScore)}
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    transform="rotate(-90 80 80)"
                />
            </svg>
            <div className="gauge-text">
                <motion.span
                    key={currentScore}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="score-number"
                    style={{ color: getColor(currentScore) }}
                >
                    {currentScore}
                </motion.span>
                <span className="score-label">ATS Score</span>
            </div>

            <div className="gauge-status">
                {currentScore >= 80 ? "Excellent" : currentScore >= 50 ? "Needs Work" : "Critical"}
            </div>
        </div>
    );
};

export default ScoreGauge;
