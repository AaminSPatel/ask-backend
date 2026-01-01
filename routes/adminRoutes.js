const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Exam = require('../models/Exam');
const Candidate = require('../models/Candidate');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = require('../middleware/auth').generateToken(user._id);
    res.json({ token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      email,
      password: hashedPassword,
      role: 'admin',
    });

    await user.save();
    const token = require('../middleware/auth').generateToken(user._id);
    res.status(201).json({ token });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all exams
router.get('/exams', authenticateToken, async (req, res) => {
  try {
    const exams = await Exam.find().sort({ createdAt: -1 });
    res.json({ exams });
  } catch (error) {
    console.error('Fetch exams error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create exam
router.post('/exams', async (req, res) => {
  try {
    const { title, description, date, duration } = req.body;

    const exam = new Exam({
      title,
      description,
      date: new Date(date),
      duration,
      totalQuestions: 0,
    });

    await exam.save();
    res.status(201).json({ exam });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get exam by ID
router.get('/exams/:examId', authenticateToken, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.examId);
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
router.put('/exams/:examId', authenticateToken, async (req, res) => {
  try {
    const updateData = {};
    if (req.body.title !== undefined) updateData.title = req.body.title;
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.date !== undefined) updateData.date = new Date(req.body.date);
    if (req.body.duration !== undefined) updateData.duration = req.body.duration;
    if (req.body.status !== undefined) updateData.status = req.body.status;

    const exam = await Exam.findByIdAndUpdate(
      req.params.examId,
      updateData,
      { new: true }
    );

    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    res.json({ exam });
  } catch (error) {
    console.error('Update exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update exam status
router.put('/exams/:examId/status', authenticateToken, async (req, res) => {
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
router.delete('/exams/:examId', authenticateToken, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.examId);
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    console.error('Delete exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all candidates
router.get('/candidates', authenticateToken, async (req, res) => {
  try {
    const candidates = await Candidate.find().populate('examId').sort({ createdAt: -1 });
    res.json({ candidates });
  } catch (error) {
    console.error('Fetch candidates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get results
router.get('/results', authenticateToken, async (req, res) => {
  try {
    const candidates = await Candidate.find({ status: 'submitted' })
      .populate('examId')
      .sort({ score: -1 }); // Sort by score descending

    // Group candidates by role
    const byRole = {};
    const roles = ['student', 'parent', 'teacher'];

    roles.forEach(role => {
      const roleCandidates = candidates.filter(c => c.role === role).map(c => ({
        id: c._id,
        name: c.name,
        email: c.email,
        score: c.score,
        submittedAt: c.submittedAt
      }));

      byRole[role] = {
        total: roleCandidates.length,
        qualified: Math.min(100, roleCandidates.length), // Top 100 or all if less
        final: Math.min(10, roleCandidates.length), // Top 10 or all if less
        candidates: roleCandidates
      };
    });

    const totalCandidates = candidates.length;

    res.json({
      results: {
        totalCandidates,
        byRole
      }
    });
  } catch (error) {
    console.error('Fetch results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Publish results
router.post('/results/publish', authenticateToken, async (req, res) => {
  try {
    // Logic to publish results
    res.json({ message: 'Results published successfully' });
  } catch (error) {
    console.error('Publish results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user by ID
router.get('/users/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Fetch user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
