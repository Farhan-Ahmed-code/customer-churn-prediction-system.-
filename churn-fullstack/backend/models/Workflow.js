const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        trigger: {
            field: { type: String, required: true },
            operator: { type: String, required: true },
            value: { type: String, required: true },
        },
        action: {
            type: { type: String, required: true },
            config: { type: String, required: true },
        },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Workflow', workflowSchema);
