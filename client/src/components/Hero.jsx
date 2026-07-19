import React from 'react';
import { motion } from 'framer-motion';
import { FaRocket, FaFileAlt, FaCheckCircle } from 'react-icons/fa';

const Hero = ({ onStart }) => {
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
                    <span>AI-Powered Resume Optimization</span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="hero-title"
                >
                    Transform Your Resume into a <br />
                    <span className="gradient-text">Job-Winning Machine</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="hero-subtitle"
                >
                    Get an instant ATS score, expert feedback, and a tailored rewrite <br /> using cutting-edge Generative AI.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="hero-actions"
                >
                    <button onClick={onStart} className="btn-primary glow-effect">
                        Analyze My Resume Free
                    </button>

                    <div className="features-list">
                        <span className="feature-item"><FaCheckCircle className="icon" /> 95% Accuracy</span>
                        <span className="feature-item"><FaCheckCircle className="icon" /> Instant Feedback</span>
                        <span className="feature-item"><FaCheckCircle className="icon" /> Executive Rewrites</span>
                    </div>
                </motion.div>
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
                        <div className="chart-placeholder"></div>
                    </div>
                    <div className="approval-badge">
                        <FaFileAlt /> ATS Approved
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
