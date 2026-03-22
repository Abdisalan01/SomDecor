// Test email - run: node test-email.js
// Sends to abdisalan.relsoft@gmail.com if configured
require('dotenv').config();
const { sendEmail } = require('./utils/email');

const testTo = process.argv[2] || 'abdisalan.relsoft@gmail.com';

async function test() {
  if (!process.env.SMTP_USER || process.env.SMTP_USER.includes('your-email')) {
    console.error('ERROR: Ku buuxi backend/.env - SMTP_USER iyo SMTP_PASS (Gmail + App Password)');
    process.exit(1);
  }
  console.log('Sending test email to:', testTo);
  const ok = await sendEmail({
    to: testTo,
    subject: 'SomDecor - Test Email',
    text: 'Tani waa email test. Haddii aad heshay, SMTP waa shaqeynaya!'
  });
  console.log(ok ? 'SUCCESS: Email sent!' : 'FAILED: Check SMTP credentials');
  process.exit(ok ? 0 : 1);
}
test();
