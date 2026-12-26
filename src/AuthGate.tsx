import { useEffect, useState } from 'react';
import App from './App';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Props = { children?: never };

export default function AuthGate(_props: Props) {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [stage, setStage] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setBusy(false); return; }
    const client = supabase;
    let alive = true;
    const initialise = async () => {
      const { data, error: sessionError } = await client.auth.getSession();
      if (!alive) return;
      if (sessionError) setError(sessionError.message);
      if (data.session?.user.email) {
        const { error: familyError } = await client.rpc('ensure_my_family');
        if (familyError) setError(familyError.message);
        else setSessionEmail(data.session.user.email);
      }
      setBusy(false);
    };
    void initialise();
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (alive) setSessionEmail(session?.user.email ?? null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setMessage('');
    const { error: sendError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    });
    if (sendError) setError(sendError.message);
    else { setStage('code'); setMessage('A verification code has been sent to your email address.'); }
    setBusy(false);
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setMessage('');
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(), token: code.trim(), type: 'email',
    });
    if (verifyError) setError(verifyError.message);
    else if (data.user?.email) {
      const { error: familyError } = await supabase.rpc('ensure_my_family');
      if (familyError) setError(familyError.message);
      else setSessionEmail(data.user.email);
    }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else { setSessionEmail(null); setStage('email'); setCode(''); }
  }

  if (!isSupabaseConfigured || !supabase) return <App />;
  if (busy && !sessionEmail) return <main style={page}><section style={panel}>Loading your account…</section></main>;
  if (sessionEmail) return <><div style={accountBar}><span>Parent account: {sessionEmail} · Learning data is currently saved on this device.</span><button onClick={() => void signOut()} style={linkButton}>Sign out</button></div><App /></>;

  return <main style={page}>
    <section style={panel}>
      <div style={brand}>traecket</div>
      <p style={eyebrow}>GCSE REVISION TRACKER</p>
      <h1 style={heading}>{stage === 'email' ? 'Create your parent account' : 'Verify your email'}</h1>
      <p style={intro}>{stage === 'email'
        ? 'Enter your email address. We’ll send you a one-time verification code. No password is needed for the parent account.'
        : `Enter the six-digit code sent to ${email.trim()}.`}</p>
      {stage === 'email' ? <form onSubmit={sendCode}>
        <label style={label} htmlFor="parent-email">Parent email address</label>
        <input id="parent-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={field}/>
        <button type="submit" disabled={busy} style={primary}>{busy ? 'Sending…' : 'Send verification code'}</button>
      </form> : <form onSubmit={verifyCode}>
        <label style={label} htmlFor="parent-code">Verification code</label>
        <input id="parent-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={e => setCode(e.target.value)} placeholder="6-digit code" style={field}/>
        <button type="submit" disabled={busy} style={primary}>{busy ? 'Verifying…' : 'Verify and continue'}</button>
        <button type="button" onClick={() => { setStage('email'); setCode(''); setError(''); }} style={secondary}>Use a different email</button>
      </form>}
      {message && <p role="status" style={success}>{message}</p>}
      {error && <p role="alert" style={failure}>{error}</p>}
      <p style={footnote}>Your child accounts will be added after your parent email is verified. You can add up to two children.</p>
    </section>
  </main>;
}

const page: React.CSSProperties = { minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f6fb', fontFamily: 'Inter, system-ui, sans-serif', color: '#172554' };
const panel: React.CSSProperties = { width: '100%', maxWidth: 440, boxSizing: 'border-box', background: '#fff', padding: 36, borderRadius: 20, boxShadow: '0 16px 50px rgba(23,37,84,.08)' };
const brand: React.CSSProperties = { fontSize: 28, fontWeight: 800, letterSpacing: '-1.5px' };
const eyebrow: React.CSSProperties = { color: '#64748b', fontSize: 11, fontWeight: 700, letterSpacing: 1.4, marginTop: 8 };
const heading: React.CSSProperties = { fontSize: 27, lineHeight: 1.2, margin: '24px 0 10px' };
const intro: React.CSSProperties = { color: '#64748b', lineHeight: 1.6, fontSize: 14, marginBottom: 24 };
const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 650, marginBottom: 8 };
const field: React.CSSProperties = { boxSizing: 'border-box', width: '100%', padding: '13px 14px', border: '1px solid #cbd5e1', borderRadius: 10, fontSize: 15, marginBottom: 16 };
const primary: React.CSSProperties = { width: '100%', padding: 14, border: 0, borderRadius: 10, background: '#2448a5', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' };
const secondary: React.CSSProperties = { width: '100%', padding: 12, border: 0, background: 'transparent', color: '#3155a4', fontWeight: 650, cursor: 'pointer', marginTop: 8 };
const success: React.CSSProperties = { color: '#166534', fontSize: 13, marginTop: 16 };
const failure: React.CSSProperties = { color: '#b91c1c', fontSize: 13, marginTop: 16 };
const footnote: React.CSSProperties = { borderTop: '1px solid #e2e8f0', paddingTop: 18, marginTop: 24, color: '#64748b', fontSize: 12, lineHeight: 1.6 };
const accountBar: React.CSSProperties = { position: 'fixed', zIndex: 20, right: 16, top: 12, display: 'flex', gap: 12, alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 12px', fontSize: 11, color: '#475569', boxShadow: '0 4px 16px rgba(0,0,0,.06)' };
const linkButton: React.CSSProperties = { border: 0, background: 'transparent', color: '#3155a4', fontWeight: 700, cursor: 'pointer' };
