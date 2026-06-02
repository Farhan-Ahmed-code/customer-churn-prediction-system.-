const express = require('express');
const router = express.Router();
const Workflow = require('../models/Workflow');

// GET /api/workflows
router.get('/', async (req, res) => {
    try {
        const workflows = await Workflow.find().sort({ createdAt: -1 });
        res.status(200).json({ count: workflows.length, workflows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch workflows', detail: err.message });
    }
});

// POST /api/workflows
router.post('/', async (req, res) => {
    try {
        const newWorkflow = await Workflow.create(req.body);
        res.status(201).json(newWorkflow);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create workflow', detail: err.message });
    }
});

module.exports = router;
