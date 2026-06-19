const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromWhatsApp = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886'; // Twilio WhatsApp sandbox number

let client;
if (accountSid && authToken) {
    client = twilio(accountSid, authToken);
} else {
    console.warn('⚠️ Twilio credentials are not set in .env. WhatsApp alerts will be printed in the log (Mock Mode) instead of sent.');
}

const sendWhatsAppAlert = async ({ to, customerName, churnRisk, action }) => {
    let formattedTo = to;
    if (!formattedTo.startsWith('whatsapp:')) {
        formattedTo = `whatsapp:${formattedTo}`;
    }

    const messageBody = `Hello ${customerName},\n\nThis is ChurnSense Customer Success. We notice there might be some issues with your account (current Churn Risk evaluated at ${churnRisk}%). To ensure everything is running smoothly, we recommend: "${action}". Let us know if we can help you with this!\n\nBest,\nYour Support Partner`;

    if (!client) {
        console.log('\n--- Twilio WhatsApp Message (Mock Send) ---');
        console.log(`To: ${formattedTo}`);
        console.log(`From: ${fromWhatsApp}`);
        console.log(`Body:\n${messageBody}`);
        console.log('-------------------------------------------\n');
        return { success: true, mock: true };
    }

    try {
        const response = await client.messages.create({
            body: messageBody,
            from: fromWhatsApp,
            to: formattedTo
        });
        console.log(`[Twilio] WhatsApp alert sent successfully to ${to}. Message SID: ${response.sid}`);
        return { success: true, sid: response.sid };
    } catch (error) {
        console.error('[Twilio] Error sending WhatsApp message:', error.message);
        throw error;
    }
};

module.exports = { sendWhatsAppAlert };
