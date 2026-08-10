// Comprehensive skill dictionary used for keyword matching and extraction.
// Categories help us rebuild skill sections in a structured way.

const SKILL_CATEGORIES = {
  'Programming Languages': [
    'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'golang', 'go', 'rust',
    'ruby', 'php', 'swift', 'kotlin', 'scala', 'dart', 'r', 'matlab', 'objective-c',
    'perl', 'lua', 'haskell', 'elixir', 'clojure', 'groovy', 'solidity', 'assembly',
    'bash', 'powershell', 'shell scripting', 'vb.net', 'c', 'visual basic', 'delphi',
    'cobol', 'fortran', 'julia', 'abap'
  ],
  'Frontend Development': [
    'react', 'react.js', 'reactjs', 'next.js', 'nextjs', 'vue', 'vue.js', 'vuejs',
    'angular', 'angularjs', 'svelte', 'sveltekit', 'redux', 'redux toolkit', 'zustand',
    'jotai', 'html', 'html5', 'css', 'css3', 'scss', 'sass', 'less', 'tailwind',
    'tailwind css', 'bootstrap', 'material ui', 'mui', 'ant design', 'chakra ui',
    'styled-components', 'emotion', 'webpack', 'vite', 'babel', 'esbuild', 'rollup',
    'npm', 'yarn', 'pnpm', 'graphql', 'apollo', 'relay', 'three.js', 'd3.js', 'chart.js',
    'framer motion', 'jquery', 'web components', 'pwa', 'progressive web app', 'webgl',
    'responsive design', 'figma', 'storybook', 'typescript', 'astro', 'remix', 'preact',
    'jest', 'react testing library', 'cypress', 'playwright'
  ],
  'Backend Development': [
    'node.js', 'nodejs', 'express', 'express.js', 'nestjs', 'fastify', 'koa', 'deno',
    'django', 'flask', 'fastapi', 'spring', 'spring boot', 'hibernate', 'laravel', 'symfony',
    'rails', 'ruby on rails', 'asp.net', '.net', 'dotnet', 'gin', 'echo', 'gorilla',
    'grpc', 'rest', 'restful api', 'rest apis', 'graphql', 'soap', 'microservices',
    'microservices architecture', 'distributed systems', 'system design', 'message queues',
    'rabbitmq', 'kafka', 'redis', 'celery', 'postgresql', 'mongodb', 'sql', 'orm',
    'jwt', 'oauth', 'authentication', 'authorization', 'api design', 'swagger',
    'docker', 'kubernetes', 'jenkins', 'ci/cd', 'serverless', 'aws lambda'
  ],
  'Databases & Data': [
    'sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'oracle', 'sql server',
    'sqlite', 'cassandra', 'dynamodb', 'couchdb', 'firebase', 'firestore', 'neo4j',
    'elasticsearch', 'redis', 'mariadb', 'data warehouse', 'etl', 'data pipeline',
    'data modeling', 'data mining', 'data visualization', 'tableau', 'power bi',
    'looker', 'pandas', 'numpy', 'pyspark', 'spark', 'hadoop', 'hive', 'snowflake',
    'bigquery', 'redshift', 'clickhouse', 'kafka', 'airflow', 'dbt', 'databricks'
  ],
  'DevOps & Cloud': [
    'docker', 'kubernetes', 'k8s', 'aws', 'amazon web services', 'azure', 'gcp',
    'google cloud', 'terraform', 'ansible', 'puppet', 'chef', 'jenkins', 'gitlab ci',
    'github actions', 'circleci', 'travis', 'teamcity', 'argo', 'helm', 'prometheus',
    'grafana', 'datadog', 'new relic', 'splunk', 'cloudwatch', 'lambda', 'ec2', 's3',
    'rds', 'cloudformation', 'serverless', 'nginx', 'apache', 'linux', 'ubuntu', 'centos',
    'bash', 'shell', 'system administration', 'load balancing', 'auto scaling',
    'infrastructure as code', 'iac', 'devops', 'sre', 'monitoring', 'logging', 'observability'
  ],
  'Data Science & AI': [
    'machine learning', 'ml', 'deep learning', 'nlp', 'natural language processing',
    'computer vision', 'cv', 'neural networks', 'tensorflow', 'pytorch', 'keras',
    'scikit-learn', 'pandas', 'numpy', 'opencv', 'transformers', 'hugging face',
    'langchain', 'llm', 'large language models', 'generative ai', 'genai', 'rag',
    'retrieval augmented generation', 'prompt engineering', 'openai', 'claude',
    'data science', 'data analysis', 'statistics', 'regression', 'classification',
    'clustering', 'recommendation system', 'feature engineering', 'model deployment',
    'mlops', 'ai', 'artificial intelligence', 'time series', 'forecasting', 'ocr',
    'speech recognition', 'chatbots', 'reinforcement learning', 'fine-tuning', 'embeddings'
  ],
  'Mobile Development': [
    'android', 'ios', 'react native', 'flutter', 'dart', 'swift', 'kotlin', 'java',
    'xamarin', 'ionic', 'cordova', 'expo', 'mobile development', 'app development',
    'objective-c', 'uikit', 'swiftui', 'jetpack compose', 'firebase', 'native android'
  ],
  'Testing & Quality': [
    'testing', 'qa', 'quality assurance', 'unit testing', 'integration testing',
    'end-to-end testing', 'e2e', 'selenium', 'cypress', 'playwright', 'jest', 'mocha',
    'chai', 'junit', 'pytest', 'testng', 'cucumber', 'gherkin', 'test automation',
    'tdd', 'test driven development', 'test-driven development', 'bdd', 'manual testing',
    'load testing', 'jmeter', 'postman', 'api testing', 'regression testing',
    'smoke testing', 'performance testing'
  ],
  'Project Management & Soft Skills': [
    'agile', 'scrum', 'kanban', 'waterfall', 'jira', 'confluence', 'project management',
    'leadership', 'team leadership', 'communication', 'collaboration', 'mentoring',
    'stakeholder management', 'requirements analysis', 'product management', 'roadmap',
    'sprint planning', 'retrospective', 'cross-functional', 'problem solving',
    'critical thinking', 'time management', 'presentation', 'negotiation', 'decision making'
  ],
  'Design & Creative': [
    'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator', 'after effects',
    'ui design', 'ux design', 'user research', 'wireframing', 'prototyping',
    'design systems', 'interaction design', 'usability testing', 'graphic design',
    'branding', 'visual design', 'product design'
  ],
  'Business & Operations': [
    'sales', 'marketing', 'seo', 'sem', 'google analytics', 'content marketing',
    'social media', 'customer success', 'account management', 'business development',
    'strategy', 'operations', 'supply chain', 'procurement', 'finance', 'accounting',
    'budgeting', 'forecasting', 'excel', 'data analysis', 'crm', 'salesforce', 'hubspot',
    'email marketing', 'a/b testing', 'conversion optimization', 'growth hacking'
  ],
  'Other Tools & Technologies': [
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'trello', 'postman', 'swagger',
    'vs code', 'intellij', 'webstorm', 'eclipse', 'notion', 'slack', 'ms office',
    'microsoft office', 'excel', 'powerpoint', 'word', 'google workspace', 'docker',
    'linux', 'macos', 'windows', 'unix', 'kubernetes', 'nginx', 'vscode'
  ]
};

