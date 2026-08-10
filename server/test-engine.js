const { structureResume } = require('./src/structure');
const { extractKeywords, extractRoleTitle } = require('./src/engine/jd-parser');
const { scoreResume } = require('./src/engine/scorer');
const { autocorrect } = require('./src/engine/autocorrect');
const { generateFromResumeAndJD } = require('./src/engine/generate');
const { resumeToText } = require('./src/engine/resume-text');

const SAMPLE_RESUME = `JOHN CARTER
johndoe@gmail.com | (555) 123-4567 | linkedin.com/in/johncarter | Austin, TX

PROFESSIONAL SUMMARY
Software developer with 5 years of experience building web applications using React and Node.js. Worked on various projects and helped improve things.

WORK EXPERIENCE

Senior Software Engineer, Acme Corp
2020 - Present
- Worked on a React-based dashboard for internal analytics
- Responsible for building REST APIs with Node.js and Express
- Helped improve database queries and reduced some loading times
- Collaborated with product team to ship new features
- Fixed bugs in the payment system

Software Engineer, TechStart Inc
2017 - 2020
- Built and maintained web applications using JavaScript and jQuery
- Worked with MySQL database
- Implemented unit tests
- Participated in code reviews

SKILLS
JavaScript, React, Node.js, Express, SQL, Git, CSS, HTML

EDUCATION
B.S. Computer Science, University of Texas
2013 - 2017`;

const SAMPLE_JD = `Senior Full-Stack Developer

We are looking for a Senior Full-Stack Developer to join our fast-growing team.

Requirements:
- 5+ years of experience with React and Node.js
- Strong experience building REST APIs with Express
- Proficiency with PostgreSQL, Redis, and message queues like Kafka
- Experience with Docker and Kubernetes in production
- Familiarity with TypeScript, GraphQL, and AWS
- Solid understanding of CI/CD pipelines and test-driven development
- Experience working in Agile/Scrum teams
- Excellent communication and collaboration skills`;

function run() {
  console.log('=== STRUCTURING ===');
  const resume = structureResume(SAMPLE_RESUME);
  console.log('Name:', resume.name);
  console.log('Contact:', JSON.stringify(resume.contact));
  console.log('Summary:', resume.summary.slice(0, 80), '...');
  console.log('Sections:', resume._sections);
  console.log('Skills:', resume.skills.slice(0, 12));
  console.log('Experience entries:', resume.experience.length);
  resume.experience.forEach((e) => console.log('  -', e.title, '|', e.org, '|', e.date, '| bullets:', e.bullets.length));

  console.log('\n=== KEYWORDS FROM JD ===');
  const jd = extractKeywords(SAMPLE_JD);
  console.log('Must-have:', jd.mustHave.map((k) => k.phrase).join(', '));

  console.log('\n=== ORIGINAL SCORE ===');
  const orig = scoreResume(resume, jd, {});
  console.log('Score:', orig.score);
  console.log('Breakdown:', orig.breakdown.map((b) => `${b.key}=${b.earned}/${b.max}`).join(' '));
  console.log('Issues:');
  orig.issues.forEach((i) => console.log(`  [${i.severity}] ${i.title}`));

  console.log('\n=== AUTO-CORRECT ===');
  const corrected = autocorrect(resume, jd, extractRoleTitle(SAMPLE_JD));
  const cText = resumeToText(corrected);
  console.log('Changes:', corrected._changes.map((c) => c.message).join('\n  - '));
  const cStructured = structureResume(cText);
  const cScore = scoreResume(cStructured, jd, {});
  console.log('Corrected score:', cScore.score);
  console.log('Corrected breakdown:', cScore.breakdown.map((b) => `${b.key}=${b.earned}/${b.max}`).join(' '));
  console.log('Remaining issues:', cScore.issues.length);
  cScore.issues.slice(0, 5).forEach((i) => console.log(`  [${i.severity}] ${i.title}`));

  console.log('\n--- Corrected text (first 1500 chars) ---');
  console.log(cText.slice(0, 1500));

  console.log('\n=== FRESH FROM JD ===');
  const fresh = generateFromResumeAndJD(resume, SAMPLE_JD);
  const fText = resumeToText(fresh);
  const fStructured = structureResume(fText);
  const fScore = scoreResume(fStructured, jd, {});
  console.log('Fresh title:', fresh.title);
  console.log('Fresh score:', fScore.score);
  console.log('Fresh breakdown:', fScore.breakdown.map((b) => `${b.key}=${b.earned}/${b.max}`).join(' '));
}

run();
