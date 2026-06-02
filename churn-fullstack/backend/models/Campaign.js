const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
    tenantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required: true,
    },
    triggerDelay: {
        type: String,
        required: true,
    },
    segmentReason: {
        type: String,
        required: true,
    },
    emailBody: {
        type: String,
        required: true
    },
    couponCode: {
        type: String,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Campaign', CampaignSchema);
