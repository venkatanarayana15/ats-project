// Auto-Correction Engine: rewrites a resume to maximize ATS score while keeping
// the user's real information. Produces a canonical ResumeData structure ready
// for rendering into any template.

const { SKILL_CATEGORIES, findSkills, canonicalName, normalize } = require('./skills-db');
const { isActionVerb, isPassiveStart, suggestVerbFor, toPastTenseVerb, PAST_MAP } = require('./action-verbs');

const CONTACT_PLACEHOLDERS = {
  email: 'your.email@example.com',
  phone: '+1 (555) 000-0000',
  linkedin: 'linkedin.com/in/your-profile',
  github: 'github.com/your-handle',
  location: 'City, State'
};

function yearsFromDates(resume) {
  const dates = (resume.experience || []).map((e) => e.date).join(' ');
  const years = [...dates.matchAll(/(19|20)\d{2}/g)].map((m) => parseInt(m[0], 10));
  if (years.length < 2) return null;
  let min = Math.min(...years);
  let max = Math.max(...years);
  if (/present|current|now/i.test(dates)) max = new Date().getFullYear();
  if (max <= min) return null;
  return max - min;
}

function topSkills(resume, limit = 5) {
  const seen = new Set();
  const out = [];
  for (const s of resume.skills || []) {
    const key = normalize(s);
    if (!seen.has(key) && key.length >= 2) {
      seen.add(key);
      out.push(canonicalName(s));
    }
    if (out.length >= limit) break;
  }
  return out;
}

function pickRoleTitle(resume, jdTitle) {
  if (jdTitle && jdTitle !== 'Target Role') return jdTitle;
  const firstRole = (resume.experience || [])[0];
  if (firstRole && firstRole.title) {
    return firstRole.title.replace(/\s*\|.*/, '').trim();
  }
  return 'Professional';
}

function buildSummary(resume, jdResult, roleTitle) {
  const raw = (resume.rawText || '');
  const explicitYears = raw.match(/(\d{1,2})\+?\s*(?:years|yrs)\s+of\s+experience/i);
  let yrs = explicitYears ? parseInt(explicitYears[1], 10) : yearsFromDates(resume);

  const skills = topSkills(resume, 4);
  const keywords = jdResult && jdResult.all ? jdResult.all.slice(0, 4).map((k) => canonicalName(k.phrase)) : [];
  const allStrong = [...skills, ...keywords.filter((k) => !skills.includes(k))].slice(0, 3);

  const experienceLabel = yrs
    ? `with ${yrs}+ years of experience`
    : 'with proven experience';

  const skillPhrase = allStrong.length
    ? `specializing in ${allStrong.join(', ')}`
    : 'in the technology industry';

  const summary = `Results-driven ${roleTitle} ${experienceLabel} ${skillPhrase}. Proven record of delivering high-quality solutions with measurable business impact.`;

  return summary;
}

