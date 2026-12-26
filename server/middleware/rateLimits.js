const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const MINUTE = 60 * 1000;

// Render sits behind Cloudflare, which sets this header itself, so visitors can't fake it.
// X-Forwarded-For can be faked there. Without the header (local development) use the connection's address.
const visitorKey = (req) => ipKeyGenerator(req.get('cf-connecting-ip') || req.ip);

const createLimit = (options) => rateLimit({
    keyGenerator: visitorKey,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...options,
});

// Shared by every route that checks a password or token. Successful attempts don't count.
const authLimit = createLimit({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { message: 'Too many failed attempts. Wait 15 minutes and try again.' },
});

// One per form, so using one form doesn't use up another. Generous, because an office or college can share an address.
const createFormLimit = () => createLimit({
    windowMs: 60 * MINUTE,
    limit: 20,
    message: { message: 'Too many submissions from your network. Wait an hour and try again.' },
});

module.exports = { authLimit, createFormLimit };
