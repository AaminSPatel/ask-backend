const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Question = require('../models/Question');

// Get active exam
router.get('/active', async (req, res) => {
  try {
    const exam = await Exam.findOne({ status: 'active' });
    if (!exam) {
      return res.status(404).json({ error: 'No active exam found' });
    }
    res.json({ exam });
  } catch (error) {
    console.error('Fetch active exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Get active exam
router.get('/', async (req, res) => {
  try {
    const exam = await Exam.find();
    if (!exam) {
      return res.status(404).json({ error: 'No active exam found' });
    }
    res.json({ exam });
  } catch (error) {
    console.error('Fetch active exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get exam questions
router.get('/:examId/questions', async (req, res) => {
  try {
    const questions = await Question.find({ examId: req.params.examId }).sort({ questionNumber: 1 });
    res.json({ questions });
  } catch (error) {
    console.error('Fetch questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add questions to exam
router.post('/:examId/questions', async (req, res) => {
  try {
    const { questions } = req.body;
    const examId = req.params.examId;

    // Validate exam exists
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    // Get the current highest question number for this exam
    const lastQuestion = await Question.findOne({ examId }).sort({ questionNumber: -1 });
    let nextQuestionNumber = lastQuestion ? lastQuestion.questionNumber + 1 : 1;

    // Create question documents
    const questionDocuments = questions.map(q => ({
      examId,
      questionNumber: nextQuestionNumber++,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      difficulty: q.difficulty
    }));

    const createdQuestions = await Question.insertMany(questionDocuments);

    // Update exam's totalQuestions count
    await Exam.findByIdAndUpdate(examId, {
      $inc: { totalQuestions: questions.length }
    });

    res.status(201).json({
      message: 'Questions added successfully',
      questions: createdQuestions
    });
  } catch (error) {
    console.error('Add questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get exam by ID
router.get('/:id', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    res.json({ exam });
  } catch (error) {
    console.error('Fetch exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update exam
router.put('/:id', async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    res.json({ exam });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add single or multiple questions (smart route)
router.post('/:examId/questions', async (req, res) => {
  try {
    const examId = req.params.examId;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    // Normalize input (single → array)
    let questionsInput = [];

    if (req.body.questions && Array.isArray(req.body.questions)) {
      questionsInput = req.body.questions;
    } else if (req.body.question) {
      questionsInput = [req.body];
    } else {
      return res.status(400).json({ error: 'Invalid question data' });
    }

    // Find last question number
    const lastQuestion = await Question.findOne({ examId }).sort({ questionNumber: -1 });
    let nextQuestionNumber = lastQuestion ? lastQuestion.questionNumber + 1 : 1;

    const questionDocs = questionsInput.map(q => ({
      examId,
      questionNumber: nextQuestionNumber++,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      difficulty: q.difficulty || 'medium'
    }));

    const createdQuestions = await Question.insertMany(questionDocs);

    // Update totalQuestions
    exam.totalQuestions += createdQuestions.length;
    await exam.save();

    res.status(201).json({
      message: 'Questions added successfully',
      addedCount: createdQuestions.length,
      questions: createdQuestions
    });

  } catch (error) {
    console.error('Add questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update exam status
router.patch('/:examId/status', async (req, res) => {
  try {
    const { status } = req.body;
    const { examId } = req.params;

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status. Allowed: active, inactive'
      });
    }

    // If activating this exam, deactivate others
    if (status === 'active') {
      await Exam.updateMany(
        { _id: { $ne: examId } },
        { status: 'inactive' }
      );
    }

    const exam = await Exam.findByIdAndUpdate(
      examId,
      { status },
      { new: true }
    );

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    res.json({
      message: 'Exam status updated successfully',
      exam
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Delete exam
router.delete('/:id', async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
