const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const Exam = require('../models/Exam');

// Get all candidates
router.get('/', async (req, res) => {
  try {
    const candidates = await Candidate.find().populate('examId').sort({ createdAt: -1 });
    res.json({ candidates });
  } catch (error) {
    console.error('Fetch candidates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create candidate
router.post('/', async (req, res) => {
  try {
    const candidate = new Candidate(req.body);
    await candidate.save();
    res.status(201).json({ candidate });
  } catch (error) {
    console.error('Create candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get candidate by ID
router.get('/:candidateId', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.candidateId).populate('examId');
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json({ candidate });
  } catch (error) {
    console.error('Fetch candidate error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update candidate answers
router.put('/:candidateId/answers', async (req, res) => {
  try {
    const { questionNumber, selectedOption, correctAnswer } = req.body;
    console.log('body', req.body, req.params.candidateId);

    const candidate = await Candidate.findById(req.params.candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Find if answer for this question already exists
    const existingAnswerIndex = candidate.answers.findIndex(
      (answer) => answer.questionNumber === questionNumber
    );

    if (existingAnswerIndex !== -1) {
      // Update existing answer
      candidate.answers[existingAnswerIndex].selectedOption = selectedOption;
      candidate.answers[existingAnswerIndex].correctAnswer = correctAnswer;
    } else {
      // Add new answer
      candidate.answers.push({ questionNumber, selectedOption, correctAnswer });
    }

    await candidate.save();
    res.json({ candidate });
  } catch (error) {
    console.error('Update answers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit exam
router.post('/:candidateId/submit', async (req, res) => {
  try {
    const { score, totalTime } = req.body;
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.candidateId,
      {
        score,
        totalTime,
        status: 'submitted',
        submittedAt: new Date(),
      },
      { new: true }
    );
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json({ candidate });
  } catch (error) {
    console.error('Submit exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
