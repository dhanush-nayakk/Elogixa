const express = require('express');
const router = express.Router();
const { handleWebhook } = require('../controllers/webhookController');
const { requireWebhookSecret } = require('../middleware/webhookAuth');

router.post('/', requireWebhookSecret, handleWebhook);

module.exports = router;