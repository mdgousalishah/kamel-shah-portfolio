/**
 * "Email me the resume" — POST /api/resume
 *
 * A visitor (usually a recruiter) leaves their email, and optionally name and company.
 * 1. They get an email with a link to Kamel's resume (the PDF on kamelshah.in).
 * 2. Kamel gets an email saying who asked, so he knows which recruiters were interested.
 * They give these details themselves; the privacy page explains it. Uses the same SMTP setup
 * as the contact form (CONTACT_SMTP_*).
 */
import { buildTransporter, DEFAULT_RECIPIENT, escapeHtml, headerSafe } from './contactCore.js';

const SITE = 'https://kamelshah.in';
const RESUME_URL = `${SITE}/Photos/MOHAMMED%20GOUS%20ALI%20SHAH%20RESUME.pdf`;
const MAX_PER_HOUR = 3;

export interface ResumeResult { status: number; body: { ok: true } | { error: string } }

const rate = new Map<string, { at: number; n: number }>();
function limited(id: string) {
  const now = Date.now();
  const e = rate.get(id);
  if (!e || now - e.at > 3_600_000) { rate.set(id, { at: now, n: 1 }); return false; }
  e.n += 1;
  return e.n > MAX_PER_HOUR;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function handleResumeRequest(body: unknown, clientId: string): Promise<ResumeResult> {
  if (limited(clientId)) return { status: 429, body: { error: 'Too many requests. Please try again later.' } };
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

  // Honeypot: people never fill it in; bots get a normal reply and nothing is sent.
  if (str(b.website, 200)) return { status: 200, body: { ok: true } };

  const email = str(b.email, 254);
  const name = str(b.name, 80);
  const company = str(b.company, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { status: 400, body: { error: 'Please enter a valid email address.' } };
  }

  const transporter = buildTransporter();
  const owner = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_RECIPIENT;
  if (!transporter) {
    return { status: 503, body: { error: `Email isn't available right now. Please download the resume directly or write to ${owner}.` } };
  }

  const from = `"Md. Gous Ali Shah (Kamel Shah)" <${process.env.CONTACT_SMTP_USER}>`;
  const hello = name ? `Hi ${escapeHtml(name)},` : 'Hi,';
  try {
    // 1. The resume, to the person who asked.
    await transporter.sendMail({
      from,
      to: email,
      replyTo: owner,
      subject: 'Resume – Md. Gous Ali Shah, Frontend Developer (React)',
      text: [
        name ? `Hi ${name},` : 'Hi,',
        '',
        'Thank you for your interest. Here is my resume:',
        RESUME_URL,
        '',
        `Portfolio: ${SITE}`,
        `One-minute summary for recruiters: ${SITE}/recruiters`,
        '',
        'You can reply to this email to reach me directly.',
        '',
        'Md. Gous Ali Shah (Kamel Shah)',
        'Frontend Developer (React) · Parbhani, Maharashtra',
      ].join('\n'),
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;padding:32px;background:#070B18;border-radius:14px;color:#EEF2FB;">
          <p style="font-size:15px;margin:0 0 14px;">${hello}</p>
          <p style="font-size:15px;line-height:1.6;margin:0 0 22px;color:#C6CFE4;">Thank you for your interest. Here is my resume:</p>
          <a href="${RESUME_URL}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#F2F5FD;color:#0A1024;font-weight:600;text-decoration:none;">Download resume (PDF)</a>
          <p style="font-size:14px;line-height:1.7;margin:26px 0 0;color:#C6CFE4;">
            Portfolio: <a href="${SITE}" style="color:#8FBAFF;">kamelshah.in</a><br/>
            One-minute summary: <a href="${SITE}/recruiters" style="color:#8FBAFF;">kamelshah.in/recruiters</a>
          </p>
          <p style="font-size:13px;margin:26px 0 0;color:#8F9BB8;">You can reply to this email to reach me directly.<br/>— Md. Gous Ali Shah (Kamel Shah), Frontend Developer (React)</p>
        </div>`,
    });

    // 2. A note to Kamel about who asked.
    await transporter.sendMail({
      from: `"Portfolio" <${process.env.CONTACT_SMTP_USER}>`,
      to: owner,
      replyTo: `"${headerSafe(name || email)}" <${headerSafe(email)}>`,
      subject: `[Portfolio] Resume requested by ${headerSafe(name || email)}${company ? ` (${headerSafe(company)})` : ''}`,
      text: [`Email:   ${email}`, `Name:    ${name || '—'}`, `Company: ${company || '—'}`, '', 'They were sent the resume link.'].join('\n'),
    });

    return { status: 200, body: { ok: true } };
  } catch (err) {
    console.error('[ResumeAPI] Failed to send:', err);
    return { status: 502, body: { error: 'The email could not be sent. Please download the resume directly.' } };
  }
}
