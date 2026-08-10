import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCloudArrowUp, FaFilePdf, FaFileWord, FaFileLines, FaClipboardList, FaWandMagicSparkles, FaMagnifyingGlass, FaSpinner } from 'react-icons/fa6';
import '../styles/UploadCard.css';

const MAX_SIZE = 10 * 1024 * 1024;

function fileIcon(name) {
  const ext = (name || '').split('.').pop().toLowerCase();
  if (ext === 'pdf') return <FaFilePdf className="f-type-icon pdf" />;
  if (ext === 'docx' || ext === 'doc') return <FaFileWord className="f-type-icon doc" />;
  return <FaFileLines className="f-type-icon txt" />;
}

const UploadCard = ({ mode, setMode, onAnalyze, loading, loadingLabel, error, onDismissError }) => {
  const [file, setFile] = useState(null);
  const [textMode, setTextMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [jd, setJd] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    const ext = (f.name || '').split('.').pop().toLowerCase();
    if (!['pdf', 'docx', 'doc', 'txt'].includes(ext)) {
      onDismissError();
      alert('Unsupported file type. Please upload PDF, DOCX or TXT.');
      return;
    }
    if (f.size > MAX_SIZE) {
      alert('File is too large. Maximum size is 10MB.');
      return;
    }
    setFile(f);
  };

  const submit = () => {
    const jdValue = jd.trim();
    if (!file && !textMode) {
      alert('Please upload a resume file or switch to paste mode.');
      return;
    }
    if (textMode && pastedText.trim().length < 40) {
      alert('Please paste your resume text (at least a few lines).');
      return;
    }
    onAnalyze({
      file: file || null,
      text: textMode ? pastedText : '',
      jd: jdValue,
      mode
    });
  };

  return (
    <div className="upload-card glass-panel">
      {/* Mode toggle */}
      <div className="mode-toggle">
        <button
          className={`mode-btn ${mode === 'analyze' ? 'active' : ''}`}
          onClick={() => setMode('analyze')}
        >
          <FaMagnifyingGlass /> Audit My Resume
          <span className="mode-sub">Score + issues + auto-correct</span>
        </button>
        <button
          className={`mode-btn ${mode === 'fresh' ? 'active' : ''}`}
          onClick={() => setMode('fresh')}
        >
          <FaWandMagicSparkles /> Match to a Job
          <span className="mode-sub">Rebuild resume for a job posting</span>
        </button>
      </div>

      {/* Source picker */}
      <div className="source-row">
        <div className="source-tabs">
          <button
            className={`source-tab ${!textMode ? 'active' : ''}`}
            onClick={() => { setTextMode(false); setPastedText(''); }}
          >
            <FaCloudArrowUp /> Upload File
          </button>
          <button
            className={`source-tab ${textMode ? 'active' : ''}`}
            onClick={() => { setTextMode(true); setFile(null); }}
          >
            <FaClipboardList /> Paste Text
          </button>
        </div>

        {!textMode ? (
          <div
            className={`dropzone ${isDragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
            onClick={() => inputRef.current && inputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragActive(false); handleFile(e.dataTransfer.files[0]); }}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={(e) => handleFile(e.target.files[0])}
              hidden
            />
            {file ? (
              <div className="file-pill">
                {fileIcon(file.name)}
                <div className="file-meta">
                  <strong>{file.name}</strong>
                  <span>{(file.size / 1024).toFixed(0)} KB · click to change</span>
                </div>
              </div>
            ) : (
              <div className="dropzone-inner">
                <FaCloudArrowUp className="dz-icon" />
                <p><strong>Drag & drop</strong> your resume here or <span className="browse-link">browse</span></p>
                <p className="dz-hint">PDF · DOCX · TXT — up to 10MB</p>
              </div>
            )}
          </div>
        ) : (
          <textarea
            className="paste-area"
            placeholder="Paste your resume text here... (copy everything from your current resume)"
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={6}
          />
        )}
      </div>

      {/* Job description */}
      <div className="jd-row">
        <div className="jd-header">
          <label>Target Job Description</label>
          {mode === 'fresh'
            ? <span className="jd-required">required for job matching</span>
            : <span className="jd-optional">optional — improves keyword scoring</span>}
        </div>
        <textarea
          className="jd-area"
          placeholder={mode === 'fresh'
            ? 'Paste the full job description here. We will extract the exact keywords, skills and requirements and rebuild your resume around them.'
            : 'Paste the job description to check keyword match, or leave empty for a general ATS audit.'}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={4}
        />
      </div>

      <button className="btn-analyze" onClick={submit} disabled={loading}>
        {loading ? (
          <>
            <FaSpinner className="spin" /> {loadingLabel || 'Working...'}
          </>
        ) : mode === 'fresh' ? (
          <>
            <FaWandMagicSparkles /> Build My Job-Matched Resume
          </>
        ) : (
          <>
            <FaMagnifyingGlass /> Analyze My Resume
          </>
        )}
      </button>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="upload-error"
          >
            {error}
            <button onClick={onDismissError} className="error-dismiss">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadCard;
