require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const interviewRoutes = require('./routes/interviewRoutes');

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(express.json());

// Enable CORS dynamically for localhost and Vercel deployments
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, postman, or curl requests)
    if (!origin) return callback(null, true);
    
    // Allowed patterns: localhost, 127.0.0.1, or any vercel.app domain
    const allowedPatterns = [
      /^http:\/\/localhost:\d+$/,
      /^http:\/\/127\.0\.0\.1:\d+$/,
      /\.vercel\.app$/ // Matches any vercel subdomains and preview URLs
    ];
    
    const isAllowed = allowedPatterns.some(pattern => pattern.test(origin)) || origin === frontendUrl;
    
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Basic Route for verification
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the AI-Powered Interview Preparation Platform API.' });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
