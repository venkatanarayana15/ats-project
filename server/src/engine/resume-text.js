// Renders a canonical ResumeData into the exact plain text that an ATS parser
// would extract from our generated PDF. Used to score the corrected/fresh
// resume honestly against the same rules as the original.

function bulletsToText(bullets, indent = true) {
  const out = [];
  for (const b of bullets || []) {
    const clean = String(b || '').replace(/^\s*[-*•]\s*/, '').trim();
    if (clean) out.push(`${indent ? '\u2022 ' : ''}${clean}`);
  }
  return out;
}

function resumeToText(resume) {
  const lines = [];
  if (resume.name) lines.push(resume.name);
  if (resume.title) lines.push(resume.title);

  const c = resume.contact || {};
  const contactParts = [];
  const isPh = (v) => /your\.email@example\.com|555\) 000|your-profile|your-handle|City, State/.test(String(v || ''));
  if (c.email && !isPh(c.email)) contactParts.push(c.email);
  if (c.phone && !isPh(c.phone)) contactParts.push(c.phone);
  if (c.linkedin && !isPh(c.linkedin)) contactParts.push(c.linkedin);
  if (c.github && !isPh(c.github)) contactParts.push(c.github);
  if (c.location && !isPh(c.location)) contactParts.push(c.location);
  if (contactParts.length) lines.push(contactParts.join('  |  '));

  lines.push('');

  if (resume.summary) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push(resume.summary);
    lines.push('');
  }

  if (resume.skillsByCategory && Object.keys(resume.skillsByCategory).length) {
    lines.push('TECHNICAL SKILLS');
    for (const cat of Object.keys(resume.skillsByCategory)) {
      const skills = resume.skillsByCategory[cat];
      if (skills && skills.length) {
        lines.push(`${cat}: ${skills.join(', ')}`);
      }
    }
    lines.push('');
  }

  if (resume.experience && resume.experience.length) {
    lines.push('WORK EXPERIENCE');
    for (const exp of resume.experience) {
      const head = [exp.title, exp.org, exp.date].filter(Boolean).join(' | ');
      if (head) lines.push(head);
      lines.push(...bulletsToText(exp.bullets));
      lines.push('');
    }
  }

  if (resume.projects && resume.projects.length) {
    lines.push('PROJECTS');
    for (const p of resume.projects) {
      const head = [p.title, p.org, p.date].filter(Boolean).join(' | ');
      if (head) lines.push(head);
      lines.push(...bulletsToText(p.bullets));
      lines.push('');
    }
  }

  if (resume.education && resume.education.length) {
    lines.push('EDUCATION');
    for (const ed of resume.education) {
      const head = [ed.degree, ed.school, ed.date].filter(Boolean).join(' | ');
      if (head) lines.push(head);
      lines.push(...bulletsToText(ed.bullets));
      lines.push('');
    }
  }

  if (resume.certifications && resume.certifications.length) {
    lines.push('CERTIFICATIONS');
    lines.push(resume.certifications.join(' | '));
    lines.push('');
  }

  if (resume.languages && resume.languages.length) {
    lines.push('LANGUAGES');
    lines.push(resume.languages.join(' | '));
    lines.push('');
  }

  return lines.join('\n').trim();
}

module.exports = { resumeToText };
