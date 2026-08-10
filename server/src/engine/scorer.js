// ATS Scoring Engine: evaluates a structured resume against ATS best practices
// and (optionally) a target job description. Produces a weighted 0-100 score
// with per-category breakdowns and actionable issues.

const { findSkills, canonicalName } = require('./skills-db');
const { isActionVerb, isPassiveStart } = require('./action-verbs');
const { normalize } = require('./skills-db');

const CATEGORY_WEIGHTS = {
  contact: 12,
  structure: 18,
  keywords: 25,
  content: 20,
  formatting: 15,
  readability: 10
};

function percent(earned, max) {
  return Math.max(0, Math.min(1, max === 0 ? 0 : earned / max));
}

function makeIssue(severity, type, title, description, fix, field) {
  return { severity, type, title, description, fix, field };
}

// Checks that a text is ATS-friendly formatted
function formatChecks(resume, fullText) {
  const issues = [];
  const checks = { singleColumn: true, hasImages: false, standardFonts: true, hasTables: false };

  const lower = fullText.toLowerCase();
  const imageHints = ['image:', 'embeddedimage', '\uf8ff', '\uFFFD'];
  for (const hint of imageHints) {
    if (lower.includes(hint)) {
      checks.hasImages = true;
      break;
    }
  }

  const sectionKeys = new Set(resume._sections || []);
  if (sectionKeys.size === 0) checks.singleColumn = false;

  // Bullet usage
  const bullets = resume.experience.flatMap((e) => e.bullets);
  const noBullets = bullets.length > 0 && bullets.every((b) => !/^[•·\-–—*]/.test(b) && !/^[A-Z]/.test(b) === false) && bullets.length > 12;

  return { issues, checks };
}