// Flatten with normalized keys
const SKILLS = {};
const NORMALIZED = {};
for (const cat of Object.keys(SKILL_CATEGORIES)) {
  for (const skill of SKILL_CATEGORIES[cat]) {
    const key = normalize(skill);
    SKILLS[key] = { name: skill, category: cat };
    NORMALIZED[key] = skill;
  }
}

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Find all skills present in a text, returns array of {name, category}
function findSkills(text) {
  const found = {};
  const t = ' ' + text.toLowerCase() + ' ';
  for (const key of Object.keys(SKILLS)) {
    // For multi-word skills, match as phrases
    const phrase = key.trim();
    if (phrase.length < 2) continue;
    // escape regex
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // match word boundaries (allow + and # in skill names like C++, C#)
    const re = new RegExp(`(^|[^a-z0-9+#])${escaped}([^a-z0-9+#]|$)`, 'i');
    if (re.test(t)) {
      found[key] = SKILLS[key];
    }
  }
  return Object.values(found);
}

function findSkillsInCategories(text) {
  const found = findSkills(text);
  const byCat = {};
  for (const s of found) {
    if (!byCat[s.category]) byCat[s.category] = [];
    byCat[s.category].push(s.name);
  }
  return byCat;
}

function getCategoryOf(skillName) {
  const key = normalize(skillName);
  if (SKILLS[key]) return SKILLS[key].category;
  return null;
}

