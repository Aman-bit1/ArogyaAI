const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const reportController = require('../controllers/reportController');

// All routes are protected
router.use(auth);

// Get statistics for dashboard
router.get('/stats', reportController.getStats);

// Get all reports (with pagination)
router.get('/', reportController.getReports);

// Get single report by ID
router.get('/:id', reportController.getReportById);

// Delete report
router.delete('/:id', reportController.deleteReport);

module.exports = router;
