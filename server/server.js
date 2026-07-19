require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Multer setup for file uploads
const upload = multer({ dest: 'uploads/' });

// Gemini API Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", generationConfig: { responseMimeType: "application/json" } });

const PROMPT_TEMPLATE = `
Role: You are a Senior Technical Recruiter and ATS Optimization Engine.

Task: Analyze the provided Resume Text. Your goal is to provide a comprehensive audit, extract structured data for a new template, and rewrite specific sections to be more impactful.

Instructions:

Scoring: Rate the resume from 0-100 based on keyword density, formatting, and impact verbs.

Data Extraction: Extract the user's name, contact info, skills, and experience into a structured format.

AI Improvement: Rewrite the "Work Experience" bullet points using the Google XYZ Formula (Accomplished [X] as measured by [Y], by doing [Z]).

Template Matching: Suggest which type of template (Functional, Chronological, or Hybrid) suits this user best.

Constraint: Return the response ONLY as a JSON object with this exact structure:

JSON
{
  "ats_score": 72,
  "score_explanation": "A brief 2-sentence summary of why they got this score.",
  "extracted_data": {
    "full_name": "Name from resume",
    "contact": { "email": "", "phone": "", "linkedin": "", "location": "" },
    "skills": ["Skill 1", "Skill 2"],
    "education": [{ "degree": "", "school": "", "year": "" }],
    "summary_draft": "A high-impact 3-line professional summary for their new template."
  },
  "improvements": {
    "critical_fixes": ["List of missing sections or formatting errors"],
    "suggested_keywords": ["Keyword 1", "Keyword 2"],
    "rewritten_experience": [
      { "original": "Worked on a React app", "improved": "Architected a scalable React-based e-commerce platform, improving load times by 30% using Redux Toolkit." }
    ]
  },
  "template_recommendation": "Hybrid",
  "suggested_answers": {
    "bio": "Extracted bio for the 'About Me' section of the template.",
    "projects": "Formatted list of projects for the template fields."
  }
}
Resume Text to Process:
`;

app.post('/api/analyze-resume', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const dataBuffer = fs.readFileSync(req.file.path);
        const data = await pdfParse(dataBuffer);
        const resumeText = data.text;

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        const fullPrompt = PROMPT_TEMPLATE + resumeText;

        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        const text = response.text();

        try {
            const jsonResponse = JSON.parse(text);
            res.json(jsonResponse);
        } catch (parseError) {
            console.error("Error parsing JSON:", parseError);
            // Fallback: try to extract JSON if there's surrounding text (though responseMimeType should prevent this)
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                res.json(JSON.parse(jsonMatch[0]));
            } else {
                res.status(500).json({ error: 'Failed to parse AI response', raw: text });
            }
        }

    } catch (error) {
        console.error('Error processing resume:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
