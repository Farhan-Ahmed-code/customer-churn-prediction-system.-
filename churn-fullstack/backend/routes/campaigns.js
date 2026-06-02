const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Campaign = require('../models/Campaign');

// ── POST /api/campaigns ───────────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { triggerDelay, segmentReason, emailBody, couponCode } = req.body;

        if (!triggerDelay || !segmentReason || !emailBody) {
            return res.status(400).json({ error: 'Missing required campaign fields' });
        }

        const newCampaign = await Campaign.create({
            tenantId: req.tenantId,
            triggerDelay,
            segmentReason,
            emailBody,
            couponCode
        });

        res.status(201).json({ message: 'Campaign created successfully', campaign: newCampaign });
    } catch (err) {
        console.error('Campaign Creation Error:', err.message);
        res.status(500).json({ error: 'Failed to create campaign', detail: err.message });
    }
});

// ── GET /api/campaigns ────────────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
    try {
        const campaigns = await Campaign.find({ tenantId: req.tenantId }).sort({ createdAt: -1 });
        res.status(200).json(campaigns);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch campaigns', detail: err.message });
    }
});

module.exports = router;
