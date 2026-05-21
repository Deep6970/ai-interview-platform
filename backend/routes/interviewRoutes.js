const express = require('express');
const router = express.Router();
const {
  generateQuestions,
  evaluateAnswers,
  getHistory,
  getInterviewDetails,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

// All interview endpoints are protected by authentication middleware
router.post('/generate', protect, generateQuestions);
router.post('/evaluate', protect, evaluateAnswers);
router.get('/history', protect, getHistory);
router.get('/:id', protect, getInterviewDetails);

module.exports = router;
