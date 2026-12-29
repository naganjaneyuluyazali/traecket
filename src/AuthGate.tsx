import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import App from './App';
import { Settings } from 'lucide-react';
import ParentDashboard from './ParentDashboard';
import AdminDashboard from './AdminDashboard';
import { createStudentDb } from './studentDb';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Mode = 'parent-signup' | 'parent-login' | 'student-login';

export default function AuthGate() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<Mode>('parent-signup');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) { setBusy(false); return; }
    let alive = true;
    const client = supabase;
    void (async () => {
      const { data, error: sessionError } = await client.auth.getSession();
      if (!alive) return;
      if (sessionError) setError(sessionError.message);
      const currentUser = data.session?.user ?? null;
      if (currentUser && currentUser.user_metadata?.account_type !== 'student') {
        const { data: adminAccess, error: adminError } = await client.rpc('is_traecket_admin');
        if (adminError) setError('Could not verify administrator access. Please apply the latest database migration.');
        else if (adminAccess === true) setUser(currentUser);
        else {
          const { error: familyError } = await client.rpc('ensure_my_family');
          if (familyError) setError(familyError.message);
          else setUser(currentUser);
        }
      } else {
        setUser(currentUser);
      }
      setBusy(false);
    })();
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      if (event === 'SIGNED_OUT' || !session) setUser(null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    if (mode === 'student-login') {
      const cleanId = studentId.trim().toUpperCase();
      if (!/^TRK-[A-HJ-NP-Z2-9]{6}$/.test(cleanId)) {
        setError('Enter the student ID exactly as shown by your parent.');
        setBusy(false);
        return;
      }
      const syntheticEmail = cleanId.toLowerCase() + '@students.traecket.invalid';
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: syntheticEmail, password });
      if (signInError) setError('Student ID or password is incorrect. Please try again.');
      else if (data.user?.user_metadata?.account_type !== 'student') {
        await supabase.auth.signOut();
        setError('This account is not a student account.');
      } else setUser(data.user);
    } else if (mode === 'parent-signup') {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error: authError } = await supabase.auth.signUp({ email: cleanEmail, password });
      if (authError) setError(authError.message);
      else if (!data.session || !data.user) setError('Email confirmation must be disabled in Supabase for this version.');
      else {
        const { data: adminAccess, error: adminError } = await supabase.rpc('is_traecket_admin');
        if (adminError) setError('Could not verify administrator access. Please apply the latest database migration.');
        else if (adminAccess === true) setUser(data.user);
        else {
          const { error: familyError } = await supabase.rpc('ensure_my_family');
          if (familyError) setError(familyError.message);
          else setUser(data.user);
        }
      }
    } else {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (authError) setError(authError.message);
      else if (data.user?.user_metadata?.account_type === 'student') {
        await supabase.auth.signOut();
        setError('Please use the student sign-in option for child accounts.');
      } else if (data.user) {
        const { data: adminAccess, error: adminError } = await supabase.rpc('is_traecket_admin');
        if (adminError) setError('Could not verify administrator access. Please apply the latest database migration.');
        else if (adminAccess === true) setUser(data.user);
        else {
          const { error: familyError } = await supabase.rpc('ensure_my_family');
          if (familyError) setError(familyError.message);
          else setUser(data.user);
        }
      }
    }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else setUser(null);
  }

  if (!isSupabaseConfigured || !supabase) return <App />;
  if (busy && !user) return <main style={page}><section style={panel}>Loading your account…</section></main>;
  if (user) {
    if (user.user_metadata?.account_type === 'student') return <StudentPortal user={user} onSignOut={() => void signOut()} />;
    if (user.email?.toLowerCase() === 'naganjaneyulu.yazali@gmail.com') return <AdminDashboard email={user.email} onSignOut={() => void signOut()} />;
    return <ParentDashboard email={user.email ?? ''} onSignOut={() => void signOut()} />;
  }

  const studentMode = mode === 'student-login';
  const parentSignup = mode === 'parent-signup';
  return <main style={page}>
    <section style={panel}>
      <div style={brand}>traecket</div>
      <p style={eyebrow}>GCSE REVISION TRACKER</p>
      <h1 style={heading}>{studentMode ? 'Student sign in' : parentSignup ? 'Create your parent account' : 'Parent sign in'}</h1>
      <p style={intro}>{studentMode
        ? 'Sign in with the student ID and temporary password your parent gave you.'
        : parentSignup
          ? 'Create your account with your email address and a password. No verification email is sent.'
          : 'Enter the email address and password for your parent account.'}</p>
      <form onSubmit={submit}>
        {studentMode ? <>
          <label style={label} htmlFor="student-id">Student ID</label>
          <input id="student-id" autoComplete="username" required value={studentId} onChange={e => setStudentId(e.target.value.toUpperCase())} placeholder="TRK-ABC234" style={field}/>
        </> : <>
          <label style={label} htmlFor="parent-email">Parent email address</label>
          <input id="parent-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={field}/>
        </>}
        <label style={label} htmlFor="account-password">{studentMode ? 'Password' : 'Password'}</label>
        <input id="account-password" type="password" autoComplete={parentSignup ? 'new-password' : 'current-password'} minLength={parentSignup ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)} placeholder={parentSignup ? 'At least 8 characters' : 'Enter your password'} style={field}/>
        <button type="submit" disabled={busy} style={primary}>{busy ? 'Please wait…' : studentMode ? 'Sign in as student' : parentSignup ? 'Create parent account' : 'Sign in'}</button>
      </form>
      <div style={modeLinks}>
        <button type="button" onClick={() => { setMode('student-login'); setPassword(''); setError(''); }} style={linkButton}>Student sign in</button>
        <button type="button" onClick={() => { setMode('parent-login'); setPassword(''); setError(''); }} style={linkButton}>Parent sign in</button>
        <button type="button" onClick={() => { setMode('parent-signup'); setPassword(''); setError(''); }} style={linkButton}>Parent registration</button>
      </div>
      {error && <p role="alert" style={failure}>{error}</p>}
      <p style={footnote}>Parents manage up to two child accounts. Children use their own student ID and password.</p>
    </section>
  </main>;
}

