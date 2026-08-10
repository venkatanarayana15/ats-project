// Job Description analyzer: extracts keywords, must-have skills, and requirements.

const { findSkills, normalize } = require('./skills-db');

const STOPWORDS = new Set(('the a an and or of to in for on with as by at from is are was were be been ' +
  'this that these those it its has have had do does did will would can could should shall ' +
  'may might must about into over after before under between during through against within ' +
  'without across along around among beyond off onto out up down more most some any all each ' +
  'both few such only own same so than too very just also their our your his her its our ' +
  'what which who whom whose when where why how not no nor if then else while but until ' +
  'we you they them i me us he she him her you').split(' '));

// Generic recruiter/ad language that should never be treated as a keyword
const AD_STOPWORDS = new Set([
  'experience', 'senior', 'developer', 'engineer', 'team', 'work', 'working', 'company',
  'role', 'position', 'job', 'years', 'strong', 'building', 'requirements', 'bonus',
  'nice', 'plus', 'including', 'must', 'ability', 'skills', 'skill', 'knowledge',
  'understanding', 'passion', 'opportunity', 'environment', 'candidate', 'candidates',
  'responsibilities', 'qualifications', 'preferred', 'required', 'degree', 'equivalent',
  'proficiency', 'proficient', 'excellent', 'expertise', 'experience with', 'prior',
  'years of experience', 'experience working', 'experience building', 'high', 'quality',
  'designing', 'developing', 'maintaining', 'will', 'who', 'you', 'should', 'what', 'why',
  'our', 'their', 'join', 'growing', 'fast', 'scale', 'startup', 'base', 'equity',
  'benefits', 'culture', 'mission', 'impact', 'ownership', 'accountability', 'learning',
  'growth', 'career', 'join us', 'about', 'the', 'and', 'for', 'with', 'have', 'has',
  'looking', 'help', 'grow', 'need', 'join the', 'life', 'day', 'days', 'every', 'week'
]);

// High-value terms commonly found in JDs that we want to match
const JD_TERMS = [
  'software engineering', 'software development', 'full stack', 'full-stack', 'frontend',
  'backend', 'front-end', 'back-end', 'web development', 'mobile development', 'cloud computing',
  'distributed systems', 'system design', 'scalable', 'high availability', 'large-scale',
  'data structures', 'algorithms', 'problem solving', 'code review', 'code reviews', 'pair programming',
  'version control', 'git', 'agile development', 'scrum', 'continuous integration',
  'continuous deployment', 'test-driven development', 'object-oriented programming', 'oop',
  'functional programming', 'design patterns', 'api development', 'api integration', 'rest apis',
  'microservices architecture', 'event-driven', 'message queues', 'database design',
  'query optimization', 'performance optimization', 'technical leadership', 'cross-functional',
  'mentoring', 'stakeholder', 'roadmap', 'ownership', 'accountability', 'collaboration',
  'communication skills', 'fast-paced', 'startup', 'product-minded', 'customer-facing',
  'data-driven', 'analytical', 'detail-oriented', 'self-motivated', 'proactive', 'adaptable',
  'team player', 'time management', 'prioritization', 'project management', 'problem analysis'
];

function extractKeywords(jdText) {
  const text = ' ' + (jdText || '') + ' ';
  const lower = text.toLowerCase();

  const keywords = new Map(); // normalized phrase -> { phrase, count, isSkill, category }

  const addKeyword = (phrase, count = 1, isSkill = false, category = null) => {
    const n = normalize(phrase);
    if (!n || n.length < 2 || n.length > 45) return;
    const existing = keywords.get(n);
    if (existing) {
      existing.count += count;
    } else {
      keywords.set(n, { phrase, count, isSkill, category });
    }
  };

  // 1. Dictionary skills
  const skills = findSkills(jdText);
  for (const s of skills) {
    addKeyword(s.name, 1, true, s.category);
  }

  // 2. High-value JD terms
  for (const term of JD_TERMS) {
    const re = new RegExp('(^|[^a-z0-9+#])' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9+#]|$)', 'i');
    let m;
    while ((m = re.exec(lower)) !== null) {
      addKeyword(term, 1, false, null);
      break; // one match is enough
    }
  }

  // 3. Word-frequency: capitalized tech-ish terms and multi-word phrases
  const words = (jdText || '').split(/[^A-Za-z+#.-]+/).filter((w) => w.length > 0);
  const freq = {};
  for (const w of words) {
    const clean = w.replace(/[.,;:!?()]/g, '');
    if (!clean) continue;
    const low = clean.toLowerCase();
    if (STOPWORDS.has(low)) continue;
    if (clean.length < 3 || clean.length > 30) continue;
    if (/^[a-z]/.test(clean) && clean.length <= 4) continue;
    freq[low] = (freq[low] || 0) + 1;
  }

  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  for (const [w, c] of sorted.slice(0, 25)) {
    if (c >= 2 && !keywords.has(w) && w.length >= 4 && !AD_STOPWORDS.has(w)) {
      addKeyword(w, c, false, null);
    }
  }

  // 4. Multi-word phrase frequencies (bigrams/trigrams of important words)
  const sigWords = words.map((w) => w.replace(/[.,;:!?()]/g, '').toLowerCase()).filter((w) => !STOPWORDS.has(w) && w.length >= 3);
  const phraseFreq = {};
  for (let i = 0; i < sigWords.length - 1; i++) {
    const bigram = sigWords[i] + ' ' + sigWords[i + 1];
    phraseFreq[bigram] = (phraseFreq[bigram] || 0) + 1;
  }
  const phrasesSorted = Object.entries(phraseFreq).sort((a, b) => b[1] - a[1]);
  for (const [p, c] of phrasesSorted.slice(0, 15)) {
    if (c >= 2) addKeyword(p, c, false, null);
  }

  // Sort: skills first, then by count desc
  const arr = [...keywords.values()].sort((a, b) => {
    if (a.isSkill !== b.isSkill) return a.isSkill ? -1 : 1;
    return b.count - a.count;
  });

  // Classify into must-have (strong signal) and recommended
  const mustHave = arr.filter((k) => k.isSkill || k.count >= 2).slice(0, 20);
  const recommended = arr.filter((k) => !mustHave.includes(k)).slice(0, 15);

  return { all: arr, mustHave, recommended };
}

function extractRequirements(jdText) {
  const lines = (jdText || '').split('\n');
  const requirements = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(?:[•·\-–—*►◦]|\d+[.)]|[A-Za-z]\))\s*(.*)$/);
    if (m) requirements.push(m[1].trim());
  }
  return requirements.slice(0, 30);
}

function extractRoleTitle(jdText) {
  const firstLines = (jdText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of firstLines) {
    if (line.length < 5 || line.length > 80) continue;
    if (/^job title|title[:]|position[:]|role[:]|about[:]|company[:]|location[:]/i.test(line)) {
      const clean = line.replace(/^[^:]+[:]\s*/i, '');
      if (clean && clean.length < 60) return clean;
    }
  }
  for (const line of firstLines) {
    if (line.length > 5 && line.length < 70 && !/@|\d{5}/.test(line) && !/[.!?]$/.test(line)) {
      return line;
    }
  }
  return 'Target Role';
}

module.exports = { extractKeywords, extractRequirements, extractRoleTitle };
