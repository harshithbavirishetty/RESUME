const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdf = require('pdf-parse');
const { extractSkills, generateQuestions } = require('../services/aiService');
const Candidate = require('../models/Candidate');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Upload Resume and Generate Assessment
router.post('/upload', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No resume file uploaded' });
        }

        // 1. Parse PDF
        const dataBuffer = req.file.buffer;
        const pdfData = await pdf(dataBuffer);
        const resumeText = pdfData.text;
        console.log("PDF Parsed. Text Length:", resumeText.length);
        if (resumeText.length < 50) {
            console.warn("Warning: Resume text is very short. PDF might be an image.");
        }

        // 2. Extract Skills using AI
        const skills = await extractSkills(resumeText);

        if (skills.length === 0) {
            return res.status(500).json({ error: 'Failed to extract skills from resume' });
        }

        // 3. Generate Questions using AI
        const questions = await generateQuestions(skills);

        if (questions.length === 0) {
            return res.status(500).json({ error: 'Failed to generate questions' });
        }

        // 4. Create Candidate Record
        const candidate = new Candidate({
            resumeText: resumeText,
            skills: skills,
            questions: questions,
            totalQuestions: questions.length,
            status: 'Pending'
        });

        await candidate.save();

        res.json({
            message: 'Resume processed successfully',
            candidateId: candidate._id,
            skills: skills,
            questions: questions // Sending questions to frontend to start interview
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error processing resume' });
    }
});

// Submit Answers
router.post('/submit/:id', async (req, res) => {
    try {
        const { answers } = req.body; // Array of { questionText, userAnswer } or index based
        const candidate = await Candidate.findById(req.params.id);

        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }

        let score = 0;

        // Evaluate answers
        // We expect answers to be an array matching indices of questions
        // Or better, map by question ID if we had one. Simple index for now.

        if (!answers || !Array.isArray(answers)) {
            return res.status(400).json({ error: 'Invalid answers format' });
        }

        // Update candidate questions with user answers
        candidate.questions.forEach((q, index) => {
            const userAns = answers[index];
            // userAns could be the string value selected
            if (userAns) {
                q.userAnswer = userAns;
                if (userAns === q.correctAnswer) {
                    score++;
                    q.isCorrect = true;
                } else {
                    q.isCorrect = false;
                }
            }
        });

        candidate.score = score;
        candidate.status = score >= (candidate.totalQuestions * 0.6) ? 'Pass' : 'Fail'; // 60% passing mark

        await candidate.save();

        res.json({
            score: candidate.score,
            total: candidate.totalQuestions,
            status: candidate.status,
            results: candidate.questions
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error submitting answers' });
    }
});

// Get Result
router.get('/result/:id', async (req, res) => {
    try {
        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching result' });
    }
});

module.exports = router;
