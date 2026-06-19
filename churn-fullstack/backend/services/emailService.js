const sgMail = require('@sendgrid/mail');

const apiKey = process.env.SENDGRID_API_KEY;
const fromEmail = process.env.SENDGRID_FROM_EMAIL;

if (apiKey) {
    sgMail.setApiKey(apiKey);
} else {
    console.warn('⚠️ SendGrid API key is not set in .env. Emails will be printed in the log (Mock Mode) instead of sent.');
}

const templates = {
    discount: (customerName, domain) => ({
        subject: `Exclusive Renewal Discount for ${customerName}`,
        text: `Hi ${customerName},\n\nWe noticed you are active on our ${domain} platform. To thank you for your support, we've prepared an exclusive 20% discount on your next renewal billing.\n\nBest regards,\nThe Retention Team`,
        html: `<p>Hi <strong>${customerName}</strong>,</p><p>We noticed you are active on our <strong>${domain}</strong> platform. To thank you for your support, we've prepared an exclusive <strong>20% discount</strong> on your next renewal billing.</p><p>Best regards,<br>The Retention Team</p>`
    }),
    priority_support: (customerName, domain) => ({
        subject: `Priority VIP Support Upgrade for ${customerName}`,
        text: `Hi ${customerName},\n\nWe want to ensure your operations on ${domain} run seamlessly. We have upgraded your account to our Priority Support SLA to help address any challenges you encounter instantly.\n\nBest regards,\nThe Retention Team`,
        html: `<p>Hi <strong>${customerName}</strong>,</p><p>We want to ensure your operations on <strong>${domain}</strong> run seamlessly. We have upgraded your account to our <strong>Priority Support SLA</strong> to help address any challenges you encounter instantly.</p><p>Best regards,<br>The Retention Team</p>`
    }),
    feature_unlock: (customerName, domain) => ({
        subject: `Premium Feature Unlock for ${customerName}`,
        text: `Hi ${customerName},\n\nUnlock the full potential of our platform. We've added complimentary access to all premium features on your ${domain} account for the next 30 days.\n\nBest regards,\nThe Retention Team`,
        html: `<p>Hi <strong>${customerName}</strong>,</p><p>Unlock the full potential of our platform. We've added complimentary access to all <strong>premium features</strong> on your <strong>${domain}</strong> account for the next 30 days.</p><p>Best regards,<br>The Retention Team</p>`
    }),
    personal_outreach: (customerName, domain) => ({
        subject: `Feedback Request from Customer Success Team`,
        text: `Hi ${customerName},\n\nI am reaching out personally to learn how we can improve your experience using ChurnSense on your ${domain} account. Please let me know if you have 10 minutes to sync this week.\n\nBest regards,\nCustomer Success Manager`,
        html: `<p>Hi <strong>${customerName}</strong>,</p><p>I am reaching out personally to learn how we can improve your experience using ChurnSense on your <strong>${domain}</strong> account. Please let me know if you have 10 minutes to sync this week.</p><p>Best regards,<br>Customer Success Manager</p>`
    })
};

const sendRetentionEmail = async ({ to, customerName, domain, churnRisk, offerType }) => {
    const templateBuilder = templates[offerType];
    if (!templateBuilder) {
        throw new Error(`Invalid offerType: ${offerType}`);
    }

    const { subject, text, html } = templateBuilder(customerName, domain);

    const msg = {
        to,
        from: fromEmail || 'no-reply@churnsense.ai',
        subject,
        text,
        html,
    };

    if (!apiKey) {
        console.log('\n--- SendGrid Email (Mock Send) ---');
        console.log(`To: ${to}`);
        console.log(`From: ${msg.from}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body (Text):\n${text}`);
        console.log('---------------------------------\n');
        return { success: true, mock: true };
    }

    try {
        await sgMail.send(msg);
        console.log(`[SendGrid] Email sent successfully to ${to} for offer: ${offerType}`);
        return { success: true };
    } catch (error) {
        console.error('[SendGrid] Error sending email:', error.response?.body || error.message);
        throw error;
    }
};

module.exports = { sendRetentionEmail };
