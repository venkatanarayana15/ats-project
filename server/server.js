require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { extractTextFromBuffer, extractTextFromFile, isAllowedFile, MAX_SIZE } = require('./src/parser');
const { structureResume } = require('./src/structure');
const { extractKeywords, extractRoleTitle } = require('./src/engine/jd-parser');
const { scoreResume } = require('./src/engine/scorer');
const { autocorrect } = require('./src/engine/autocorrect');
const { generateFromResumeAndJD } = require('./src/engine/generate');
const { resumeToText } = require('./src/engine/resume-text');
const { renderResumePDF, TEMPLATES } = require('./src/templates/pdf-renderer');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE }
});

function analyzePipeline(resumeText, jobDescription) {
  const resume = structureResume(resumeText);
  const jdResult = jobDescription && jobDescription.trim() ? extractKeywords(jobDescription) : null;
  const jdTitle = jobDescription && jobDescription.trim() ? extractRoleTitle(jobDescription) : '';

  const result = scoreResume(resume, jdResult, {});

  // Prep a clean copy of structured data to send to the client (drop heavy fields)
  const clean = {
    name: resume.name,
    contact: resume.contact,
    summary: resume.summary,
    skills: resume.skills.slice(0, 80),
    skillsByCategory: resume.skillsByCategory,
    experience: resume.experience.slice(0, 12).map((e) => ({
      title: e.title,
      org: e.org,
      date: e.date,
      bullets: e.bullets.slice(0, 12)
    })),
    projects: (resume.projects || []).slice(0, 8).map((p) => ({
      title: p.title,
      org: p.org,
      date: p.date,
      bullets: p.bullets.slice(0, 8)
    })),
    education: (resume.education || []).slice(0, 6).map((e) => ({
      degree: e.degree,
      school: e.school,
      date: e.date,
      bullets: e.bullets || []
    })),
    certifications: (resume.certifications || []).slice(0, 6),
    awards: (resume.awards || []).slice(0, 6),
    languages: (resume.languages || []).slice(0, 6),
    _sections: resume._sections
  };

  return {
    ats: result,
    resume: clean,
    jd: jdResult ? {
      title: jdTitle,
      mustHave: jdResult.mustHave,
      recommended: jdResult.recommended
    } : null
  };
}

// ---------- Routes ----------

// Upload a resume file (+ optional job description)
app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    if (!isAllowedFile(req.file.originalname)) {
      return res.status(400).json({ error: 'Unsupported file type. Please upload PDF, DOCX or TXT.' });
    }
    const text = await extractTextFromBuffer(req.file.buffer, req.file.originalname);
    if (!text || text.length < 40) {
      return res.status(400).json({ error: 'Could not extract text from this file. It may be a scanned image — please upload a text-based PDF or DOCX.' });
    }
    const jobDescription = req.body.jobDescription || '';
    const payload = analyzePipeline(text, jobDescription);
    res.json({ ...payload, sourceTextLength: text.length });
  } catch (err) {
    console.error('Error in /api/analyze:', err.message);
    res.status(500).json({ error: 'Failed to process resume. Please try again.' });
  }
});

// Analyze pasted text (no file needed)
app.post('/api/analyze-text', (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body || {};
    if (!resumeText || resumeText.trim().length < 40) {
      return res.status(400).json({ error: 'Paste your resume text first (at least a few lines).' });
    }
    const payload = analyzePipeline(resumeText, jobDescription || '');
    res.json(payload);
  } catch (err) {
    console.error('Error in /api/analyze-text:', err.message);
    res.status(500).json({ error: 'Failed to analyze text.' });
  }
});

// Auto-correct a structured resume
app.post('/api/autocorrect', (req, res) => {
  try {
    const { resume, jobDescription } = req.body || {};
    if (!resume) return res.status(400).json({ error: 'Missing resume data' });

    const jdResult = jobDescription && jobDescription.trim() ? extractKeywords(jobDescription) : null;
    const jdTitle = jobDescription && jobDescription.trim() ? extractRoleTitle(jobDescription) : '';

    const corrected = autocorrect(resume, jdResult, jdTitle);

    // Honest re-score of what the generated PDF will contain
    const correctedText = resumeToText(corrected);
    const structuredCopy = structureResume(correctedText);
    const scored = scoreResume(structuredCopy, jdResult, {});

    const beforeScore = (req.body.beforeScore) || null;
    res.json({
      correctedResume: corrected,
      changes: corrected._changes,
      flags: corrected._flags,
      afterText: correctedText,
      afterScore: scored.score,
      afterBreakdown: scored.breakdown,
      afterIssues: scored.issues,
      beforeScore
    });
  } catch (err) {
    console.error('Error in /api/autocorrect:', err.message);
    res.status(500).json({ error: 'Auto-correct failed.' });
  }
});

// Generate a fresh resume from old resume text + job description
app.post('/api/generate-fresh', (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body || {};
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'Both resume text and job description are required.' });
    }
    const oldResume = structureResume(resumeText);
    const fresh = generateFromResumeAndJD(oldResume, jobDescription);

    const freshText = resumeToText(fresh);
    const structuredCopy = structureResume(freshText);
    const jdResult = extractKeywords(jobDescription);
    const scored = scoreResume(structuredCopy, jdResult, {});

    res.json({
      freshResume: fresh,
      match: fresh._match,
      afterText: freshText,
      afterScore: scored.score,
      afterBreakdown: scored.breakdown
    });
  } catch (err) {
    console.error('Error in /api/generate-fresh:', err.message);
    res.status(500).json({ error: 'Fresh resume generation failed.' });
  }
});

// Download a rendered PDF
app.post('/api/download', (req, res) => {
  try {
    const { resume, template } = req.body || {};
    if (!resume) return res.status(400).json({ error: 'Missing resume data' });

    const tplId = template && TEMPLATES[template] ? template : 'modern';
    const doc = renderResumePDF(resume, tplId);
    const filename = `${(resume.name || 'resume').replace(/[^a-z0-9]+/gi, '_').toLowerCase()}_ATS_Resume.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    doc.pipe(res);
  } catch (err) {
    console.error('Error in /api/download:', err.message);
    res.status(500).json({ error: 'PDF generation failed.' });
  }
});

app.get('/api/templates', (req, res) => {
  res.json(Object.values(TEMPLATES).map(({ id, name }) => ({ id, name })));
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'ats-engine', time: Date.now() });
});

// static file uploads dir (should not exist normally)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File is too large. Maximum size is 10MB.' });
    }
    return res.status(400).json({ error: err.message });
  }
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`ATS engine running on http://localhost:${port}`);
});
