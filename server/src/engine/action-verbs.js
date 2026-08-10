// Action verbs used to rewrite experience bullets for ATS optimization.

const ACTION_VERBS = [
  'achieved', 'accelerated', 'accomplished', 'administered', 'advised', 'advocated',
  'analyzed', 'architected', 'authored', 'automated', 'built', 'boosted', 'budgeted',
  'championed', 'collaborated', 'conducted', 'configured', 'constructed', 'consulted',
  'coordinated', 'created', 'cultivated', 'cut', 'debugged', 'delivered', 'decreased',
  'delegated', 'deployed', 'designed', 'developed', 'devised', 'directed', 'discovered',
  'doubled', 'drove', 'earned', 'eliminated', 'engineered', 'enhanced', 'established',
  'estimated', 'evaluated', 'executed', 'expanded', 'expedited', 'facilitated', 'founded',
  'generated', 'grew', 'guided', 'handled', 'hired', 'implemented', 'improved', 'increased',
  'influenced', 'initiated', 'innovated', 'integrated', 'introduced', 'invented', 'launched',
  'led', 'leveraged', 'managed', 'mentored', 'modernized', 'monitored', 'motivated',
  'negotiated', 'optimized', 'orchestrated', 'organized', 'overhauled', 'oversaw',
  'performed', 'persuaded', 'pioneered', 'planned', 'prepared', 'presented', 'prioritized',
  'produced', 'programmed', 'projected', 'promoted', 'provided', 'published', 'rebuilt',
  'recommended', 'reduced', 'reengineered', 'refactored', 'reinforced', 'renegotiated',
  'reorganized', 'resolved', 'restored', 'restructured', 'revamped', 'revitalized',
  'saved', 'scheduled', 'secured', 'selected', 'shaped', 'shortened', 'simplified',
  'slashed', 'solved', 'spearheaded', 'stabilized', 'standardized', 'streamlined',
  'strengthened', 'supervised', 'supported', 'surveyed', 'systematized', 'taught',
  'tested', 'trained', 'transformed', 'trimmed', 'unified', 'upgraded', 'validated',
  'won', 'wrote', 'fixed', 'fixed up', 'utilized', 'utilised', 'participated', 'ensured',
  'maintained', 'provided', 'handled', 'built up', 'reduced', 'refactored', 'streamlined',
  'coordinated', 'oversaw', 'prioritized', 'scheduled', 'documented', 'researched', 'migrated'
];

const VERB_SET = new Set(ACTION_VERBS.map((v) => v.toLowerCase()));

function isActionVerb(word) {
  return VERB_SET.has(String(word || '').toLowerCase().replace(/[.,;:!?]/g, ''));
}

function isPassiveStart(firstWord) {
  const w = String(firstWord || '').toLowerCase().replace(/[.,;:!?]/g, '');
  return ['responsible for', 'worked on', 'worked with', 'helped', 'assisted', 'was', 'were',
    'am', 'is', 'are', 'in charge of', 'duties', 'duties included', 'responsibilities',
    'handled'].includes(w) || /^(worked|helped|assisted|responsible|in charge|duties|involved)/.test(w);
}

function suggestVerbFor(roleTitle) {
  const title = String(roleTitle || '').toLowerCase();
  if (/(developer|engineer|programmer|software)/.test(title)) {
    return 'Developed';
  }
  if (/(designer|ux|ui|creative)/.test(title)) {
    return 'Designed';
  }
  if (/(manager|lead|director|head|chief)/.test(title)) {
    return 'Led';
  }
  if (/(analyst|analytics|data)/.test(title)) {
    return 'Analyzed';
  }
  if (/(marketing|sales|growth|account)/.test(title)) {
    return 'Drove';
  }
  if (/(test|qa|quality)/.test(title)) {
    return 'Tested';
  }
  if (/(support|service|customer)/.test(title)) {
    return 'Resolved';
  }
  if (/(finance|account|audit|tax)/.test(title)) {
    return 'Managed';
  }
  if (/(researcher|research|scientist)/.test(title)) {
    return 'Conducted';
  }
  return 'Implemented';
}

// gerund/infinitive -> past tense (used to convert weak openings to action verbs)
const PAST_MAP = {
  building: 'Built', developing: 'Developed', creating: 'Created', managing: 'Managed',
  improving: 'Improved', reducing: 'Reduced', increasing: 'Increased', maintaining: 'Maintained',
  supporting: 'Supported', designing: 'Designed', implementing: 'Implemented',
  integrating: 'Integrated', delivering: 'Delivered', leading: 'Led', driving: 'Drove',
  optimizing: 'Optimized', analyzing: 'Analyzed', testing: 'Tested', writing: 'Wrote',
  launching: 'Launched', overseeing: 'Oversaw', handling: 'Handled', mentoring: 'Mentored',
  collaborating: 'Collaborated', resolving: 'Resolved', fixing: 'Fixed', debugging: 'Debugged',
  deploying: 'Deployed', monitoring: 'Monitored', updating: 'Updated', migrating: 'Migrated',
  automating: 'Automated', streamlining: 'Streamlined', expanding: 'Expanded', growing: 'Grew',
  scaling: 'Scaled', securing: 'Secured', refactoring: 'Refactored', documenting: 'Documented',
  coordinating: 'Coordinated', scheduling: 'Scheduled', training: 'Trained', hiring: 'Hired',
  planning: 'Planned', presenting: 'Presented', negotiating: 'Negotiated', forecasting: 'Forecast',
  budgeting: 'Budgeted', auditing: 'Audited', reporting: 'Reported', facilitating: 'Facilitated',
  supervising: 'Supervised', directing: 'Directed', identifying: 'Identified', conducting: 'Conducted',
  researching: 'Researched', prototyping: 'Prototyped', testing: 'Tested',
  improve: 'Improved', reduce: 'Reduced', increase: 'Increased', create: 'Created',
  develop: 'Developed', build: 'Built', manage: 'Managed', maintain: 'Maintained',
  design: 'Designed', implement: 'Implemented', integrate: 'Integrated', deliver: 'Delivered',
  optimize: 'Optimized', analyze: 'Analyzed', launch: 'Launched', deploy: 'Deployed',
  monitor: 'Monitored', update: 'Updated', support: 'Supported', resolve: 'Resolved',
  fix: 'Fixed', debug: 'Debugged', write: 'Wrote', test: 'Tested', mentor: 'Mentored',
  train: 'Trained', lead: 'Led', drive: 'Drove', grow: 'Grew', expand: 'Expanded',
  automate: 'Automated', migrate: 'Migrated', streamline: 'Streamlined', secure: 'Secured',
  coordinate: 'Coordinated', negotiate: 'Negotiated', present: 'Presented', direct: 'Directed'
};

function toPastTenseVerb(word) {
  const w = String(word || '').toLowerCase().replace(/[.,;:!?]/g, '');
  if (!w) return '';
  if (PAST_MAP[w]) return PAST_MAP[w];
  if (w.endsWith('e') && w.length > 3) return cap(w.slice(0, -1) + 'ed');
  if (w.endsWith('y') && !/[aeiou]y$/.test(w)) return cap(w.slice(0, -1) + 'ied');
  return cap(w + 'ed');
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

module.exports = { ACTION_VERBS, isActionVerb, isPassiveStart, suggestVerbFor, toPastTenseVerb, PAST_MAP };
