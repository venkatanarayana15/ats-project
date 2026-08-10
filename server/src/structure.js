// Turns raw resume text into a structured resume object.
// Handles contact extraction, section detection, and block-level parsing.

const { normalize } = require('./engine/skills-db');

const SECTION_PATTERNS = [
  { key: 'summary', names: ['professional summary', 'career summary', 'profile summary', 'summary of qualifications', 'summary', 'objective', 'career objective', 'professional profile', 'profile', 'about me', 'executive summary', 'personal summary', 'highlights of qualifications', 'qualifications summary'] },
  { key: 'experience', names: ['work experience', 'professional experience', 'employment history', 'work history', 'experience', 'career history', 'professional history', 'relevant experience', 'work', 'employment', 'professional background', 'career experience', 'employment experience', 'relevant work experience', 'recent experience'] },
  { key: 'skills', names: ['technical skills', 'skills', 'core competencies', 'core skills', 'key skills', 'areas of expertise', 'technical expertise', 'competencies', 'skills & expertise', 'skill set', 'professional skills', 'computer skills', 'technical summary', 'technologies', 'tools and technologies', 'areas of strength', 'relevant skills', 'technology stack'] },
  { key: 'education', names: ['education', 'academic background', 'academic qualifications', 'education and training', 'educational background', 'qualifications', 'academic history', 'college', 'university', 'certifications and education'] },
  { key: 'projects', names: ['projects', 'personal projects', 'academic projects', 'project experience', 'selected projects', 'key projects', 'notable projects', 'professional projects', 'major projects', 'software projects'] },
  { key: 'certifications', names: ['certifications', 'certificates', 'licenses', 'certifications and licenses', 'professional certifications', 'licenses & certifications', 'certificates and awards', 'credentials'] },
  { key: 'awards', names: ['awards', 'awards and honors', 'honors', 'honors and awards', 'achievements', 'accomplishments', 'publications', 'publications and presentations', 'patents'] },
  { key: 'languages', names: ['languages', 'spoken languages', 'language skills'] },
  { key: 'interests', names: ['interests', 'hobbies', 'activities', 'extracurricular activities', 'volunteer experience', 'volunteering'] },
  { key: 'references', names: ['references', 'references available upon request'] },
];

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_RE = /(\+?\d{1,3}[\s.-]?)?(\(?\d{2,4}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}([\s.-]?\d{3,4})?/;
const DATE_RE = /(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?[\s-]*\d{2,4}|(19|20)\d{2}|(19|20)\d{2}[\s-]*(present|current|now|today|ongoing)|present|current|ongoing/i;

function cleanLine(line) {
  return line.replace(/\s+/g, ' ').trim();
}

function looksLikeSectionHeader(line, maxLen = 70) {
  const l = cleanLine(line);
  if (!l || l.length > maxLen) return false;
  // must not end with sentence punctuation
  if (/[.;:]$/.test(l) && l.length > 8) return false;
  const low = l.toLowerCase();
  for (const p of SECTION_PATTERNS) {
    if (p.names.some((n) => n === low)) return true;
  }
  return false;
}

function matchSection(line) {
  const l = cleanLine(line).toLowerCase();
  for (const p of SECTION_PATTERNS) {
    if (p.names.some((n) => n === l)) return p.key;
  }
  // Fuzzy match for headers that contain the exact section name as a phrase
  for (const p of SECTION_PATTERNS) {
    for (const n of p.names) {
      if (n.length >= 4 && l === n) return p.key;
    }
  }
  return null;
}

// Detect if line looks like a skill line (comma/pipe separated list of known skills)
function isSkillLine(line) {
  const l = cleanLine(line);
  if (!l || l.length > 300) return false;
  // heuristic: separated by commas, pipes, or bullets and contains >= 2 known skills
  const parts = l.split(/[,|•·]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return false;
  let known = 0;
  const t = ' ' + l.toLowerCase() + ' ';
  for (const part of parts) {
    const n = normalize(part);
    if (n.length > 1 && n.length <= 40) known++;
  }
  return known >= 2;
}

function parseContact(text, excludeName) {
  const contact = { email: '', phone: '', linkedin: '', github: '', location: '' };
  const lines = text.split('\n').map(cleanLine);
  const exclude = excludeName ? normalize(excludeName) : '';

  const formatPhone = (raw) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && digits[0] === '1') {
      return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    if (digits.length >= 7 && digits.length <= 15) {
      return raw.trim();
    }
    return '';
  };

  for (const line of lines.slice(0, 25)) {
    if (!contact.email) {
      const m = line.match(EMAIL_RE);
      if (m) contact.email = m[0].toLowerCase();
    }
    if (!contact.phone) {
      const phoneText = line
        .replace(EMAIL_RE, ' ')
        .replace(/linkedin\.com\/\S+/gi, ' ')
        .replace(/github\.com\/\S+/gi, ' ')
        .replace(/https?:\/\/\S+/gi, ' ');
      const phoneMatch = phoneText.match(/(\+?\d[\d\s()+-]{6,}\d)/);
      if (phoneMatch) {
        const formatted = formatPhone(phoneMatch[0]);
        if (formatted) contact.phone = formatted;
      }
    }
    if (!contact.linkedin) {
      const m = line.match(/linkedin\.com\/[^\s|,;]+/i);
      if (m) contact.linkedin = m[0].replace(/,$/, '');
    }
    if (!contact.github) {
      const m = line.match(/github\.com\/[^\s|,;]+/i);
      if (m) contact.github = m[0].replace(/,$/, '');
    }
    if (!contact.location) {
      // "City, ST" pattern
      const cityState = line.match(/\b[A-Z][a-zA-Z. -]{1,40},\s*[A-Z]{2}\b/);
      if (cityState) {
        contact.location = cityState[0];
        continue;
      }
      const parts = line.split(/[|,]/).map((s) => s.trim()).filter(Boolean);
      for (const part of parts) {
        const p = part.replace(/[()]/g, '');
        if (p.length < 2 || p.length > 60) continue;
        if (EMAIL_RE.test(p)) continue;
        if (/\d{3,}/.test(p)) continue;
        if (/linkedin|github|http|www\./i.test(p)) continue;
        if (exclude && normalize(p) === exclude) continue;
        if (/^[A-Z][A-Za-z\s.'-]{1,50}$/.test(p)) {
          contact.location = p;
          break;
        }
      }
    }
  }
  return contact;
}

// Parse a text block into structured entries (used for experience & education)
function parseBlocks(lines) {
  const blocks = [];
  let current = null;

  const DATE_ONLY_RE = /^\s*(\(?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\)?[\s-]*\d{2,4}|(19|20)\d{2}\s*[\u2013\-–]\s*(\d{4}|present|current|now|ongoing)|(19|20)\d{2})/i;
  const EMBEDDED_DATE_RE = /(\(?(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?[\s-]*\d{1,2},\s*(19|20)\d{2}[^)]*\)?|(19|20)\d{2}\s*[\u2013\-–]\s*(19|20)\d{2}|(19|20)\d{2}\s*[\u2013\-–]\s*(present|current|now|ongoing)|(19|20)\d{2})/gi;

  const pushCurrent = () => {
    if (current && (current.title || current.org || current.bullets.length || current.date)) {
      blocks.push(current);
    }
    current = null;
  };

  for (const raw of lines) {
    const line = cleanLine(raw);
    if (!line) {
      pushCurrent();
      continue;
    }

    // Pure date line
    if (DATE_ONLY_RE.test(line)) {
      if (!current) current = { title: '', org: '', date: '', bullets: [] };
      if (!current.date) current.date = line.replace(/[()]/g, '').trim();
      continue;
    }

    // Bullet line
    if (/^[•·\-–—*►◦▪✓]\s+/.test(line) || /^o\s+/.test(line)) {
      if (!current) current = { title: '', org: '', date: '', bullets: [] };
      current.bullets.push(line.replace(/^[•·\-–—*►◦▪✓]\s+/, '').trim());
      continue;
    }

    if (!current) current = { title: '', org: '', date: '', bullets: [] };

    // Extract embedded date, e.g. "Title | 2020 - Present"
    let rest = line;
    let lineDate = '';
    const dateMatch = rest.match(EMBEDDED_DATE_RE);
    if (dateMatch) {
      lineDate = dateMatch[0].replace(/[()]/g, '').trim();
      rest = rest.replace(dateMatch[0], '').replace(/[|,]\s*$/, '').trim();
    }

    // New entry header appearing without a blank separator (e.g. inside PDF text)
    // "Software Engineer 2017 - 2020" directly after a bullet list
    if (current && current.title && (current.org || current.bullets.length) && lineDate) {
      const wc = rest.split(/\s+/).filter(Boolean).length;
      const looksHeader = wc >= 1 && wc <= 9 && rest.length <= 70 && /^[A-Z]/.test(rest) && !/[.;:]$/.test(rest);
      if (looksHeader) {
        pushCurrent();
        current = { title: '', org: '', date: '', bullets: [] };
      }
    }

    if (!current.title) {
      // Header line: split into title / org
      const pipeParts = rest.split('|').map((s) => s.trim());
      if (pipeParts.length >= 2 && pipeParts[0]) {
        current.title = pipeParts[0];
        current.org = pipeParts.slice(1).filter(Boolean).join(' | ');
      } else {
        // try comma split: "Senior Engineer, Acme Corp"
        const commaIdx = rest.lastIndexOf(',');
        if (commaIdx > 0) {
          const before = rest.slice(0, commaIdx).trim();
          const after = rest.slice(commaIdx + 1).trim();
          const afterWords = after.split(/\s+/).length;
          if (before && after && afterWords <= 4 && after.length > 2) {
            current.title = before;
            current.org = after;
          } else {
            current.title = rest;
          }
        } else {
          current.title = rest;
        }
      }
      if (lineDate && !current.date) current.date = lineDate;
      continue;
    }

    if (!current.org && !looksLikeSectionHeader(line, 90) && !/[.;:]$/.test(rest) && rest.length < 90 &&
        /^[A-Z]/.test(rest) && rest.split(/\s+/).length <= 8) {
      current.org = rest;
      if (lineDate && !current.date) current.date = lineDate;
      continue;
    }

    if (!current.date && lineDate) {
      current.date = lineDate;
      continue;
    }

    // Otherwise treat as a bullet/description line
    current.bullets.push(rest || line);
  }
  pushCurrent();
  return blocks;
}

function detectSections(text) {
  const rawLines = text.split('\n');
  const sections = [];
  let currentSection = null;
  const headerLineIndexes = [];

  rawLines.forEach((line, i) => {
    const key = matchSection(line);
    if (key) {
      headerLineIndexes.push({ key, index: i });
    }
  });

  for (let i = 0; i < headerLineIndexes.length; i++) {
    const { key, index } = headerLineIndexes[i];
    const start = index + 1;
    const end = i + 1 < headerLineIndexes.length ? headerLineIndexes[i + 1].index : rawLines.length;
    // Keep empty lines so block parsers can detect entry boundaries
    const body = rawLines.slice(start, end).map(cleanLine);
    if (body.some((l) => l.length > 0)) {
      sections.push({ key, lines: body });
    }
  }

  return sections;
}

function parseSkillsSection(lines) {
  const skills = [];
  for (const line of lines) {
    const parts = line.split(/[,|•·:;]|\([^)]*\)/).map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const n = normalize(part);
      if (n.length >= 2 && n.length <= 45) skills.push(part);
    }
  }
  // dedupe
  const seen = new Set();
  return skills.filter((s) => {
    const k = normalize(s);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function detectHeadings(text) {
  // Detect section headings anywhere (not only exact matches) e.g. "WORK EXPERIENCE"
  const lines = text.split('\n').map(cleanLine);
  const headers = [];
  lines.forEach((line, i) => {
    const key = matchSection(line);
    if (key) {
      headers.push({ key, index: i });
    }
  });
  return headers;
}

function structureResume(text) {
  const sections = detectSections(text);
  const sectionKeys = sections.map((s) => s.key);
  const allText = text;

  const data = {
    name: '',
    contact: null,
    summary: '',
    skills: [],
    skillsByCategory: {},
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    awards: [],
    languages: [],
    rawText: text
  };
  data._sections = sectionKeys;

  // Name: first non-empty line that is not contact info
  const lines = text.split('\n').map(cleanLine);
  for (const line of lines.slice(0, 8)) {
    if (!line) continue;
    if (line.includes('@') || /\d{7,}/.test(line) || /linkedin|github/i.test(line)) continue;
    if (line.length > 60) break;
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 5 && words.every((w) => /^[A-Z]/.test(w))) {
      data.name = line;
      break;
    }
  }
  if (!data.name) {
    data.name = (lines[0] || '').split(/[|,]/)[0].trim();
  }
  data.contact = parseContact(text, data.name);

  for (const sec of sections) {
    const body = sec.lines;
    if (sec.key === 'summary') {
      data.summary = body.filter(Boolean).join(' ');
    } else if (sec.key === 'skills') {
      const parsed = parseSkillsSection(body);
      data.skills.push(...parsed);
    } else if (sec.key === 'experience') {
      const blocks = parseBlocks(body);
      data.experience.push(...blocks.map((b) => ({
        title: b.title,
        org: b.org,
        date: b.date,
        bullets: b.bullets
      })));
    } else if (sec.key === 'projects') {
      const blocks = parseBlocks(body);
      data.projects.push(...blocks.map((b) => ({
        title: b.title,
        org: b.org,
        date: b.date,
        bullets: b.bullets
      })));
    } else if (sec.key === 'education') {
      const blocks = parseBlocks(body);
      data.education.push(...blocks.map((b) => ({
        degree: b.title,
        school: b.org,
        date: b.date,
        bullets: b.bullets
      })));
    } else if (sec.key === 'certifications') {
      data.certifications.push(...body.slice(0, 8));
    } else if (sec.key === 'awards') {
      data.awards.push(...body.slice(0, 8));
    } else if (sec.key === 'languages') {
      data.languages.push(...parseSkillsSection(body));
    }
  }

  // Skills fallback: if skills section missing, extract from whole text
  if (!data.skills.length) {
    data.skills = parseSkillsSection(allText.split('\n').slice(0, 400));
  }
  data.skills = [...new Set(data.skills)];

  // Categories
  const { findSkillsInCategories } = require('./engine/skills-db');
  data.skillsByCategory = findSkillsInCategories(text);

  return data;
}

module.exports = { structureResume, parseContact, detectSections, detectHeadings, cleanLine };
