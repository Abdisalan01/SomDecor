const nodemailer = require('nodemailer');

function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  if (process.env.SMTP_USER.includes('your-email') || process.env.SMTP_PASS.includes('your-app')) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendEmail({ to, subject, text }) {
  const transport = getTransport();
  if (!transport) {
    console.warn('[Email] NOT SENT – SMTP ma la dejiyin. Fadlan backend/.env ku beddel: SMTP_USER=Gmail-kaaga, SMTP_PASS=App-Password (https://myaccount.google.com/apppasswords). Would have sent to:', to);
    return false;
  }
  try {
    await transport.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text
    });
    console.log('[Email] Sent successfully to:', to);
    return true;
  } catch (err) {
    console.error('[Email] Send failed:', err.message);
    return false;
  }
}

module.exports = { sendEmail };
