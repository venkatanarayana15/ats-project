import React from 'react';
import '../styles/ResumePreview.css';

const TEMPLATE_STYLES = {
  modern: { font: "'Helvetica Neue', Helvetica, Arial, sans-serif", accent: '#0f7670', serif: false },
  classic: { font: "'Times New Roman', Times, serif", accent: '#1e1e1e', serif: true },
  executive: { font: "'Helvetica Neue', Helvetica, Arial, sans-serif", accent: '#0c4a6e', serif: false, caps: true },
  minimal: { font: "'Helvetica Neue', Helvetica, Arial, sans-serif", accent: '#2d3748', serif: false }
};

const isPlaceholder = (v) => /your\.email@example\.com|555\) 000|your-profile|your-handle|City, State/.test(String(v || ''));

function Section({ title, children, accent, caps }) {
  return (
    <div className="rp-section">
      <div className="rp-section-title" style={{ color: accent }}>
        {caps ? title.toUpperCase() : title.toUpperCase()}
      </div>
      <div className="rp-section-line" style={{ borderColor: accent }} />
      {children}
    </div>
  );
}

const ResumePreview = ({ resume, template }) => {
  const t = TEMPLATE_STYLES[template] || TEMPLATE_STYLES.modern;
  const c = resume.contact || {};
  const contactParts = [];
  if (c.email && !isPlaceholder(c.email)) contactParts.push(c.email);
  if (c.phone && !isPlaceholder(c.phone)) contactParts.push(c.phone);
  if (c.linkedin && !isPlaceholder(c.linkedin)) contactParts.push(c.linkedin);
  if (c.github && !isPlaceholder(c.github)) contactParts.push(c.github);
  if (c.location && !isPlaceholder(c.location)) contactParts.push(c.location);
  if (!contactParts.length) contactParts.push('your.email@example.com | +1 (555) 000-0000');

  const skillsCat = resume.skillsByCategory || {};

  return (
    <div className="rp-page" style={{ fontFamily: t.font }}>
      <div className="rp-header">
        <h1 className="rp-name">{resume.name || 'Your Name'}</h1>
        {resume.title && <div className="rp-title" style={{ color: t.accent }}>{resume.title}</div>}
        <div className="rp-contact">{contactParts.join('   |   ')}</div>
      </div>

      {resume.summary && (
        <Section title="Professional Summary" accent={t.accent} caps={t.caps}>
          <p className="rp-text">{resume.summary}</p>
        </Section>
      )}

      {Object.keys(skillsCat).length > 0 && (
        <Section title="Technical Skills" accent={t.accent} caps={t.caps}>
          {Object.keys(skillsCat).map((cat) => (
            skillsCat[cat] && skillsCat[cat].length > 0 ? (
              <div className="rp-skill-row" key={cat}>
                <span className="rp-skill-cat">{cat}:</span> {skillsCat[cat].join(', ')}
              </div>
            ) : null
          ))}
        </Section>
      )}

      {resume.experience && resume.experience.length > 0 && (
        <Section title="Work Experience" accent={t.accent} caps={t.caps}>
          {resume.experience.map((exp, i) => (
            <div className="rp-entry" key={i}>
              <div className="rp-entry-head">
                <strong className="rp-entry-title">{exp.title || 'Role Title'}</strong>
                {exp.date && <span className="rp-entry-date">{exp.date}</span>}
              </div>
              {exp.org && <div className="rp-entry-org">{exp.org}</div>}
              <ul className="rp-bullets">
                {(exp.bullets || []).map((b, j) => (
                  <li key={j}>{String(b || '').replace(/^[•\-–—*]\s*/, '')}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {resume.projects && resume.projects.length > 0 && (
        <Section title="Projects" accent={t.accent} caps={t.caps}>
          {resume.projects.map((p, i) => (
            <div className="rp-entry" key={i}>
              <div className="rp-entry-head">
                <strong className="rp-entry-title">{p.title || 'Project'}</strong>
                {p.date && <span className="rp-entry-date">{p.date}</span>}
              </div>
              {p.org && <div className="rp-entry-org">{p.org}</div>}
              <ul className="rp-bullets">
                {(p.bullets || []).map((b, j) => (
                  <li key={j}>{String(b || '').replace(/^[•\-–—*]\s*/, '')}</li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      {resume.education && resume.education.length > 0 && (
        <Section title="Education" accent={t.accent} caps={t.caps}>
          {resume.education.map((ed, i) => (
            <div className="rp-entry" key={i}>
              <div className="rp-entry-head">
                <strong className="rp-entry-title">{ed.degree || 'Degree'}</strong>
                {ed.date && <span className="rp-entry-date">{ed.date}</span>}
              </div>
              {ed.school && <div className="rp-entry-org">{ed.school}</div>}
            </div>
          ))}
        </Section>
      )}

      {resume.certifications && resume.certifications.length > 0 && (
        <Section title="Certifications" accent={t.accent} caps={t.caps}>
          <p className="rp-text">{resume.certifications.join('   |   ')}</p>
        </Section>
      )}

      {resume.languages && resume.languages.length > 0 && (
        <Section title="Languages" accent={t.accent} caps={t.caps}>
          <p className="rp-text">{resume.languages.join('   |   ')}</p>
        </Section>
      )}
    </div>
  );
};

export default ResumePreview;
