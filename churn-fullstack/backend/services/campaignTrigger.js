const Campaign = require('../models/Campaign');
const CampaignLog = require('../models/CampaignLog');
const { sendRetentionEmail } = require('./emailService');
const { sendWhatsAppAlert } = require('./whatsappService');
const fs = require('fs');
const path = require('path');

const triggerCampaigns = async ({ customerId, customerData, churnRisk, domain, tenantId }) => {
    try {
        // Load threshold config
        const configPath = path.join(__dirname, '../config/domains', `${domain}.json`);
        let threshold = 70; // fallback default
        if (fs.existsSync(configPath)) {
            const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            if (config.defaultThreshold !== undefined) {
                threshold = config.defaultThreshold > 1 ? config.defaultThreshold : config.defaultThreshold * 100;
            }
        }

        const riskVal = typeof churnRisk === 'number' ? churnRisk : parseFloat(churnRisk) || 0;

        // Check if churn risk exceeds the threshold
        if (riskVal >= threshold) {
            console.log(`[Campaign Trigger] Churn risk ${riskVal}% exceeds threshold ${threshold}% for customer ${customerId} (domain: ${domain})`);
            
            // Find active campaigns matching segment and tenant
            const query = { isActive: true };
            if (tenantId) {
                query.tenantId = tenantId;
            }
            const campaigns = await Campaign.find(query);

            for (const campaign of campaigns) {
                // Determine channels (default to email if not specified)
                const channels = campaign.channel || ['email'];
                const channelList = Array.isArray(channels) ? channels : [channels];

                for (const ch of channelList) {
                    const chLower = String(ch).toLowerCase();
                    let status = 'sent';
                    try {
                        if (chLower === 'email' || chLower.includes('email')) {
                            await sendRetentionEmail({
                                to: customerData.email || 'customer@example.com',
                                customerName: customerData.name || customerData.customerName || customerId,
                                domain,
                                churnRisk: riskVal,
                                offerType: 'discount'
                            });
                        } else if (chLower === 'whatsapp' || chLower.includes('whatsapp')) {
                            await sendWhatsAppAlert({
                                to: customerData.phone || '+14155238886',
                                customerName: customerData.name || customerData.customerName || customerId,
                                churnRisk: riskVal,
                                action: 'Schedule a call to discuss a customized win-back offer'
                            });
                        }
                    } catch (err) {
                        console.error(`[Campaign Trigger] Failed to send to channel ${chLower}:`, err.message);
                        status = 'failed';
                    }

                    // Save CampaignLog to MongoDB
                    await CampaignLog.create({
                        customerId,
                        campaignId: campaign._id,
                        domain,
                        channel: chLower,
                        status,
                        sentAt: new Date()
                    });
                    console.log(`[Campaign Trigger] Logged campaign execution for ${customerId} on channel ${chLower} with status: ${status}`);
                }
            }
        }
    } catch (err) {
        console.error('[Campaign Trigger] Error running campaign triggers:', err.message);
    }
};

module.exports = { triggerCampaigns };
