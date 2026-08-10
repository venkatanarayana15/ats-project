// ATS-safe PDF renderer built on pdfkit.
// Produces single-column, text-based, standard-font resumes that real ATS
// parsers can extract reliably. Multiple visual templates, all ATS-safe.

const PDFDocument = require('pdfkit');

const TEMPLATES = {
  modern: {
    id: 'modern',
    name: 'Modern',
    font: 'Helvetica',
    fontBold: 'Helvetica-Bold',
    fontItalic: 'Helvetica-Oblique',
    nameSize: 26,
    headlineSize: 12,
    sectionSize: 12,
    accent: { r: 15, g: 118, b: 110 }, // teal
    rule: true,
    nameLetterSpacing: 1
  },
  classic: {
    id: 'classic',
    name: 'Classic',
    font: 'Times-Roman',
    fontBold: 'Times-Bold',
    fontItalic: 'Times-Italic',
    nameSize: 28,
    headlineSize: 13,
    sectionSize: 13,
    accent: { r: 30, g: 30, b: 30 },
    rule: true,
    nameLetterSpacing: 0
  },
  executive: {
    id: 'executive',
    name: 'Executive',
    font: 'Helvetica',
    fontBold: 'Helvetica-Bold',
    fontItalic: 'Helvetica-Oblique',
    nameSize: 24,
    headlineSize: 12,
    sectionSize: 13,
    accent: { r: 12, g: 74, b: 110 },
    rule: true,
    nameLetterSpacing: 3,
    allCapsHeadings: true
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    font: 'Helvetica',
    fontBold: 'Helvetica-Bold',
    fontItalic: 'Helvetica-Oblique',
    nameSize: 22,
    headlineSize: 11,
    sectionSize: 11,
    accent: { r: 45, g: 55, b: 72 },
    rule: false,
    nameLetterSpacing: 0
  }
};

const MARGIN = 54;
const PAGE_WIDTH = 612; // Letter
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BULLET = '\u2022';

function sectionHeader(doc, tpl, text, y, x) {
  const size = tpl.sectionSize;
  doc.font(tpl.fontBold).fontSize(size).fillColor(tpl.accent.r, tpl.accent.g, tpl.accent.b);
  const label = text.toUpperCase();
  if (tpl.nameLetterSpacing > 1) {
    doc.fontSize(size).text(label, x, y, { characterSpacing: 1 });
  } else {
    doc.text(label, x, y);
  }
  let headerBottom = y + size * 1.4;
  if (tpl.rule) {
    doc.moveTo(x, headerBottom)
      .lineTo(x + CONTENT_WIDTH, headerBottom)
      .lineWidth(0.7)
      .strokeColor(150, 150, 150)
      .stroke();
    headerBottom += 10;
  } else {
    headerBottom += 7;
  }
  return headerBottom;
}

function contactLine(doc, tpl, contact) {
  const parts = [];
  const push = (label, val) => {
    const v = String(val || '').trim();
    if (v && !/your\.email@example\.com|555\) 000|your-profile|your-handle/.test(v)) parts.push(v);
  };
  push('email', contact.email);
  push('phone', contact.phone);
  push('linkedin', contact.linkedin);
  push('github', contact.github);
  push('location', contact.location);

  if (!parts.length) parts.push('your.email@example.com | +1 (555) 000-0000');
  const text = parts.join('   |   ');

  doc.font(tpl.font).fontSize(9.5).fillColor(60, 60, 60);
  return doc.text(text, MARGIN, y, { width: CONTENT_WIDTH, lineGap: 2 });
}

function renderBullets(doc, tpl, bullets, startY) {
  let y = startY;
  const lineHeight = 12.5;
  for (const raw of bullets) {
    const b = String(raw || '').replace(/^\s*[-*•]\s*/, '').trim();
    if (!b) continue;
    // first bullet after a title
    doc.font(tpl.font).fontSize(10).fillColor(30, 30, 30);
    const wrapped = doc.heightOfString(`${BULLET}  ${b}`, { width: CONTENT_WIDTH - 14, indent: 0 });
    const lines = wrapped / lineHeight;
    doc.text(`${BULLET}  ${b}`, MARGIN + 14, y, { width: CONTENT_WIDTH - 14, lineGap: 1 });
    y += Math.ceil(lines) * lineHeight + 1;
  }
  return y;
}

function renderEntryHeader(doc, tpl, title, date, startY) {
  doc.font(tpl.fontBold).fontSize(11).fillColor(20, 20, 20);
  const titleW = doc.widthOfString(title);
  const dateStr = String(date || '').trim();
  let y = startY;
  doc.text(title, MARGIN, y, { width: CONTENT_WIDTH });
  if (dateStr) {
    const dateWidth = doc.widthOfString(dateStr);
    const dateX = MARGIN + CONTENT_WIDTH - dateWidth;
    if (dateX > MARGIN + titleW + 16) {
      doc.text(dateStr, dateX, y, { width: dateWidth });
    } else {
      // put date on its own line under title
      y = doc.y;
      doc.font(tpl.font).fontSize(9.5).fillColor(70, 70, 70);
      doc.text(dateStr, MARGIN, y, { width: CONTENT_WIDTH });
      y = doc.y + 2;
    }
  }
  return doc.y + 2;
}

function renderOrgLine(doc, tpl, org, startY) {
  const o = String(org || '').trim();
  if (!o) return startY;
  doc.font(tpl.fontItalic).fontSize(10.5).fillColor(50, 50, 50);
  doc.text(o, MARGIN, startY, { width: CONTENT_WIDTH });
  return doc.y + 1;
}

