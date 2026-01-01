const mongoose = require('mongoose');

const committeeMemberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  description: String,
  image: String,
  email: String,
  phone: String,
  isFounder: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.models.CommitteeMember || mongoose.model("CommitteeMember", committeeMemberSchema);
