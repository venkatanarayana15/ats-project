import React from 'react';
import { motion } from 'framer-motion';
import { FaWandMagicSparkles, FaCircleCheck, FaTriangleExclamation, FaCircleXmark, FaCircleInfo, FaRotateLeft, FaFileLines } from 'react-icons/fa6';
import ScoreGauge from './ScoreGauge';
import '../styles/ResultsDashboard.css';

const severityMeta = {
  critical: { icon: <FaCircleXmark />, label: 'Critical', cls: 'sev-critical' },
  major: { icon: <FaTriangleExclamation />, label: 'Major', cls: 'sev-major' },
  minor: { icon: <FaCircleInfo />, label: 'Minor', cls: 'sev-minor' }
};

function IssueRow({ issue, index }) {
  const meta = severityMeta[issue.severity] || severityMeta.minor;
  return (
    <motion.div
      className={`issue-row ${meta.cls}`}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="issue-icon">{meta.icon}</div>
      <div className="issue-body">
        <div className="issue-title-row">
          <span className="issue-badge">{meta.label}</span>
          <strong>{issue.title}</strong>
        </div>
        <p>{issue.description}</p>
        <div className="issue-fix"><span className="fix-label">Fix:</span> {issue.fix}</div>
      </div>
    </motion.div>
  );
}

const ResultsDashboard = ({ analysis, onAutoCorrect, autoCorrecting, onStartOver }) => {
  const ats = analysis.ats;
  const resume = analysis.resume;
  const jd = analysis.jd;

  return (
    <div className="results-wrap">
      <div className="results-heading">
        <div>
          <h2 className="section-title">
            ATS <span className="gradient-text">Analysis Report</span>
          </h2>
          <p className="section-sub">
            {resume.name ? `${resume.name} · ` : ''}resume parsed and scored against {jd ? 'the target job description' : 'ATS best practices'}
          </p>
        </div>
        <button className="btn-ghost" onClick={onStartOver}><FaRotateLeft /> New Resume</button>
      </div>

      <div className="results-top">
        <div className="gauge-card glass-panel">
          <ScoreGauge score={ats.score} />
          <div className="score-note">
            {ats.score >= 90
              ? 'This resume is ready for most ATS filters.'
              : ats.score >= 75
                ? 'Strong resume — a few fixes to reach 90+.'
                : 'This resume will likely be filtered out. Auto-correct it.'}
          </div>
        </div>

        <div className="breakdown-card glass-panel">
          <h3 className="card-title">Score Breakdown</h3>
          <div className="breakdown-list">
            {ats.breakdown.map((b) => (
              <div className="break-row" key={b.key}>
                <div className="break-head">
                  <span className="break-label">{b.label}</span>
                  <span className="break-val">{b.earned}/{b.max}</span>
                </div>
                <div className="break-bar">
                  <motion.div
                    className={`break-fill ${b.earned / b.max >= 0.8 ? 'good' : b.earned / b.max >= 0.5 ? 'mid' : 'bad'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(b.earned / b.max) * 100}%` }}
                    transition={{ duration: 0.9, delay: 0.2 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="kw-card glass-panel">
          <h3 className="card-title">
            {jd ? 'Keyword Match vs. Job' : 'Skills Detected'}
          </h3>
          {jd ? (
            <>
              <p className="kw-stat">
                <strong>{ats.keywordMeta.hits}</strong> / {ats.keywordMeta.total} target keywords found
              </p>
              {ats.keywordMeta.matched.length > 0 && (
                <div className="kw-group">
                  <span className="kw-label good-label">Matched</span>
                  <div className="tags">
                    {ats.keywordMeta.matched.slice(0, 14).map((k, i) => (
                      <span className="tag good" key={i}>{k}</span>
                    ))}
                  </div>
                </div>
              )}
              {ats.keywordMeta.missing.length > 0 && (
                <div className="kw-group">
                  <span className="kw-label bad-label">Missing — add these</span>
                  <div className="tags">
                    {ats.keywordMeta.missing.slice(0, 14).map((k, i) => (
                      <span className="tag bad" key={i}>{k}</span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="tags">
              {(resume.skills || []).slice(0, 20).map((s, i) => (
                <span className="tag good" key={i}>{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="issues-card glass-panel">
        <div className="issues-head">
          <h3 className="card-title">What Needs to Change</h3>
          <div className="sev-counts">
            {Object.entries(ats.severityCounts).map(([sev, n]) => (
              n > 0 && (
                <span className={`sev-count ${sev}`} key={sev}>
                  {severityMeta[sev].label}: {n}
                </span>
              )
            ))}
          </div>
        </div>
        {ats.issues.length === 0 ? (
          <div className="no-issues">
            <FaCircleCheck /> No critical issues found!
          </div>
        ) : (
          <div className="issues-list">
            {ats.issues.slice(0, 14).map((issue, i) => (
              <IssueRow issue={issue} index={i} key={i} />
            ))}
          </div>
        )}

        <div className="autocorrect-cta">
          <motion.button
            className="btn-autocorrect"
            onClick={onAutoCorrect}
            disabled={autoCorrecting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <FaWandMagicSparkles />
            {autoCorrecting ? 'Applying fixes...' : 'Auto-Correct My Resume — Hit 90+'}
          </motion.button>
          <p className="cta-note">
            The engine rewrites weak bullets, adds job keywords, restructures skills,
            writes a strong summary and fixes formatting — then exports an ATS-safe PDF.
          </p>
        </div>
      </div>

      <div className="summary-card glass-panel">
        <h3 className="card-title"><FaFileLines /> Detected Profile</h3>
        <div className="detected-grid">
          <div className="detected-item"><span>Name</span><strong>{resume.name || '—'}</strong></div>
          <div className="detected-item"><span>Email</span><strong>{resume.contact.email || '—'}</strong></div>
          <div className="detected-item"><span>Phone</span><strong>{resume.contact.phone || '—'}</strong></div>
          <div className="detected-item"><span>Location</span><strong>{resume.contact.location || '—'}</strong></div>
          <div className="detected-item"><span>Experience</span><strong>{resume.experience.length} roles</strong></div>
          <div className="detected-item"><span>Education</span><strong>{resume.education.length ? resume.education[0].degree || 'Detected' : '—'}</strong></div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;