function StudentPortal({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [profile, setProfile] = useState<{ display_name: string; school_year: string; must_change_password: boolean } | null>(null);
  const [studentDb] = useState(() => createStudentDb(user.id));
  const [loading, setLoading] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void (async () => {
      const { data, error: profileError } = await supabase.from('students')
        .select('display_name, school_year, must_change_password')
        .eq('auth_user_id', user.id).maybeSingle();
      if (profileError) setError(profileError.message);
      else if (!data) setError('We could not find your student profile. Please ask your parent to contact support.');
      else { setProfile(data); setReady(!data.must_change_password); }
      setLoading(false);
    })();
  }, [user.id]);

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !profile) return;
    setError('');
    if (newPassword.length < 8) { setError('Your new password must be at least 8 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('The passwords do not match.'); return; }
    setSaving(true);
    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
    if (passwordError) { setError(passwordError.message); setSaving(false); return; }
    const { error: flagError } = await supabase.rpc('complete_my_student_password_change');
    if (flagError) setError('Your password was changed, but we could not finish updating your student account. Please try again or ask your parent for help.');
    else { setProfile({ ...profile, must_change_password: false }); setReady(true); }
    setSaving(false);
  }

  if (loading) return <main style={page}><section style={panel}>Loading your student account…</section></main>;
  if (ready && profile) return <main className="student-portal"><header style={studentHeader}><strong style={brand}>traecket</strong><div style={studentActions}><div style={studentIdentity}><span style={studentLabel}>SIGNED IN AS</span><strong style={studentDisplayName}>{profile.display_name}</strong><span style={studentYear}>{profile.school_year}</span></div><button type="button" onClick={() => setSettingsOpen(open => !open)} aria-expanded={settingsOpen} style={settingsButton}><Settings size={15}/> Settings</button><button onClick={onSignOut} style={signOutButton}>Sign out</button></div></header>{settingsOpen && <section style={settingsPanel} aria-label="Student settings"><h2 style={settingsTitle}>Settings</h2></section>}<App key={user.id} storage={studentDb} /></main>;
  return <main style={page}><section style={panel}>
    <div style={brand}>traecket</div><p style={eyebrow}>STUDENT ACCOUNT</p>
    <h1 style={heading}>Welcome{profile ? ', ' + profile.display_name : ''}</h1>
    <p style={intro}>Before you start revising, create your own password. Your parent’s temporary password will stop working.</p>
    <form onSubmit={changePassword}>
      <label style={label} htmlFor="new-student-password">New password</label>
      <input id="new-student-password" type="password" minLength={8} required autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 8 characters" style={field}/>
      <label style={label} htmlFor="confirm-student-password">Confirm new password</label>
      <input id="confirm-student-password" type="password" minLength={8} required autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Enter it again" style={field}/>
      <button type="submit" disabled={saving} style={primary}>{saving ? 'Updating password…' : 'Save new password'}</button>
    </form>
    {error && <p role="alert" style={failure}>{error}</p>}
    <button type="button" onClick={onSignOut} style={linkButton}>Sign out</button>
  </section></main>;
}