function renderContactBlock(doc, tpl, resume, startY) {
  doc.font(tpl.font).fontSize(9.5).fillColor(60, 60, 60);
  const parts = [];
  const isPlaceholder = (v) => /your\.email@example\.com|555\) 000|your-profile|your-handle|City, State/.test(String(v || ''));
  const real = (v) => !isPlaceholder(v);
  if (real(resume.contact.email)) parts.push(resume.contact.email);
  if (real(resume.contact.phone)) parts.push(resume.contact.phone);
  if (real(resume.contact.linkedin)) parts.push(resume.contact.linkedin);
  if (real(resume.contact.github)) parts.push(resume.contact.github);
  if (real(resume.contact.location)) parts.push(resume.contact.location);
  if (!parts.length) parts.push('your.email@example.com | +1 (555) 000-0000 | City, State');
  doc.text(parts.join('  |  '), MARGIN, startY, { width: CONTENT_WIDTH, lineGap: 2 });
  return doc.y;
}

function renderResumePDF(resume, templateId) {
  const tpl = TEMPLATES[templateId] || TEMPLATES.modern;
  const doc = new PDFDocument({ size: 'LETTER', margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } });

  // ---------- Header ----------
  const name = (resume.name || 'Your Name').trim();
  doc.font(tpl.fontBold).fontSize(tpl.nameSize).fillColor(10, 10, 10);
  doc.text(name, MARGIN, MARGIN, { width: CONTENT_WIDTH, characterSpacing: tpl.nameLetterSpacing });

  let y = doc.y + 2;

  if (resume.title) {
    doc.font(tpl.font).fontSize(tpl.headlineSize).fillColor(tpl.accent.r, tpl.accent.g, tpl.accent.b);
    doc.text(resume.title, MARGIN, y, { width: CONTENT_WIDTH, characterSpacing: 0.5 });
    y = doc.y + 2;
  }

  y = renderContactBlock(doc, tpl, resume, y) + 8;

  // ---------- Sections ----------
  const renderSkills = () => {
    y = sectionHeader(doc, tpl, 'Professional Summary', y, MARGIN);
    doc.font(tpl.font).fontSize(10).fillColor(30, 30, 30);
    doc.text(resume.summary || '', MARGIN, y, { width: CONTENT_WIDTH, lineGap: 1 });
    y = doc.y + 8;
  };

  if (resume.summary) renderSkills();

  if (resume.skillsByCategory && Object.keys(resume.skillsByCategory).length) {
    y = sectionHeader(doc, tpl, 'Technical Skills', y, MARGIN);
    for (const cat of Object.keys(resume.skillsByCategory)) {
      const skills = resume.skillsByCategory[cat];
      if (!skills || !skills.length) continue;
      doc.font(tpl.fontBold).fontSize(10).fillColor(30, 30, 30);
      const label = `${cat}:  `;
      const prefixWidth = doc.widthOfString(label);
      doc.text(label, MARGIN, y, { width: CONTENT_WIDTH, continued: true });
      doc.font(tpl.font).fontSize(10).fillColor(40, 40, 40);
      doc.text(skills.join(', '), MARGIN + prefixWidth, y, { width: CONTENT_WIDTH - prefixWidth, lineGap: 1 });
      y = doc.y + 3;
    }
    y += 4;
  }

  if (resume.experience && resume.experience.length) {
    y = sectionHeader(doc, tpl, 'Work Experience', y, MARGIN);
    for (const exp of resume.experience) {
      y = renderEntryHeader(doc, tpl, exp.title || 'Role Title', exp.date, y);
      if (exp.org) y = renderOrgLine(doc, tpl, exp.org, y);
      y = renderBullets(doc, tpl, exp.bullets || [], y);
      y += 7;
    }
  }

  if (resume.projects && resume.projects.length) {
    y = sectionHeader(doc, tpl, 'Projects', y, MARGIN);
    for (const p of resume.projects) {
      y = renderEntryHeader(doc, tpl, p.title || 'Project', p.date, y);
      if (p.org) y = renderOrgLine(doc, tpl, p.org, y);
      y = renderBullets(doc, tpl, p.bullets || [], y);
      y += 6;
    }
  }

  if (resume.education && resume.education.length) {
    y = sectionHeader(doc, tpl, 'Education', y, MARGIN);
    for (const ed of resume.education) {
      y = renderEntryHeader(doc, tpl, ed.degree || 'Degree', ed.date, y);
      if (ed.school) y = renderOrgLine(doc, tpl, ed.school, y);
      y = renderBullets(doc, tpl, ed.bullets || [], y);
      y += 6;
    }
  }

  if (resume.certifications && resume.certifications.length) {
    y = sectionHeader(doc, tpl, 'Certifications', y, MARGIN);
    doc.font(tpl.font).fontSize(10).fillColor(30, 30, 30);
    doc.text(resume.certifications.join('  |  '), MARGIN, y, { width: CONTENT_WIDTH, lineGap: 1 });
    y = doc.y + 8;
  }

  if (resume.languages && resume.languages.length) {
    y = sectionHeader(doc, tpl, 'Languages', y, MARGIN);
    doc.font(tpl.font).fontSize(10).fillColor(30, 30, 30);
    doc.text(resume.languages.join('  |  '), MARGIN, y, { width: CONTENT_WIDTH, lineGap: 1 });
    y = doc.y + 8;
  }

  doc.end();
  return doc;
}

module.exports = { renderResumePDF, TEMPLATES };
