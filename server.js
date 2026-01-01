
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/candidates', require('./routes/candidatesRoutes'));
app.use('/api/exams', require('./routes/examsRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/committee-members', require('./routes/committeeMembersRoutes'));
app.use('/api/events', require('./routes/eventsRoutes'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
