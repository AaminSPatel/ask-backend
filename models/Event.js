const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  date: {
    type: Date,
    required: true,
  },
  location: String,
  image: String,
  category: {
    type: String,
    enum: ["program", "activity", "workshop", "other"],
    default: "activity",
  },
  details: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.models.Event || mongoose.model("Event", eventSchema);