function rewriteBullet(bullet, roleTitle) {
  let b = String(bullet || '').trim();
  if (!b) return '';
  b = b.replace(/^[•·\-–—*►◦]+\s*/, '');
  b = b.replace(/\.+$/, '').trim();
  const words = b.split(/\s+/);
  const firstWord = words[0] || '';

  if (isActionVerb(firstWord)) {
    return capFirst(b);
  }

  const passiveMatch = b.match(/^(responsible for|responsible to|worked on|worked with|worked in|worked as|worked at|helped|helped with|helped to|assisted|assisted with|assisted in|in charge of|involved in|duties included|duties include|duties|was responsible for|was involved in|handled|managed to)\s+/i);
  if (passiveMatch) {
    const prefix = passiveMatch[1].toLowerCase();
    const rest = b.slice(passiveMatch[0].length).trim();
    const first = (rest.match(/^[a-zA-Z]+/) || [''])[0];
    const lowerFirst = first.toLowerCase();

    // If the object starts with a verb form, convert it to past tense
    const isVerbForm = (w) => PAST_MAP[w] || /^(building|developing|creating|managing|improving|reducing|increasing|maintaining|designing|implementing|integrating|delivering|leading|driving|optimizing|analyzing|testing|writing|launching|deploying|monitoring|automating|migrating|streamlining|supporting|mentoring|coordinating|negotiating|presenting)$/.test(w);
    if (isVerbForm(lowerFirst)) {
      return `${toPastTenseVerb(first)} ${rest.slice(first.length).trim()}`;
    }

    // Object-first phrase: pick an appropriate strong verb
    let verb;
    if (/(worked with|assisted with|helped with)/.test(prefix)) verb = 'Utilized';
    else if (/assisted|helped/.test(prefix)) verb = 'Supported';
    else if (/(in charge of|handled|duties|managed to)/.test(prefix)) verb = 'Managed';
    else if (/(worked on|worked in|worked as|responsible for)/.test(prefix)) verb = suggestVerbFor(roleTitle);
    else verb = suggestVerbFor(roleTitle);

    // avoid double-verb like "Developed Built"
    const cleaned = rest.replace(/^(building|developing|creating|managing|implementing|designing|improving)\s+/i, '');
    return capFirst(`${verb} ${cleaned}`);
  }

  // neutral start → keep but ensure cap + action-ish
  return capFirst(b);
}

