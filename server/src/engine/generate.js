// Fresh Resume Generator: creates a brand-new resume tailored to a target job
// description by recombining the old resume's real content around JD keywords.

const { SKILL_CATEGORIES, findSkills, canonicalName, normalize } = require('./skills-db');
const { extractKeywords, extractRoleTitle, extractRequirements } = require('./jd-parser');
const { rewriteBullet, buildSummary, yearsFromDates, topSkills } = require('./autocorrect');
const { scoreResume } = require('./scorer');

function flattenSkills(skillsByCat) {
  const out = [];
  for (const cat of Object.keys(skillsByCat)) {
    out.push(...skillsByCat[cat]);
  }
  return out;
}

function relevanceScore(text, jdKeywords) {
  const lower = text.toLowerCase();
  let score = 0;
  for (const kw of jdKeywords.slice(0, 25)) {
    const n = normalize(kw.phrase);
    if (!n) continue;
    const re = new RegExp('(^|[^a-z0-9+#])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9+#]|$)', 'i');
    if (re.test(lower)) score += 2 + (kw.isSkill ? 2 : 0);
  }
  return score;
}

// Generate a fresh resume structured around the job description.
function generateFromResumeAndJD(oldResume, jdText) {
  const jdResult = extractKeywords(jdText);
  const jdTitle = extractRoleTitle(jdText);
  const roleTitle = jdTitle === 'Target Role' ? (oldResume.experience[0]?.title || 'Professional') : jdTitle;

  const fresh = {};

  fresh.name = (oldResume.name || 'Your Name').trim();
  fresh.title = roleTitle;
  fresh.contact = { ...(oldResume.contact || {}) };

  // Summary built around JD keywords
  fresh.summary = buildSummary(oldResume, jdResult, roleTitle);

  // Skills: prioritize JD must-haves, then old skills
  const byCat = {};
  for (const cat of Object.keys(SKILL_CATEGORIES)) byCat[cat] = [];
  const seen = new Set();
  const addSkill = (name) => {
    const n = normalize(name);
    if (!n || n.length < 2 || n.length > 45 || seen.has(n)) return;
    seen.add(n);
    const skill = findSkills(' ' + name + ' ')[0];
    if (skill) byCat[skill.category].push(canonicalName(name));
    else byCat['Other Tools & Technologies'] = byCat['Other Tools & Technologies'] || [], byCat['Other Tools & Technologies'].push(canonicalName(name));
  };

  for (const k of jdResult.mustHave) {
    if (k.isSkill) addSkill(k.phrase);
  }
  for (const s of oldResume.skills || []) addSkill(s);
  const bodyText = oldResume.experience.map((e) => [e.title, e.org, ...e.bullets].join(' ')).join(' ');
  for (const s of findSkills(bodyText)) addSkill(s.name);

  const ordered = {};
  const entries = Object.entries(byCat).filter(([, v]) => v.length > 0);
  entries.sort((a, b) => b[1].length - a[1].length);
  for (const [cat, skills] of entries) ordered[cat] = skills.slice(0, 12);
  fresh.skillsByCategory = ordered;

  // Experience: reorder roles by relevance, rewrite bullets, keep all
  const jdKeywords = jdResult.all;
  const roles = (oldResume.experience || []).map((e, idx) => {
    const text = [e.title, e.org, ...(e.bullets || [])].join(' ');
    const rel = relevanceScore(text, jdKeywords);
    return {
      title: e.title,
      org: e.org,
      date: e.date,
      bullets: (e.bullets || []).filter(Boolean).map((b) => rewriteBullet(b, e.title)),
      rel,
      origIdx: idx
    };
  });
  roles.sort((a, b) => b.rel - a.rel);
  fresh.experience = roles.map((r) => ({ title: r.title, org: r.org, date: r.date, bullets: r.bullets }));

  // Projects filtered by relevance
  fresh.projects = (oldResume.projects || [])
    .map((p) => ({
      title: p.title,
      org: p.org,
      date: p.date,
      bullets: (p.bullets || []).map((b) => rewriteBullet(b, p.title)),
      rel: relevanceScore([p.title, ...(p.bullets || [])].join(' '), jdKeywords)
    }))
    .sort((a, b) => b.rel - a.rel)
    .slice(0, 4)
    .map((p) => ({ title: p.title, org: p.org, date: p.date, bullets: p.bullets }));

  fresh.education = (oldResume.education || []).map((e) => ({
    degree: e.degree,
    school: e.school,
    date: e.date,
    bullets: e.bullets || []
  }));

  fresh.certifications = (oldResume.certifications || []).slice(0, 6);
  fresh.awards = (oldResume.awards || []).slice(0, 6);
  fresh.languages = (oldResume.languages || []).slice(0, 6);
  fresh.additionalInfo = [];

  // Coverage / match info for UI
  fresh._match = {
    jdTitle,
    matchedKeywords: jdResult.all.filter((k) =>
      new RegExp('(^|[^a-z0-9+#])' + normalize(k.phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9+#]|$)', 'i').test(JSON.stringify(fresh))
    ).slice(0, 25),
    requirements: extractRequirements(jdText).slice(0, 8)
  };

  return fresh;
}

module.exports = { generateFromResumeAndJD, relevanceScore };
