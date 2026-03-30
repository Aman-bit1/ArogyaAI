const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const { handleUpload } = require('../middleware/upload');
const analyzeController = require('../controllers/analyzeController');

// Validation middleware
const analyzeValidation = [
  body('symptoms')
    .notEmpty().withMessage('Symptoms are required')
    .isLength({ min: 10 }).withMessage('Symptoms must be at least 10 characters')
    .trim()
    .escape()
];

// Protected routes
router.post('/', auth, handleUpload, analyzeValidation, analyzeController.analyze);
router.get('/history', auth, analyzeController.getAnalysisHistory);

module.exports = router;
