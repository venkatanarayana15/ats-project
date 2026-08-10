import React from 'react';
import { motion } from 'framer-motion';
import { FaRocket, FaCheckCircle } from 'react-icons/fa';
import { FaGaugeHigh } from 'react-icons/fa6';
import '../styles/Hero.css';

const Hero = ({ phase }) => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="hero-badge"
        >
          <span className="badge-icon"><FaRocket /></span>
          <span>AI-Powered ATS Optimization Engine</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="hero-title"
        >
          Turn Your Resume Into a <br />
          <span className="gradient-text">90+ ATS Score Machine</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="hero-subtitle"
        >
          Upload your resume. Get an instant ATS audit with a score breakdown, auto-correct fixes,
          and a rebuild matched to the exact job description — then download a recruiter-ready PDF.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="hero-actions"
        >
          <div className="features-list">
            <span className="feature-item"><FaCheckCircle className="icon" /> Instant ATS Score</span>
            <span className="feature-item"><FaCheckCircle className="icon" /> Auto-Correct Fixes</span>
            <span className="feature-item"><FaCheckCircle className="icon" /> Job-Match Rebuild</span>
            <span className="feature-item"><FaGaugeHigh className="icon" /> ATS-Safe PDF Export</span>
          </div>
        </motion.div>

        {phase === 'home' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="hero-hint"
          >
            Drop your resume below to get started →
          </motion.p>
        )}
      </div>

      <div className="hero-visual">
        <div className="visual-circle circle-1"></div>
        <div className="visual-circle circle-2"></div>
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          className="document-card glass-panel"
        >
          <div className="doc-header">
            <div className="doc-avatar"></div>
            <div className="doc-lines">
              <div className="line line-short"></div>
              <div className="line line-long"></div>
            </div>
          </div>
          <div className="doc-body">
            <div className="line"></div>
            <div className="line"></div>
            <div className="line"></div>
            <div className="score-chip">
              <span className="chip-score">93</span>
              <span className="chip-label">ATS Score</span>
            </div>
          </div>
          <div className="approval-badge">
            <FaGaugeHigh /> ATS Approved
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
