import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UploadCard from './components/UploadCard';
import ResultsDashboard from './components/ResultsDashboard';
import ResumeEditor from './components/ResumeEditor';
import Footer from './components/Footer';
import Background3D from './components/Background3D';
import { analyzeText, analyzeFile, autoCorrect, generateFresh } from './api';
import './styles/App.css';

const TEMPLATE_IDS = ['modern', 'classic', 'executive', 'minimal'];

function App() {
  const [phase, setPhase] = useState('home'); // home | results | editor
  const [mode, setMode] = useState('analyze'); // analyze | fresh
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');
  const [error, setError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [corrected, setCorrected] = useState(null);
  const [fresh, setFresh] = useState(null);
  const [activeResume, setActiveResume] = useState(null);
  const [activeScore, setActiveScore] = useState(null);
  const [activeMode, setActiveMode] = useState(null);
  const [template, setTemplate] = useState('modern');
  const [jobDescription, setJobDescription] = useState('');
  const [recentJD, setRecentJD] = useState('');

  const resultsRef = useRef(null);
  const editorRef = useRef(null);

  const scrollTo = (ref) => {
    setTimeout(() => ref.current && ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  };

  const runAnalysis = async ({ file, text, jd, mode: m }) => {
    setLoading(true);
    setError(null);
    setLoadingLabel(m === 'fresh' ? 'Building a fresh resume matched to the job...' : 'Parsing resume and scoring against ATS rules...');
    setMode(m);
    setRecentJD(jd || '');
    try {
      if (m === 'fresh') {
        if (!jd || jd.trim().length < 30) {
          throw new Error('For the "Match to a Job" mode, please paste the full job description.');
        }
        const data = await generateFresh(text || '', jd);
        setFresh(data);
        setAnalysis(null);
        setCorrected(null);
        setActiveResume(data.freshResume);
        setActiveScore(data.afterScore);
        setActiveMode('fresh');
        setPhase('editor');
        scrollTo(editorRef);
      } else {
        const data = file ? await analyzeFile(file, jd) : await analyzeText(text || '', jd);
        setAnalysis(data);
        setFresh(null);
        setCorrected(null);
        setActiveResume(null);
        setPhase('results');
        scrollTo(resultsRef);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const runAutoCorrect = async () => {
    if (!analysis) return;
    setLoading(true);
    setError(null);
    setLoadingLabel('Applying ATS fixes — rewriting content, keywords and structure...');
    try {
      const data = await autoCorrect(analysis.resume, recentJD, analysis.ats.score);
      setCorrected(data);
      setActiveResume(data.correctedResume);
      setActiveScore(data.afterScore);
      setActiveMode('autocorrect');
      setPhase('editor');
      scrollTo(editorRef);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const startOver = () => {
    setPhase('home');
    setAnalysis(null);
    setCorrected(null);
    setFresh(null);
    setActiveResume(null);
    setActiveScore(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const beforeScore = analysis ? analysis.ats.score : null;

  return (
    <div className="app-layout">
      <Background3D />
      <Navbar
        activePhase={phase}
        onHome={startOver}
        onJumpResults={phase === 'results' ? () => scrollTo(resultsRef) : null}
        onJumpEditor={phase === 'editor' ? () => scrollTo(editorRef) : null}
      />

      <main className="main-content">
        {/* HERO + UPLOAD (on homepage) */}
        <Hero phase={phase} />

        <section id="upload" className="section-upload">
          <UploadCard
            mode={mode}
            setMode={setMode}
            onAnalyze={runAnalysis}
            loading={loading}
            loadingLabel={loadingLabel}
            error={error}
            onDismissError={() => setError(null)}
          />
        </section>

        {/* RESULTS */}
        <div ref={resultsRef} className="anchor-block" />
        <AnimatePresence mode="wait">
          {phase === 'results' && analysis && (
            <motion.section
              key="results"
              id="results"
              className="section-results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ResultsDashboard
                analysis={analysis}
                onAutoCorrect={runAutoCorrect}
                autoCorrecting={loading && !loadingLabel.includes('Parsing')}
                onStartOver={startOver}
                onUseJD={(jd) => {
                  setJobDescription(jd);
                  setMode('analyze');
                  setPhase('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.section>
          )}
        </AnimatePresence>

        {/* EDITOR */}
        <div ref={editorRef} className="anchor-block" />
        <AnimatePresence mode="wait">
          {phase === 'editor' && activeResume && (
            <motion.section
              key="editor"
              id="editor"
              className="section-editor"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ResumeEditor
                resume={activeResume}
                setResume={setActiveResume}
                template={template}
                setTemplate={setTemplate}
                templates={TEMPLATE_IDS}
                beforeScore={activeMode === 'autocorrect' ? beforeScore : null}
                afterScore={activeScore}
                modeLabel={activeMode}
                changes={corrected ? corrected.changes : null}
                flags={corrected ? corrected.flags : null}
                match={fresh ? fresh.match : null}
                onAnalyzeNew={startOver}
                onFreshMatch={async () => {
                  if (!jobDescription.trim()) {
                    setPhase('home');
                    setMode('fresh');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                  setLoading(true);
                  setError(null);
                  setLoadingLabel('Rebuilding resume around the target job...');
                  try {
                    const data = await generateFresh(activeResume.rawText || '', recentJD || jobDescription);
                    setFresh(data);
                    setActiveResume(data.freshResume);
                    setActiveScore(data.afterScore);
                    setActiveMode('fresh');
                    setRecentJD(recentJD || jobDescription);
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setLoading(false);
                    setLoadingLabel('');
                  }
                }}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

export default App;
