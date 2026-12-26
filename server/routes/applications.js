const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const {
    submitApplication,
    getAllApplications,
    getResume,
    updateApplicationStatus,
    toggleSavedResume,
    deleteApplication,
    deleteAllApplications
} = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/authMiddleware');
const { createFormLimit } = require('../middleware/rateLimits');

// POST submit application (Public)
router.post('/', createFormLimit(), upload.single('resume'), submitApplication);

// GET all applications (Admin)
router.get('/', protect, admin, getAllApplications);

// GET an application's resume file (Admin)
router.get('/:id/resume', protect, admin, getResume);

// DELETE all applications before a date (Admin)
router.delete('/', protect, admin, deleteAllApplications);

// UPDATE application status (Admin only)
router.patch('/:id/status', protect, admin, updateApplicationStatus);

// SAVE / UNSAVE application resume for future (Admin only)
router.patch('/:id/save', protect, admin, toggleSavedResume);

// DELETE application (Admin only)
router.delete('/:id', protect, admin, deleteApplication);

module.exports = router;

