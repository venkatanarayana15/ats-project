const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && data.error) msg = data.error;
    } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res;
}

export async function analyzeText(resumeText, jobDescription) {
  const res = await request('/analyze-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText, jobDescription })
  });
  return res.json();
}

export async function analyzeFile(file, jobDescription) {
  const form = new FormData();
  form.append('resume', file);
  form.append('jobDescription', jobDescription || '');
  const res = await request('/analyze', { method: 'POST', body: form });
  return res.json();
}

export async function autoCorrect(resume, jobDescription, beforeScore) {
  const res = await request('/autocorrect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume, jobDescription: jobDescription || '', beforeScore })
  });
  return res.json();
}

export async function generateFresh(resumeText, jobDescription) {
  const res = await request('/generate-fresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText, jobDescription })
  });
  return res.json();
}

export async function downloadPDF(resume, template) {
  const res = await request('/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume, template })
  });
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function getTemplates() {
  const res = await request('/templates');
  return res.json();
}
