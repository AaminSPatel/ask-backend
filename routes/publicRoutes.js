const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');

// Get public results
router.get('/results', async (req, res) => {
  try {
    const results = await Candidate.find({ status: 'submitted' })
      .populate('examId')
      .select('fullName score totalTime submittedAt examId')
      .sort({ submittedAt: -1 });
    res.json({ results });
  } catch (error) {
    console.error('Fetch public results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get result by ID
router.get('/results/:id', async (req, res) => {
  try {
    const result = await Candidate.findById(req.params.id)
      .populate('examId')
      .select('fullName score totalTime submittedAt examId');
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    res.json({ result });
  } catch (error) {
    console.error('Fetch result error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update result
router.put('/results/:id', async (req, res) => {
  try {
    const result = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('examId')
      .select('fullName score totalTime submittedAt examId');
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    res.json({ result });
  } catch (error) {
    console.error('Update result error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete result
router.delete('/results/:id', async (req, res) => {
  try {
    const result = await Candidate.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    res.json({ message: 'Result deleted successfully' });
  } catch (error) {
    console.error('Delete result error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
