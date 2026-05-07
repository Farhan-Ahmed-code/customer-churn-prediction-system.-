const mongoose = require('mongoose');

const batchJobSchema = new mongoose.Schema(
    {
        fileName: { type: String, required: true },
        status: { type: String, required: true, default: 'queued' }, // 'queued', 'processing', 'completed', 'failed'
        totalRows: { type: Number, default: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model('BatchJob', batchJobSchema);
