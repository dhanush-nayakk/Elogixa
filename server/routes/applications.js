const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const {
    submitApplication,
    getAllApplications,
    updateApplicationStatus,
    toggleSavedResume,
    deleteApplication,
    deleteAllApplications
} = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/authMiddleware');

// POST submit application (Public)
router.post('/', upload.single('resume'), submitApplication);

// GET all applications (Admin)
router.get('/', protect, admin, getAllApplications);

// DELETE all applications before a date (Admin)
router.delete('/', protect, admin, deleteAllApplications);

// UPDATE application status (Admin only)
router.patch('/:id/status', protect, admin, updateApplicationStatus);

// SAVE / UNSAVE application resume for future (Admin only)
router.patch('/:id/save', protect, admin, toggleSavedResume);

// DELETE application (Admin only)
router.delete('/:id', protect, admin, deleteApplication);

module.exports = router;

