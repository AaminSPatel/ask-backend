const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Exam",
    required: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  parentName: String,
  mobile: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  city: String,
  address: String,
  role: {
    type: String,
    enum: ["student", "parent", "teacher"],
    required: true,
  },
  answers: [
    {
      questionNumber: Number,
      selectedOption: Number,
      correctAnswer: Number,
    },
  ],
  score: Number,
  totalTime: Number,
  status: {
    type: String,
    enum: ["in-progress", "submitted", "reviewed"],
    default: "in-progress",
  },
  startedAt: Date,
  submittedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);
