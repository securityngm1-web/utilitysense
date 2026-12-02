const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Load .env values if present
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .forEach((l) => {
      const idx = l.indexOf('=');
      const k = l.slice(0, idx).trim();
      const v = l.slice(idx + 1).trim();
      if (k && process.env[k] === undefined) process.env[k] = v;
    });
}

async function test() {
  const host = (process.env.SMTP_HOST || 'smtp.office365.com').trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = (process.env.SMTP_USER || 'verify.software2040@pgel.in').trim();
  const pass = (process.env.SMTP_PASS || 'fmdrdczrxkpjrbsv').trim();

  console.log(`Testing SMTP (${host}:${port}, secure=${secure}) for: ${user}`);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass },
    tls: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: false
    }
  });

  try {
    await transporter.verify();
    console.log(`✅ Success verifying SMTP connection for: ${user}`);

    console.log('Sending test message...');
    const info = await transporter.sendMail({
      from: `"UtilitySense Verification" <${user}>`,
      to: user,
      subject: 'Office 365 SMTP Test - UtilitySense',
      text: 'This is a test email verifying that SMTP is working properly.'
    });
    console.log(`✅ Test email successfully sent! Message ID: ${info.messageId}`);
  } catch (err) {
    console.error(`❌ Failed for: ${user}. Error: ${err.message}`);
  }
}

test();
