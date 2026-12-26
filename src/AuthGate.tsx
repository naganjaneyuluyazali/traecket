import { useEffect, useState } from 'react';
import App from './App';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Props = { children?: never };

export default function AuthGate(_props: Props) {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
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

  async function sendConfirmation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setMessage('');
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`;
    const { error: signUpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: redirectTo },
    });
    if (signUpError) {
      const message = signUpError.message.toLowerCase();
      setError(message.includes('rate limit')
        ? 'Supabase has temporarily limited email sending. Please wait before trying again. For public use, Traecket will need a custom SMTP email provider.'
        : signUpError.message);
    }
    else setMessage('Please check your inbox and open the sign-in link to activate your parent account. You can return to Traecket after opening the link.');
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else setSessionEmail(null);
  }

  if (!isSupabaseConfigured || !supabase) return <App />;
  if (busy && !sessionEmail) return <main style={page}><section style={panel}>Loading your account…</section></main>;
  if (sessionEmail) return <><div style={accountBar}><span>Parent account: {sessionEmail} · Learning data is currently saved on this device.</span><button onClick={() => void signOut()} style={linkButton}>Sign out</button></div><App /></>;

  return <main style={page}>
    <section style={panel}>
      <div style={brand}>traecket</div>
      <p style={eyebrow}>GCSE REVISION TRACKER</p>
      <h1 style={heading}>Create your parent account</h1>
      <p style={intro}>Enter your email address. We’ll send you a one-time sign-in link. Open it from your inbox to activate your parent account. No password is needed.</p>
      <form onSubmit={sendConfirmation}>
        <label style={label} htmlFor="parent-email">Parent email address</label>
        <input id="parent-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={field}/>
        <button type="submit" disabled={busy} style={primary}>{busy ? 'Sending…' : 'Send sign-in link'}</button>
      </form>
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
const success: React.CSSProperties = { color: '#166534', fontSize: 13, marginTop: 16 };
const failure: React.CSSProperties = { color: '#b91c1c', fontSize: 13, marginTop: 16 };
const footnote: React.CSSProperties = { borderTop: '1px solid #e2e8f0', paddingTop: 18, marginTop: 24, color: '#64748b', fontSize: 12, lineHeight: 1.6 };
const accountBar: React.CSSProperties = { position: 'fixed', zIndex: 20, right: 16, top: 12, display: 'flex', gap: 12, alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 12px', fontSize: 11, color: '#475569', boxShadow: '0 4px 16px rgba(0,0,0,.06)' };
const linkButton: React.CSSProperties = { border: 0, background: 'transparent', color: '#3155a4', fontWeight: 700, cursor: 'pointer' };