function canonicalName(skillName) {
  const key = normalize(skillName);
  return NORMALIZED[key] || prettyName(skillName);
}

// Display-friendly casing for common tech terms
const PRETTY = {
  'javascript': 'JavaScript', 'typescript': 'TypeScript', 'node.js': 'Node.js',
  'nodejs': 'Node.js', 'postgresql': 'PostgreSQL', 'mongodb': 'MongoDB',
  'mysql': 'MySQL', 'express': 'Express', 'react': 'React', 'next.js': 'Next.js',
  'nextjs': 'Next.js', 'vue': 'Vue', 'angular': 'Angular', 'graphql': 'GraphQL',
  'kubernetes': 'Kubernetes', 'docker': 'Docker', 'aws': 'AWS', 'gcp': 'GCP',
  'azure': 'Azure', 'redis': 'Redis', 'kafka': 'Kafka', 'elasticsearch': 'Elasticsearch',
  'git': 'Git', 'github': 'GitHub', 'gitlab': 'GitLab', 'jenkins': 'Jenkins',
  'terraform': 'Terraform', 'ansible': 'Ansible', 'prometheus': 'Prometheus',
  'grafana': 'Grafana', 'tableau': 'Tableau', 'python': 'Python', 'java': 'Java',
  'go': 'Go', 'golang': 'Go', 'rust': 'Rust', 'ruby': 'Ruby', 'php': 'PHP',
  'kotlin': 'Kotlin', 'swift': 'Swift', 'scala': 'Scala', 'dart': 'Dart',
  'c++': 'C++', 'c#': 'C#', 'html': 'HTML', 'css': 'CSS', 'sql': 'SQL',
  'sqlite': 'SQLite', 'jira': 'Jira', 'slack': 'Slack', 'webpack': 'Webpack',
  'vite': 'Vite', 'babel': 'Babel', 'tailwind': 'Tailwind CSS', 'bootstrap': 'Bootstrap',
  'rest': 'REST', 'restful api': 'RESTful API', 'restful apis': 'RESTful APIs',
  'rest apis': 'REST APIs', 'api': 'API', 'apis': 'APIs', 'api design': 'API Design',
  'json': 'JSON', 'xml': 'XML', 'nlp': 'NLP', 'llm': 'LLM', 'ai': 'AI',
  'ui': 'UI', 'ux': 'UX', 'ci/cd': 'CI/CD', 'microservices': 'Microservices',
  'pwa': 'PWA', 'redux': 'Redux', 'sass': 'Sass', 'scss': 'SCSS', 'webgl': 'WebGL',
  'three.js': 'Three.js', 'd3.js': 'D3.js', 'excel': 'Excel', 'seo': 'SEO',
  'crm': 'CRM', 'scrum': 'Scrum', 'agile': 'Agile', 'kubernetes': 'Kubernetes',
  'postman': 'Postman', 'swagger': 'Swagger', 'pandas': 'pandas', 'numpy': 'NumPy',
  'pyspark': 'PySpark', 'pytorch': 'PyTorch', 'tensorflow': 'TensorFlow',
  'keras': 'Keras', 'opencv': 'OpenCV', 'scikit-learn': 'scikit-learn',
  'django': 'Django', 'flask': 'Flask', 'fastapi': 'FastAPI', 'spring boot': 'Spring Boot',
  'spring': 'Spring', 'laravel': 'Laravel', 'rails': 'Rails', '.net': '.NET',
  'asp.net': 'ASP.NET', 'oauth': 'OAuth', 'jwt': 'JWT', 'grpc': 'gRPC'
};

function prettyName(name) {
  const n = normalize(name);
  if (PRETTY[n]) return PRETTY[n];
  // Title-case generic terms
  const words = name.trim().split(/\s+/);
  if (words.length <= 3 && !/^[a-z]/.test(name)) return name;
  const titled = words.map((w) => {
    if (/^[a-z0-9][\w./+#-]*$/.test(w) && w.length > 2 && !/^[a-z]{1,2}$/.test(w)) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }
    return w;
  }).join(' ');
  return titled;
}

module.exports = {
  SKILL_CATEGORIES,
  findSkills,
  findSkillsInCategories,
  normalize,
  getCategoryOf,
  canonicalName,
  prettyName
};
