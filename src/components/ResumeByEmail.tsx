import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Mail } from 'lucide-react';

/**
 * "Email me the resume": a recruiter leaves their email (and optionally name / company),
 * gets the resume link in their inbox, and Kamel gets a note saying who asked.
 * Optional and opt-in; the plain Download button stays next to it.
 */
export default function ResumeByEmail({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    setError('');
    try {
      const res = await fetch('/api/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, company, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) setState('sent');
      else { setState('error'); setError(data.error || 'Something went wrong. Please download the resume directly.'); }
    } catch {
      setState('error');
      setError('No connection. Please download the resume directly.');
    }
  };

  if (state === 'sent') {
    return (
      <p className={`rbe rbe--done ${className}`} role="status">
        <Check size={16} aria-hidden="true" /> Sent! Check your inbox (and spam folder) for the resume.
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className={`rbe-open ${className}`} onClick={() => setOpen(true)}>
        <Mail size={15} aria-hidden="true" /> Email me the resume instead
      </button>
    );
  }

  return (
    <form className={`rbe ${className}`} onSubmit={submit} noValidate={false}>
      <p className="rbe__title">Get the resume in your inbox</p>
      <div className="rbe__row">
        <label className="rbe__field rbe__field--wide">
          <span>Work email *</span>
          <input type="email" required autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
        </label>
        <label className="rbe__field">
          <span>Name</span>
          <input type="text" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="rbe__field">
          <span>Company</span>
          <input type="text" autoComplete="organization" maxLength={100} value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
        {/* Hidden from people; bots fill it in. */}
        <label className="rbe__hp" aria-hidden="true">
          Website <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <div className="rbe__foot">
        <button type="submit" className="rbe__send" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send me the resume'} <ArrowRight size={15} aria-hidden="true" />
        </button>
        <p className="rbe__note">Kamel will see your email so he can follow up. <a href="/privacy">Privacy</a></p>
      </div>
      {state === 'error' && <p className="rbe__err" role="alert">{error}</p>}
    </form>
  );
}
