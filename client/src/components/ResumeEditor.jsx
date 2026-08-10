import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaDownload, FaFileLines, FaPlus, FaTrash, FaWandMagicSparkles, FaMagnifyingGlass, FaChevronDown, FaGaugeHigh, FaArrowRight, FaClipboardCheck } from 'react-icons/fa6';
import ResumePreview from './ResumePreview';
import { downloadPDF } from '../api';
import '../styles/ResumeEditor.css';

const TEMPLATE_OPTIONS = [
  { id: 'modern', name: 'Modern', desc: 'Clean teal accents' },
  { id: 'classic', name: 'Classic', desc: 'Timeless serif' },
  { id: 'executive', name: 'Executive', desc: 'Bold & corporate' },
  { id: 'minimal', name: 'Minimal', desc: 'Compact & clean' }
];

const EMPTY_SKILL = 'Add skill...';

function SkillEditor({ skillsByCategory, onChange }) {
  const cats = Object.keys(skillsByCategory || {});
  const updateCat = (cat, skills) => {
    const next = { ...skillsByCategory, [cat]: skills };
    if (!skills.length) delete next[cat];
    onChange(next);
  };
  const addSkill = (cat, name) => {
    const v = name.trim();
    if (!v) return;
    updateCat(cat, [...(skillsByCategory[cat] || []), v]);
  };
  const addCategory = () => {
    const name = prompt('New skill category name (e.g. "Certifications", "Design"):');
    if (name && name.trim()) {
      onChange({ ...skillsByCategory, [name.trim()]: [] });
    }
  };

  return (
    <div className="skill-editor">
      {cats.map((cat) => (
        <div className="skill-cat" key={cat}>
          <div className="skill-cat-head">
            <input
              className="skill-cat-name"
              value={cat}
              onChange={(e) => {
                const next = { ...skillsByCategory };
                next[e.target.value] = next[cat];
                delete next[cat];
                onChange(next);
              }}
            />
          </div>
          <div className="skill-chips">
            {(skillsByCategory[cat] || []).map((s, i) => (
              <span className="skill-chip" key={i}>
                {s}
                <button
                  className="chip-remove"
                  onClick={() => updateCat(cat, skillsByCategory[cat].filter((_, j) => j !== i))}
                >×</button>
              </span>
            ))}
            <input
              className="chip-add"
              placeholder={EMPTY_SKILL}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  addSkill(cat, e.target.value);
                  e.target.value = '';
                }
              }}
              onBlur={(e) => {
                if (e.target.value.trim()) {
                  addSkill(cat, e.target.value);
                  e.target.value = '';
                }
              }}
            />
          </div>
        </div>
      ))}
      <button className="btn-add-cat" onClick={addCategory}><FaPlus /> Add skill group</button>
    </div>
  );
}

function EntryEditor({ entries, onChange, isProject = false, isEducation = false }) {
  const updateEntry = (i, patch) => {
    const next = entries.map((e, j) => (j === i ? { ...e, ...patch } : e));
    onChange(next);
  };
  return (
    <div className="entry-editor">
      {(entries || []).map((e, i) => (
        <div className="entry-edit-card" key={i}>
          <div className="entry-grid">
            {isEducation ? (
              <>
                <input className="inp" placeholder="Degree (e.g. B.S. Computer Science)" value={e.degree || ''} onChange={(ev) => updateEntry(i, { degree: ev.target.value })} />
                <input className="inp" placeholder="School" value={e.school || ''} onChange={(ev) => updateEntry(i, { school: ev.target.value })} />
              </>
            ) : (
              <>
                <input className="inp" placeholder={isProject ? 'Project name' : 'Job title'} value={e.title || ''} onChange={(ev) => updateEntry(i, { title: ev.target.value })} />
                <input className="inp" placeholder={isProject ? 'Stack / link' : 'Company'} value={e.org || ''} onChange={(ev) => updateEntry(i, { org: ev.target.value })} />
              </>
            )}
            <input className="inp" placeholder="Dates (e.g. 2020 – Present)" value={e.date || ''} onChange={(ev) => updateEntry(i, { date: ev.target.value })} />
          </div>
          {!isEducation && (
            <textarea
              className="bullets-area"
              rows={3}
              placeholder="One achievement bullet per line"
              value={(e.bullets || []).join('\n')}
              onChange={(ev) => updateEntry(i, { bullets: ev.target.value.split('\n') })}
            />
          )}
          <button className="entry-remove" onClick={() => onChange(entries.filter((_, j) => j !== i))}>
            <FaTrash /> Remove
          </button>
        </div>
      ))}
      <button
        className="btn-add-entry"
        onClick={() => onChange([
          ...entries,
          isEducation ? { degree: '', school: '', date: '', bullets: [] }
            : { title: '', org: '', date: '', bullets: [] }
        ])}
      >
        <FaPlus /> Add {isEducation ? 'education' : isProject ? 'project' : 'position'}
      </button>
    </div>
  );
}