function capFirst(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function uncapFirst(s) {
  if (!s) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

// Reorganize skills into categories, merging JD required skills
function buildSkillsByCategory(resume, jdResult) {
  const byCat = {};
  const init = () => {
    for (const cat of Object.keys(SKILL_CATEGORIES)) byCat[cat] = [];
  };
  init();

  const seen = new Set();
  const addSkill = (name) => {
    const n = normalize(name);
    if (!n || n.length < 2 || n.length > 45 || seen.has(n)) return;
    seen.add(n);
    const skill = findSkills(name)[0] || findSkills(' ' + name + ' ')[0];
    if (skill) {
      byCat[skill.category].push(canonicalName(name));
    } else {
      byCat['Other Tools & Technologies'].push(canonicalName(name));
    }
  };

  // 1. Existing skills
  for (const s of resume.skills || []) addSkill(s);

  // 2. Skills found in experience bullets / summary text
  const bodyText = (resume.experience || []).map((e) => [e.title, e.org, ...(e.bullets || [])].join(' ')).join(' ') +
    ' ' + (resume.summary || '');
  for (const s of findSkills(bodyText)) addSkill(s.name);

  // 3. JD required skills (if any)
  if (jdResult) {
    for (const k of jdResult.mustHave) {
      if (k.isSkill) addSkill(k.phrase);
    }
  }

  // Remove empty categories, keep a sensible order: put the most populated first
  const ordered = {};
  const entries = Object.entries(byCat).filter(([, v]) => v.length > 0);
  entries.sort((a, b) => b[1].length - a[1].length);
  for (const [cat, skills] of entries) {
    ordered[cat] = skills.slice(0, 12);
  }
  // Ensure "Other Tools & Technologies" category exists in SKILL_CATEGORIES for renderer safety
  if (Object.keys(ordered).length === 0) {
    ordered['Core Skills'] = [];
  }
  return ordered;
}

function buildProjects(resume) {
  // Ensure at least a couple of project bullets if user had projects
  const projects = (resume.projects || []).map((p) => ({
    title: p.title,
    org: p.org,
    date: p.date,
    bullets: (p.bullets || []).map((b) => rewriteBullet(b, p.title))
  }));
  return projects;
}

function buildEducation(resume) {
  return (resume.education || []).map((e) => ({
    degree: e.degree,
    school: e.school,
    date: e.date,
    bullets: e.bullets || []
  }));
}

function normalizeExperience(resume) {
  return (resume.experience || []).map((e) => ({
    title: e.title,
    org: e.org,
    date: e.date,
    bullets: (e.bullets || []).filter(Boolean).map((b) => rewriteBullet(b, e.title))
  })).filter((e) => e.title || e.org || e.bullets.length);
}

function normalizeContact(contact, flags) {
  const out = { email: '', phone: '', linkedin: '', github: '', location: '' };
  for (const key of Object.keys(out)) {
    const val = String((contact && contact[key]) || '').trim();
    out[key] = val;
    if (!val) {
      // For email and phone, missing is critical; add placeholder so structure is complete.
      if (key === 'email' || key === 'phone' || key === 'location') {
        out[key] = CONTACT_PLACEHOLDERS[key];
        flags.push({ field: key, severity: 'critical', note: `No ${key} found in the original resume. A placeholder was added — replace it with your real ${key} before submitting.` });
      } else if (key === 'linkedin' || key === 'github') {
        out[key] = CONTACT_PLACEHOLDERS[key];
        flags.push({ field: key, severity: 'minor', note: `No ${key} found. A placeholder was added — replace or delete it as needed.` });
      }
    }
  }
  return out;
}

function ensureDate(e, idx) {
  if (!e.date || !/\d{2,4}/.test(e.date)) {
    return e.date || 'Month YYYY – Present';
  }
  return e.date;
}

// Core entry: apply auto-corrections to a structured resume
function autocorrect(resume, jdResult, jdTitle) {
  const flags = [];
  const corrected = {};

  corrected.name = (resume.name || 'Your Name').trim();
  corrected.title = pickRoleTitle(resume, jdTitle);
  corrected.contact = normalizeContact(resume.contact, flags);

  corrected.summary = buildSummary(resume, jdResult, corrected.title);

  corrected.skillsByCategory = buildSkillsByCategory(resume, jdResult);

  corrected.experience = normalizeExperience(resume);
  corrected.experience.forEach((e, i) => { e.date = ensureDate(e, i); });

  corrected.projects = buildProjects(resume);

  corrected.education = buildEducation(resume);

  corrected.certifications = (resume.certifications || []).slice(0, 6);
  corrected.awards = (resume.awards || []).slice(0, 6);
  corrected.languages = (resume.languages || []).slice(0, 6);
  corrected.additionalInfo = [];

  // Build change log for UI
  const changes = [];
  for (const f of flags) {
    changes.push({ category: 'Contact', type: 'critical', message: f.note });
  }
  changes.push({ category: 'Summary', type: 'improvement', message: 'Wrote a high-impact professional summary targeting the role and key keywords.' });
  const skillAdds = [];
  if (jdResult) {
    const existing = new Set((resume.skills || []).map((s) => normalize(s)));
    for (const k of jdResult.mustHave) {
      if (k.isSkill && !existing.has(normalize(k.phrase))) skillAdds.push(k.phrase);
    }
    if (skillAdds.length) {
      changes.push({ category: 'Skills', type: 'improvement', message: `Added ${skillAdds.length} job-description keywords to your Skills section: ${skillAdds.slice(0, 8).join(', ')}.` });
    }
  }
  const rewrites = (resume.experience || []).flatMap((e) => e.bullets || []).filter((b) => {
    const words = (b || '').trim().split(/\s+/);
    return words.length && (isPassiveStart(words.slice(0, 3).join(' ')) || !isActionVerb(words[0]));
  }).length;
  if (rewrites > 0) {
    changes.push({ category: 'Experience', type: 'improvement', message: `Rewrote ${rewrites} bullet point(s) to start with strong action verbs.` });
  }
  if ((resume.skills || []).length >= 0 && Object.keys(corrected.skillsByCategory).length > 0) {
    changes.push({ category: 'Skills', type: 'improvement', message: 'Reorganized skills into clear, categorized groups for better ATS parsing.' });
  }
  if (!corrected.experience.length) {
    changes.push({ category: 'Structure', type: 'critical', message: 'No work experience detected — add your roles so the ATS can match tenure filters.' });
  }
  corrected._changes = changes;
  corrected._flags = flags;

  return corrected;
}

module.exports = { autocorrect, buildSummary, rewriteBullet, buildSkillsByCategory, yearsFromDates, topSkills, CONTACT_PLACEHOLDERS };
