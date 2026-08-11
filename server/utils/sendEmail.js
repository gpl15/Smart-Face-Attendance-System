const nodemailer = require('nodemailer');

// If SMTP env vars aren't set, we don't fail the request -- we just log the
// content to the console. This keeps forgot-password flows testable locally
// without requiring a real mail provider.
const sendEmail = async ({ to, subject, text }) => {
  const smtpConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (!smtpConfigured) {
    console.log('--- Email (SMTP not configured, logging instead) ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(text);
    console.log('-----------------------------------------------------');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject,
    text,
  });
};

module.exports = sendEmail;
