const express = require('express');
const router = express.Router();
const multer = require('multer');
const BatchJob = require('../models/BatchJob');

// Setup multer RAM storage for mock ingestion
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// POST /api/ingestion/upload
router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
    }

    try {
        // Create a new batch job in MongoDB with "queued" status
        const newJob = await BatchJob.create({
            fileName: req.file.originalname,
            status: 'queued',
            totalRows: 0 // Would typically be parsed asynchronously
        });

        // Simulating the handoff to a background worker
        console.log(`[Ingestion] Queued file ${req.file.originalname} as Job ID: ${newJob._id}`);

        res.status(202).json({
            message: 'File ingested and queued for processing successfully',
            jobId: newJob._id,
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to process ingestion payload', detail: err.message });
    }
});

module.exports = router;