const page: React.CSSProperties = { minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f6fb', fontFamily: 'Inter, system-ui, sans-serif', color: '#172554' };
const panel: React.CSSProperties = { width: '100%', maxWidth: 440, boxSizing: 'border-box', background: '#fff', padding: 36, borderRadius: 20, boxShadow: '0 16px 50px rgba(23,37,84,.08)' };
const brand: React.CSSProperties = { fontSize: 28, fontWeight: 800, letterSpacing: '-1.5px', color: '#204f4d' };
const eyebrow: React.CSSProperties = { color: '#64748b', fontSize: 11, fontWeight: 700, letterSpacing: 1.4, marginTop: 8 };
const heading: React.CSSProperties = { fontSize: 27, lineHeight: 1.2, margin: '24px 0 10px' };
const intro: React.CSSProperties = { color: '#64748b', lineHeight: 1.6, fontSize: 14, marginBottom: 24 };
const label: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 650, marginBottom: 8 };
const field: React.CSSProperties = { boxSizing: 'border-box', width: '100%', padding: '13px 14px', border: '1px solid #cbd5e1', borderRadius: 10, fontSize: 15, marginBottom: 16 };
const primary: React.CSSProperties = { width: '100%', padding: 14, border: 0, borderRadius: 10, background: '#2448a5', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' };
const failure: React.CSSProperties = { color: '#b91c1c', fontSize: 13, marginTop: 16 };
const footnote: React.CSSProperties = { borderTop: '1px solid #e2e8f0', paddingTop: 18, marginTop: 24, color: '#64748b', fontSize: 12, lineHeight: 1.6 };
const linkButton: React.CSSProperties = { border: 0, background: 'transparent', color: '#3155a4', fontWeight: 700, cursor: 'pointer', padding: '8px 4px' };
const modeLinks: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginTop: 14 };
const studentHeader: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '14px 28px', background: '#fff', borderBottom: '1px solid #e2e8f0', fontFamily: 'Inter, system-ui, sans-serif' };
const studentActions: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 18 };
const studentIdentity: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap', justifyContent: 'flex-end' };
const studentLabel: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: 1, color: '#94a3b8' };
const studentDisplayName: React.CSSProperties = { fontSize: 16, color: '#1e293b' };
const studentYear: React.CSSProperties = { fontSize: 13, color: '#315f5b', background: '#e8f3f1', borderRadius: 20, padding: '5px 9px', fontWeight: 700 };
const settingsButton: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 7, border: '1px solid #d9e3e3', borderRadius: 8, background: '#f8fbfb', padding: '10px 14px', color: '#315f5b', fontWeight: 700, fontSize: 14, cursor: 'pointer' };
const settingsPanel: React.CSSProperties = { minHeight: 220, margin: '20px 28px', padding: 22, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, boxShadow: '0 6px 20px rgba(23,37,84,.04)' };
const settingsTitle: React.CSSProperties = { margin: 0, fontSize: 18, color: '#1e293b' };
const signOutButton: React.CSSProperties = { border: '1px solid #d9e3e3', borderRadius: 8, background: '#fff', padding: '9px 13px', color: '#315f5b', fontWeight: 700, cursor: 'pointer' };