function scoreResume(resume, keywordsResult, options = {}) {
  const issues = [];
  const categories = {};
  const fullText = resume.rawText || '';
  const lower = fullText.toLowerCase();
  const hasJD = !!(keywordsResult && keywordsResult.all.length);

  // ---------- CONTACT (12) ----------
  {
    const c = resume.contact || {};
    let earned = 0;
    const checks = [
      { ok: !!c.email, points: 4, label: 'Email address', issue: 'Email address is missing — recruiters cannot reach you.', fix: 'Add your professional email address to the header.' },
      { ok: !!c.phone, points: 3, label: 'Phone number', issue: 'Phone number is missing.', fix: 'Add your phone number with country code to the header.' },
      { ok: !!c.linkedin || !!c.github, points: 3, label: 'LinkedIn / GitHub', issue: 'No LinkedIn or GitHub profile link found.', fix: 'Add a LinkedIn (and GitHub if relevant) URL to the header.' },
      { ok: !!c.location, points: 2, label: 'Location', issue: 'Location (city, state) is missing.', fix: 'Add your city and state — many ATS filters screen by location.' },
    ];
    for (const ch of checks) {
      if (ch.ok) earned += ch.points;
      else issues.push(makeIssue(ch.points >= 3 ? 'critical' : 'major', 'contact', ch.label, ch.issue, ch.fix, 'contact'));
    }
    categories.contact = { earned, max: 12, label: 'Contact Info' };
  }

  // ---------- STRUCTURE (18) ----------
  {
    const sections = resume._sections || [];
    const have = new Set(sections);
    const required = [
      { key: 'summary', label: 'Professional Summary', pts: 5 },
      { key: 'experience', label: 'Work Experience', pts: 6 },
      { key: 'skills', label: 'Skills Section', pts: 4 },
      { key: 'education', label: 'Education', pts: 3 },
    ];
    let earned = 0;
    for (const r of required) {
      if (have.has(r.key)) {
        earned += r.pts;
      } else {
        const sev = r.key === 'experience' ? 'critical' : 'major';
        issues.push(makeIssue(sev, 'structure', `${r.label} section missing`, `Your resume has no "${r.label}" section. ATS parsers look for standard headings.`, `Add a clearly labeled "${r.label}" section with a standard heading (e.g. "${r.label.toUpperCase()}").`, 'structure'));
      }
    }
    categories.structure = { earned, max: 18, label: 'Resume Structure' };
  }

  // ---------- KEYWORDS (25) ----------
  {
    let earned = 0;
    let keywordHits = 0;
    let keywordTotal = 0;
    const missing = [];
    const matched = [];
    if (hasJD) {
      const targets = [...keywordsResult.mustHave, ...keywordsResult.recommended].slice(0, 30);
      keywordTotal = targets.length;
      const skillNames = new Set(resume.skills.map((s) => normalize(canonicalName(s))));
      for (const kw of targets) {
        const n = normalize(kw.phrase);
        const found = skillNames.has(n) || new RegExp('(^|[^a-z0-9+#])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9+#]|$)', 'i').test(fullText);
        if (found) {
          keywordHits++;
          matched.push(kw.phrase);
        } else {
          missing.push(kw.phrase);
        }
      }
      earned = Math.round(25 * (keywordHits / keywordTotal));
    } else {
      // No JD: evaluate based on whether skills are embedded
      earned = Math.min(25, Math.round(25 * (resume.skills.length / 12)));
    }
    categories.keywords = { earned, max: 25, label: 'Keyword Match' };
    resume._keywordMeta = { matched, missing: missing.slice(0, 20), hits: keywordHits, total: keywordTotal, hasJD };
    if (hasJD && keywordTotal > 0 && keywordHits / keywordTotal < 0.5) {
      issues.push(makeIssue('major', 'keywords', 'Low keyword match with job description', `Only ${keywordHits}/${keywordTotal} important job-description terms appear in your resume.`, 'Incorporate the listed missing skills/terms naturally into your Skills and Summary sections.', 'skills'));
    }
  }

  // ---------- CONTENT QUALITY (20) ----------
  {
    let earned = 0;
    const allBullets = resume.experience.flatMap((e) => e.bullets);
    const flat = allBullets.join(' ');

    // Action verbs on bullets
    let verbBullets = 0;
    let passiveBullets = [];
    for (const b of allBullets) {
      const first = (b || '').split(/\s+/)[0];
      if (isActionVerb(first)) verbBullets++;
      if (isPassiveStart((b || '').split(/\s+/).slice(0, 3).join(' '))) passiveBullets.push(b);
    }
    const verbRatio = allBullets.length ? verbBullets / allBullets.length : 0;
    earned += Math.round(6 * verbRatio);
    if (verbRatio < 0.5 && allBullets.length > 3) {
      issues.push(makeIssue('major', 'content', 'Bullets do not start with action verbs', `${Math.round((1 - verbRatio) * 100)}% of your bullets start with weak words.`, 'Rewrite each bullet to start with a strong action verb (e.g. "Led", "Built", "Increased").', 'experience'));
    }
    if (passiveBullets.length) {
      issues.push(makeIssue('minor', 'content', 'Weak / passive bullet openings', `Examples: "${passiveBullets[0] && passiveBullets[0].slice(0, 80)}..."`, 'Replace phrases like "Responsible for" / "Worked on" with direct action verbs.', 'experience'));
    }

    // Quantified metrics
    const metricRe = /(\d+\s*%|\d+\+?\s*(percent|users|customers|clients|projects|teams|members|requests|revenue|sales|dollars|\$|ms|seconds|minutes|x|fold|qps|rps|downtime|years|features|reports|campaigns|countries|languages|products|markets|regions|employees|hires|conversions|leads|signups|downloads|deployments))|team of \d+|team of \d+|with \d+\+? years|over \d+/i;
    const metricBullets = allBullets.filter((b) => metricRe.test(b));
    const metricRatio = allBullets.length ? metricBullets.length / allBullets.length : 0;
    earned += Math.round(6 * Math.min(1, metricRatio * 2));
    if (metricRatio < 0.25 && allBullets.length > 2) {
      issues.push(makeIssue('major', 'content', 'No quantified achievements', 'Few bullets contain numbers, percentages, or measurable results.', 'Add metrics to at least 1 in 3 bullets (e.g. "Increased signups by 35%", "Reduced load time from 4s to 1s").', 'experience'));
    }

    // Summary quality
    const summaryLen = (resume.summary || '').length;
    if (summaryLen < 80) {
      issues.push(makeIssue('major', 'content', 'Summary too weak or missing', summaryLen === 0 ? 'No professional summary present.' : 'Your summary is too short to communicate value.', 'Write a 2-3 line summary that names your role, years of experience, top 3 strengths and a headline metric.', 'summary'));
    } else {
      earned += 2;
      const kwInSummary = hasJD ? resume._keywordMeta && resume._keywordMeta.matched.length : false;
      if (kwInSummary || /\d+/.test(resume.summary)) earned += 1;
      else if (resume.summary.length >= 80) earned += 1;
    }
    if (summaryLen >= 240) {
      issues.push(makeIssue('minor', 'content', 'Summary is very long', 'Summaries over 3 lines dilute impact and may exceed ATS preview windows.', 'Trim the summary to 2-3 punchy lines.', 'summary'));
    }

    // Experience has bullets
    if (resume.experience.length && resume.experience.every((e) => !e.bullets.length)) {
      issues.push(makeIssue('major', 'content', 'Experience entries have no bullet points', 'ATS and recruiters scan bullet lists; paragraphs are often missed.', 'Convert paragraph descriptions into 3-5 scannable bullets.', 'experience'));
    } else if (!resume.experience.length) {
      earned += 0;
    } else {
      earned += 4;
    }

    earned = Math.min(earned, 20);
    categories.content = { earned, max: 20, label: 'Content Quality' };
  }

  // ---------- FORMATTING / ATS-FRIENDLINESS (15) ----------
  {
    let earned = 0;
    const fc = formatChecks(resume, fullText);
    if (fc.checks.hasImages) {
      issues.push(makeIssue('critical', 'format', 'Images / graphical elements detected', 'Logos, photos or image-based text break ATS text extraction.', 'Replace images and graphical headers with plain text. No photos or logos.', 'formatting'));
    } else {
      earned += 4;
    }

    // Standard font check can't be detected from text, but we reward clean structure
    earned += 2;

    // Bullets present
    const bullets = resume.experience.flatMap((e) => e.bullets);
    if (bullets.length > 0) earned += 3;
    else issues.push(makeIssue('minor', 'format', 'No bullet points in experience', 'Bullets are more ATS-readable than paragraphs.', 'Use bullet points for every experience entry.', 'formatting'));

    // Single column (heuristic: sections present and not fragmented)
    const sections = resume._sections || [];
    if (sections.length >= 2) earned += 3;
    else {
      issues.push(makeIssue('major', 'format', 'Unclear section layout', 'Sections could not be cleanly detected.', 'Use simple, standard section headings separated by whitespace.', 'formatting'));
    }

    // Length check
    const wordCount = fullText.split(/\s+/).length;
    if (wordCount > 0 && wordCount < 900) earned += 3;
    else {
      issues.push(makeIssue('minor', 'format', wordCount >= 900 ? 'Resume is very long' : 'Resume is very short', `Word count: ~${wordCount}.`, wordCount >= 900 ? 'Trim to 1-2 pages; cut irrelevant detail.' : 'Expand with quantified achievements to fill a full page.', 'formatting'));
    }

    earned = Math.min(earned, 15);
    categories.formatting = { earned, max: 15, label: 'ATS Formatting' };
  }

  // ---------- READABILITY (10) ----------
  {
    let earned = 0;
    const wordCount = fullText.split(/\s+/).filter(Boolean).length;
    if (wordCount >= 150 && wordCount <= 950) earned += 3;
    else earned += 1;

    const bullets = resume.experience.flatMap((e) => e.bullets);
    const avgLen = bullets.length ? bullets.reduce((s, b) => s + b.split(/\s+/).length, 0) / bullets.length : 0;
    if (avgLen > 0 && avgLen <= 22) earned += 3;
    else if (avgLen > 22) {
      issues.push(makeIssue('minor', 'readability', 'Bullets are too long', `Average bullet length is ${Math.round(avgLen)} words.`, 'Keep bullets under 20 words; lead with the result.', 'experience'));
    }

    // Consistent tense & dates
    if (resume.experience.every((e) => e.date)) earned += 2;
    else {
      issues.push(makeIssue('major', 'readability', 'Missing employment dates', 'ATS filters by tenure; undated experience is penalized.', 'Add month-year ranges for every role.', 'experience'));
    }

    // Reverse chronological check (dates present, rough)
    const dated = resume.experience.filter((e) => /\d{4}/.test(e.date || ''));
    if (dated.length >= 2) {
      const years = dated.map((e) => parseInt((e.date.match(/\d{4}/g) || [])[0] || 0, 10));
      let ordered = true;
      for (let i = 0; i < years.length - 1; i++) {
        if (years[i] < years[i + 1]) { ordered = false; break; }
      }
      if (ordered) earned += 2;
      else {
        issues.push(makeIssue('minor', 'readability', 'Experience not in reverse-chronological order', 'List your most recent role first.', 'Reorder roles newest-first.', 'experience'));
      }
    }

    earned = Math.min(earned, 10);
    categories.readability = { earned, max: 10, label: 'Readability' };
  }

  // ---------- Aggregate ----------
  let total = 0;
  const breakdown = [];
  for (const key of Object.keys(CATEGORY_WEIGHTS)) {
    const cat = categories[key];
    total += cat.earned;
    breakdown.push({
      key,
      label: cat.label,
      earned: cat.earned,
      max: cat.max,
      pct: Math.round(percent(cat.earned, cat.max) * 100)
    });
  }
  const score = Math.round(total);

  // Severity ordering
  const order = { critical: 0, major: 1, minor: 2 };
  issues.sort((a, b) => (order[a.severity] - order[b.severity]) || 0);

  const severityCounts = issues.reduce((acc, i) => {
    acc[i.severity] = (acc[i.severity] || 0) + 1;
    return acc;
  }, {});

  return {
    score,
    maxScore: 100,
    grade: score >= 90 ? 'ATS-Approved' : score >= 80 ? 'Good' : score >= 65 ? 'Average' : score >= 45 ? 'Weak' : 'Poor',
    breakdown,
    issues,
    severityCounts,
    keywordMeta: resume._keywordMeta || { matched: [], missing: [], hits: 0, total: 0, hasJD },
    hasJD
  };
}

module.exports = { scoreResume, CATEGORY_WEIGHTS };
