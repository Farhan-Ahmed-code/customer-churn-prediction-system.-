const mongoose = require('mongoose');

const CampaignLogSchema = new mongoose.Schema({
    customerId: {
        type: String, // Can be customer ID string or ObjectId depending on input
        required: true
    },
    campaignId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign',
        required: true
    },
    domain: {
        type: String,
        required: true
    },
    channel: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['sent', 'failed'],
        required: true
    },
    sentAt: {
        type: Date,
        default: Date.now,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('CampaignLog', CampaignLogSchema);
