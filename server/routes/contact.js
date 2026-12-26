const express = require('express');
const router = express.Router();
const { submitContactMessage, getAllMessages, deleteMessage, deleteAllMessages } = require('../controllers/contactController');
const { protect, admin } = require('../middleware/authMiddleware');
const { createFormLimit } = require('../middleware/rateLimits');

// @desc    Submit a contact message
// @route   POST /api/contact
router.post('/', createFormLimit(), submitContactMessage);

// @desc    Get all contact messages
// @route   GET /api/contact
router.get('/', protect, admin, getAllMessages);

// @desc    Delete a single message
// @route   DELETE /api/contact/:id
router.delete('/:id', protect, admin, deleteMessage);

// @desc    Delete all messages
// @route   DELETE /api/contact
router.delete('/', protect, admin, deleteAllMessages);

module.exports = router;
