/**
 * AI Recipe Routes - API endpoints for AI-powered recipe generation
 * 
 * NOTE: This feature is currently DISABLED.
 * Uncomment the route in server.js to re-enable.
 */

const express = require('express');
const router = express.Router();

// All AI endpoints return disabled message
router.post('/generate-recipe', (req, res) => {
    res.status(503).json({ 
        message: 'AI recipe generation is currently disabled. Please use the smart suggestion system at /api/recipes/ai-suggest instead.',
        alternative: '/api/recipes/ai-suggest?ingredients=rice,egg,onion'
    });
});

router.post('/generate-multiple', (req, res) => {
    res.status(503).json({ 
        message: 'AI recipe generation is currently disabled. Please use the smart suggestion system at /api/recipes/ai-suggest instead.',
        alternative: '/api/recipes/ai-suggest?ingredients=rice,egg,onion'
    });
});

module.exports = router;
