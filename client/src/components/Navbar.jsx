import React from 'react';
import { motion } from 'framer-motion';
import { FaHome, FaChartLine, FaFileAlt } from 'react-icons/fa';
import '../styles/Navbar.css';

const Navbar = ({ onHome, onJumpResults, onJumpEditor }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="navbar-desktop glass-panel"
      >
        <div className="nav-logo" onClick={scrollToTop}>
          <span className="logo-icon">ATS</span>
          <span className="logo-text">ProMax</span>
          <span className="logo-badge">90+</span>
        </div>

        <div className="nav-links">
          <button className="nav-item" onClick={onHome}>
            <span className="nav-label">Home</span>
          </button>
          <button className="nav-item" onClick={onJumpResults}>
            <span className="nav-label">ATS Score</span>
          </button>
          <button className="nav-item" onClick={onJumpEditor}>
            <span className="nav-label">Editor & Templates</span>
          </button>
        </div>

        <div className="nav-cta">
          <button className="btn-primary-sm" onClick={onHome}>
            <FaFileAlt /> Analyze Free
          </button>
        </div>
      </motion.nav>

      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="navbar-mobile glass-panel"
      >
        <div className="nav-links-mobile">
          <button className="nav-item-mobile" onClick={onHome}>
            <span className="nav-icon"><FaHome /></span>
            <span className="nav-label-mobile">Home</span>
          </button>
          <button className="nav-item-mobile" onClick={onJumpResults}>
            <span className="nav-icon"><FaChartLine /></span>
            <span className="nav-label-mobile">Score</span>
          </button>
          <button className="nav-item-mobile" onClick={onJumpEditor}>
            <span className="nav-icon"><FaFileAlt /></span>
            <span className="nav-label-mobile">Editor</span>
          </button>
        </div>
      </motion.nav>
    </>
  );
};

export default Navbar;
