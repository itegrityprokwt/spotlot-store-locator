import { parseJsonBody } from '../_lib/auth.js';
import { sendEmail } from '../_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const to = String(body.to || '').trim();
    const subject = String(body.subject || '').trim();
    const html = body.html ? String(body.html) : undefined;
    const text = body.text ? String(body.text) : undefined;

    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        error: 'to, subject, and either html or text are required.',
      });
    }

    const result = await sendEmail({ to, subject, html, text });
    return res.status(200).json({ ok: true, messageId: result?.MessageId || null });
  } catch (error) {
    return res.status(502).json({
      error: error instanceof Error ? error.message : 'Failed to send email',
    });
  }
}
