const express = require('express');
const router = express.Router();
const CommitteeMember = require('../models/CommitteeMember');

// Get all committee members
router.get('/', async (req, res) => {
  try {
    const members = await CommitteeMember.find().sort({ order: 1 });
    res.json({ members });
  } catch (error) {
    console.error('Fetch committee members error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create committee member
router.post('/', async (req, res) => {
  try {
    const member = new CommitteeMember(req.body);
    await member.save();
    res.status(201).json({ member });
  } catch (error) {
    console.error('Create committee member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
