const test = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { sendRegistrationEmailOtp } = require('../dist/utils/emailService');

test('registration sends through Resend and rejects failed requests', async t => {
  process.env.RESEND_API_KEY = 'test-key';
  process.env.RESEND_FROM_EMAIL = 'verify@example.org';
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'accepted' }));
  await sendRegistrationEmailOtp('user@example.org', '123456');
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, 'https://api.resend.com/emails');
  assert.equal(options.headers.Authorization, 'Bearer test-key');
  const body = JSON.parse(options.body);
  assert.equal(body.from, 'verify@example.org');
  assert.equal(body.to, 'user@example.org');
  assert.match(body.text, /123456/);
  request.mock.mockImplementation(async () => Response.json({}, { status: 403 }));
  await assert.rejects(sendRegistrationEmailOtp('user@example.org', '123456'), /not accepted/);
});

test('SMTP login can differ from the verified sender', async t => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.resend.com', SMTP_USER: 'resend', SMTP_PASS: 'test-key',
    EMAIL_FROM: 'verify@example.org',
  });
  const sendMail = t.mock.fn(async () => ({ accepted: ['user@example.org'] }));
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail }));
  await sendRegistrationEmailOtp('user@example.org', '123456');
  assert.equal(sendMail.mock.calls[0].arguments[0].from, 'Fast Careers <verify@example.org>');
});