const ResumeEditor = ({
  resume,
  setResume,
  template,
  setTemplate,
  templates,
  beforeScore,
  afterScore,
  modeLabel,
  changes,
  flags,
  match,
  onAnalyzeNew,
  onFreshMatch
}) => {
  const [showChanges, setShowChanges] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const [activeTab, setActiveTab] = useState('edit'); // edit | preview

  const set = (patch) => setResume({ ...resume, ...patch });
  const setContact = (patch) => set({ contact: { ...(resume.contact || {}), ...patch } });

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const url = await downloadPDF(resume, template);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(resume.name || 'resume').replace(/[^a-z0-9]+/gi, '_').toLowerCase()}_ATS_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      setDownloadError('PDF download failed. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const modeInfo = {
    autocorrect: { label: 'Auto-Corrected', cls: 'mode-autocorrect', icon: <FaWandMagicSparkles /> },
    fresh: { label: 'Job-Matched Rebuild', cls: 'mode-fresh', icon: <FaClipboardCheck /> }
  }[modeLabel] || { label: 'Custom', cls: '', icon: <FaFileLines /> };

  const input = (cls, placeholder, value, onChange) => (
    <input className={`inp ${cls || ''}`} placeholder={placeholder} value={value || ''} onChange={onChange} />
  );

  return (
    <div className="editor-wrap">
      <div className="editor-heading">
        <div>
          <div className="mode-pill-wrap">
            <span className={`mode-pill ${modeInfo.cls}`}>{modeInfo.icon} {modeInfo.label}</span>
            {match && <span className="mode-pill match-target">Target: {match.jdTitle}</span>}
          </div>
          <h2 className="section-title">Resume <span className="gradient-text">Editor</span></h2>
          <p className="section-sub">Review the improvements, tweak anything, pick a template, and download your ATS-ready PDF.</p>
        </div>
        <div className="editor-actions">
          <button className="btn-ghost" onClick={onAnalyzeNew}><FaMagnifyingGlass /> New Analysis</button>
          <button className="btn-ghost" onClick={onFreshMatch}><FaWandMagicSparkles /> Re-match to Job</button>
        </div>
      </div>

      {/* Score bar */}
      {(beforeScore != null || afterScore != null) && (
        <div className="score-bar glass-panel">
          {beforeScore != null && (
            <>
              <div className="score-cell">
                <span className="score-cell-label">Before</span>
                <span className="score-cell-val before">{beforeScore}</span>
              </div>
              <FaArrowRight className="score-arrow" />
            </>
          )}
          <div className="score-cell">
            <span className="score-cell-label">After Auto-Correction</span>
            <span className="score-cell-val after">{afterScore ?? '—'}</span>
          </div>
          {(afterScore || 0) >= 90 && (
            <div className="score-pass">
              <FaGaugeHigh /> 90+ ATS Approved — ready to submit anywhere
            </div>
          )}
        </div>
      )}

      {(changes && changes.length > 0) && (
        <div className="changes-panel glass-panel">
          <button className="changes-toggle" onClick={() => setShowChanges(!showChanges)}>
            <span><FaWandMagicSparkles /> What the ATS engine fixed</span>
            <FaChevronDown className={`chev ${showChanges ? 'open' : ''}`} />
          </button>
          {showChanges && (
            <ul className="changes-list">
              {changes.map((ch, i) => (
                <li key={i} className={`change-item ${ch.type}`}>
                  <span className="change-cat">{ch.category}</span> {ch.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {flags && flags.length > 0 && (
        <div className="flags-panel glass-panel">
          <strong>Needs your attention:</strong>
          <ul>
            {flags.map((f, i) => (
              <li key={i}><b>[{f.field}]</b> {f.note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Template picker */}
      <div className="template-bar">
        <span className="template-label">Template:</span>
        {TEMPLATE_OPTIONS.filter((t) => templates.includes(t.id)).map((t) => (
          <button
            key={t.id}
            className={`template-btn ${template === t.id ? 'active' : ''}`}
            onClick={() => setTemplate(t.id)}
            title={t.desc}
          >
            <span className={`tp-swatch tp-${t.id}`}>
              <span className="tp-line tp-name" />
              <span className="tp-line" />
              <span className="tp-line short" />
            </span>
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Tabs on mobile */}
      <div className="editor-tabs">
        <button className={`etab ${activeTab === 'edit' ? 'active' : ''}`} onClick={() => setActiveTab('edit')}>Edit Fields</button>
        <button className={`etab ${activeTab === 'preview' ? 'active' : ''}`} onClick={() => setActiveTab('preview')}>Preview</button>
      </div>

      <div className="editor-layout">
        {/* Left: form */}
        <div className={`editor-form ${activeTab === 'preview' ? 'hidden' : ''}`}>
          {/* Header */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Header</h4>
            <div className="form-grid-2">
              {input('', 'Full Name', resume.name, (e) => set({ name: e.target.value }))}
              {input('', 'Professional Headline', resume.title, (e) => set({ title: e.target.value }))}
            </div>
            <div className="form-grid-3">
              {input('', 'Email', resume.contact?.email, (e) => setContact({ email: e.target.value }))}
              {input('', 'Phone', resume.contact?.phone, (e) => setContact({ phone: e.target.value }))}
              {input('', 'Location', resume.contact?.location, (e) => setContact({ location: e.target.value }))}
            </div>
            <div className="form-grid-2">
              {input('', 'LinkedIn URL', resume.contact?.linkedin, (e) => setContact({ linkedin: e.target.value }))}
              {input('', 'GitHub URL', resume.contact?.github, (e) => setContact({ github: e.target.value }))}
            </div>
          </div>

          {/* Summary */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Professional Summary</h4>
            <textarea
              className="summary-area"
              rows={3}
              value={resume.summary || ''}
              onChange={(e) => set({ summary: e.target.value })}
            />
          </div>

          {/* Skills */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Skills</h4>
            <SkillEditor skillsByCategory={resume.skillsByCategory || {}} onChange={(skillsByCategory) => set({ skillsByCategory })} />
          </div>

          {/* Experience */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Work Experience</h4>
            <EntryEditor entries={resume.experience || []} onChange={(experience) => set({ experience })} />
          </div>

          {/* Projects */}
          {resume.projects && resume.projects.length > 0 && (
            <div className="form-card glass-panel">
              <h4 className="form-title">Projects</h4>
              <EntryEditor isProject entries={resume.projects || []} onChange={(projects) => set({ projects })} />
            </div>
          )}

          {/* Education */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Education</h4>
            <EntryEditor isEducation entries={resume.education || []} onChange={(education) => set({ education })} />
          </div>

          {/* Certifications & languages */}
          <div className="form-card glass-panel">
            <h4 className="form-title">Certifications & Languages</h4>
            <div className="form-grid-2">
              {input('', 'Certifications (comma separated)', (resume.certifications || []).join(', '), (e) => set({ certifications: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }))}
              {input('', 'Languages (comma separated)', (resume.languages || []).join(', '), (e) => set({ languages: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }))}
            </div>
          </div>
        </div>

        {/* Right: preview */}
        <div className={`editor-preview ${activeTab === 'preview' ? 'active' : ''}`}>
          <div className="preview-toolbar">
            <span className="preview-note"><FaFileLines /> Live preview — updates as you type</span>
            <motion.button
              className="btn-download"
              onClick={handleDownload}
              disabled={downloading}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <FaDownload /> {downloading ? 'Preparing PDF...' : 'Download ATS PDF'}
            </motion.button>
          </div>
          {downloadError && <div className="download-error">{downloadError}</div>}
          <div className="preview-stage">
            <ResumePreview resume={resume} template={template} />
          </div>
          <div className="ats-tips">
            <strong>Why this passes ATS:</strong> single column · standard fonts · clear section headings ·
            action verbs · job keywords embedded · contact header. PDF is text-based and parseable by
            Workday, Greenhouse, Lever, Taleo and similar systems.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeEditor;
