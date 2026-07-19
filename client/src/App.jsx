import React, { useState } from 'react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import Hero from './components/Hero';
import UploadZone from './components/UploadZone';
import ScoreGauge from './components/ScoreGauge';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import './styles/Navbar.css';
import './styles/Hero.css';
import './styles/UploadZone.css';
import './styles/ScoreGauge.css';
import './styles/Footer.css';
import './styles/Global3D.css'; // New Global Styles
import Background3D from './components/Background3D'; // 3D Background
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = async (file) => {
    setLoading(true);
    setError(null);
    setActiveTab('results'); // Switch to results tab explicitly or implicitly

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResumeData(response.data);
    } catch (err) {
      setError("Error analyzing resume. Please try again.");
      console.error(err);
      setActiveTab('upload'); // Go back to upload on error
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Hero onStart={() => setActiveTab('upload')} />;
      case 'upload':
        return (
          <section className="section-container">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-title gradient-text"
            >
              Upload Your Resume
            </motion.h2>
            <UploadZone onFileSelect={handleFileSelect} loading={loading} error={error} />
          </section>
        );
      case 'results':
        return resumeData ? (
          <div className="results-dashboard">
            <div className="dashboard-header">
              <ScoreGauge score={resumeData.ats_score} />
              <div className="score-summary glass-panel">
                <h3>Analysis Summary</h3>
                <p>{resumeData.score_explanation}</p>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="grid-item glass-panel">
                <h3>Critical Fixes</h3>
                <ul>
                  {resumeData.improvements.critical_fixes.map((fix, i) => (
                    <li key={i} className="warning-item">{fix}</li>
                  ))}
                </ul>
              </div>

              <div className="grid-item glass-panel">
                <h3>Keywords Missing</h3>
                <div className="tags">
                  {resumeData.improvements.suggested_keywords.map((kw, i) => (
                    <span key={i} className="tag">{kw}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="full-width-item glass-panel">
              <h3>Executive Summary Draft</h3>
              <p className="summary-text">{resumeData.extracted_data.summary_draft}</p>
            </div>

            <div className="full-width-item glass-panel">
              <h3>Experience Rewrite (XYZ Formula)</h3>
              {resumeData.improvements.rewritten_experience.map((exp, index) => (
                <div key={index} className="comparison-card">
                  <div className="original">
                    <strong>Before:</strong> {exp.original}
                  </div>
                  <div className="improved">
                    <strong>After:</strong> {exp.improved}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <p>No results yet. Please upload a resume first.</p>
            <button onClick={() => setActiveTab('upload')} className="btn-primary">Go to Upload</button>
          </div>
        );
      case 'profile':
        return (
          <div className="section-container">
            <h2>User Profile</h2>
            <p>Login integration coming soon!</p>
          </div>
        );
      default:
        return <Hero onStart={() => setActiveTab('upload')} />;
    }
  };

  return (
    <div className="app-layout">
      <Background3D />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="tab-content"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

export default App;
