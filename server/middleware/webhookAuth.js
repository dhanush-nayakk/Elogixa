const { createHash, timingSafeEqual } = require('crypto');

const hash = (value) => createHash('sha256').update(value).digest();

if (!process.env.DIALOGFLOW_WEBHOOK_SECRET) {
    console.warn('DIALOGFLOW_WEBHOOK_SECRET is not set, so chatbot requests will be refused.');
}

// Only Dialogflow knows the secret. It sends it as a header, set on the agent's Fulfillment page.
const requireWebhookSecret = (req, res, next) => {
    const secret = process.env.DIALOGFLOW_WEBHOOK_SECRET;
    if (!secret) return res.status(503).json({ message: 'Webhook is not configured' });
    if (!timingSafeEqual(hash(req.get('x-webhook-secret') || ''), hash(secret))) {
        return res.status(401).json({ message: 'Not authorized' });
    }
    next();
};

module.exports = { requireWebhookSecret };
