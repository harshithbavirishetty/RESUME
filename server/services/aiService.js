const Groq = require("groq-sdk");
const dotenv = require('dotenv');
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function extractSkills(resumeText) {
  try {
    const prompt = `
      Analyze the following resume text and extract the key technical skills and soft skills.
      Return the result as a simple comma-separated list of strings. 
      Do not include any other text or formatting.
      
      Resume Request: ${resumeText.substring(0, 10000)}
    `;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama-3.3-70b-versatile",
    });

    const text = completion.choices[0]?.message?.content || "";

    // Basic cleanup
    const skills = text.split(',').map(s => s.trim()).filter(s => s.length > 0);
    return skills;
  } catch (error) {
    console.error("Error extracting skills:", error);
    return [];
  }
}

async function generateQuestions(skills) {
  try {
    const prompt = `
      Based on the following skills: "${skills.join(', ')}", generate 10 multiple-choice interview questions.
      
      Return the response in a strictly valid JSON format. 
      The JSON should be an array of objects, where each object has:
      - "questionText": The question string
      - "options": An array of 4 strings
      - "correctAnswer": The correct option string (must be one of the options)
      
      Example format:
      [
        {
          "questionText": "What is...",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A"
        }
      ]
      
      Do not use markdown code blocks. Return only the JSON.
    `;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" }
    });

    let text = completion.choices[0]?.message?.content || "";

    // Strip markdown formatting if present
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const result = JSON.parse(text);

    // Handle cases where the result might be wrapped in an object
    // Depending on the model, it might return { "questions": [...] } or just [...]
    if (Array.isArray(result)) {
      return result;
    } else if (result.questions && Array.isArray(result.questions)) {
      return result.questions;
    } else {
      // Fallback: try to find an array in the values
      const possibleArray = Object.values(result).find(val => Array.isArray(val));
      if (possibleArray) return possibleArray;

      console.error("Unexpected JSON structure:", result);
      return [];
    }
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
}

module.exports = { extractSkills, generateQuestions };
