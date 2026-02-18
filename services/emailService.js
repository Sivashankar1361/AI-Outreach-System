const nodemailer = require('nodemailer');
require('dotenv').config();

/**
 * Creates a transporter for sending emails via SMTP.
 * Uses specific Gmail settings (App Password required for 2FA).
 */
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || process.env.SMTP_SERVER || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '465'),
    secure: (process.env.SMTP_PORT == '465'), // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USERNAME || process.env.SMTP_USER,
        pass: process.env.SMTP_APP_PASSWORD || process.env.SMTP_PASS,
    },
});

/**
 * Sends an email, redirecting it to the test recipient defined in .env.
 * @param {string} subject - Email subject.
 * @param {string} text - Plain text body.
 * @param {string} html - HTML body.
 */
async function sendEmail(subject, text, html) {
    const toMail = process.env.SMTP_TO_MAIL;
    const fromMail = process.env.SMTP_FROM_MAIL || process.env.SMTP_USERNAME || process.env.SMTP_USER;

    const mailOptions = {
        from: `"Shiva Shankar S" <${fromMail}>`,
        to: toMail, // Redirect all mail as requested
        subject: subject,
        text: text,
        html: html || `<div style="white-space: pre-wrap;">${text}</div>`
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('--- EMAIL SENT ---');
        console.log('To:', mailOptions.to);
        console.log('Message ID:', info.messageId);
        return info;
    } catch (error) {
        console.error('--- EMAIL ERROR ---');
        console.error(error.message);
        throw error;
    }
}

module.exports = { sendEmail };
