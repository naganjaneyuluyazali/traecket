import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

type Student = {
  id: string;
  student_user_id: string;
  display_name: string;
  school_year: string;
  created_at: string;
};

export default function ParentDashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadChildren() {
      if (!supabase) { setLoading(false); return; }
      const { data: family, error: familyError } = await supabase
        .from('families').select('id').maybeSingle();
      if (familyError) {
        if (active) { setError(familyError.message); setLoading(false); }
        return;
      }
      if (!family) {
        if (active) setLoading(false);
        return;
      }
      const { data, error: studentsError } = await supabase
        .from('students')
        .select('id, student_user_id, display_name, school_year, created_at')
        .eq('family_id', family.id)
        .order('created_at', { ascending: true });
      if (active) {
        if (studentsError) setError(studentsError.message);
        else setStudents(data ?? []);
        setLoading(false);
      }
    }
    void loadChildren();
    return () => { active = false; };
  }, []);

  return <main style={styles.page}>
    <header style={styles.header}>
      <div><div style={styles.logo}>traecket</div><div style={styles.kicker}>GCSE REVISION TRACKER</div></div>
      <div style={styles.account}><span>{email}</span><button onClick={onSignOut} style={styles.signOut}>Sign out</button></div>
    </header>
    <section style={styles.welcome}>
      <div><div style={styles.kickerLight}>PARENT SPACE</div><h1>Parent Dashboard</h1><p>Manage your children’s learning accounts from one place.</p></div>
      <div style={styles.avatar}>家</div>
    </section>
    <section style={styles.sectionHead}>
      <div><h2>Your children</h2><p>You can add up to two child accounts.</p></div>
      <span style={styles.counter}>{students.length} / 2 accounts</span>
    </section>
    {error && <div role="alert" style={styles.error}>We couldn’t load your family details: {error}</div>}
    {loading ? <div style={styles.empty}>Loading your family…</div> : <div style={styles.cards}>
      {[0, 1].map(index => {
        const child = students[index];
        return <article key={index} style={styles.childCard}>
          <div style={styles.childTop}><div style={styles.childIcon}>{child ? child.display_name.slice(0, 1).toUpperCase() : '+'}</div><span style={styles.slot}>CHILD {index + 1}</span></div>
          {child ? <>
            <h3>{child.display_name}</h3><p style={styles.year}>{child.school_year}</p>
            <div style={styles.idBlock}><span>STUDENT ID</span><strong>{child.student_user_id}</strong></div>
            <p style={styles.smallNote}>Student account created. Passwords are not displayed here.</p>
          </> : <>
            <h3>Child account slot</h3><p style={styles.year}>Available</p>
            <p style={styles.placeholder}>Add a child to give them their own GCSE revision space and sign-in details.</p>
            <button disabled style={styles.disabledButton}>Add child — setup in progress</button>
          </>}
        </article>;
      })}
    </div>}
    <section style={styles.info}>
      <div style={styles.infoIcon}>i</div><div><strong>Account setup</strong><p>Child account creation and student sign-in are being connected securely. The Add Child action is temporarily unavailable; we won’t show a button that appears to create an account when it cannot yet do so.</p></div>
    </section>
    <footer style={styles.footer}>Your parent account is separate from each child’s revision account.</footer>
  </main>;
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', padding: '30px clamp(18px, 5vw, 72px)', background: '#f4f7f8', color: '#20343a', fontFamily: "'DM Sans', Inter, system-ui, sans-serif" },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, margin: '0 auto 32px', maxWidth: 1100 },
  logo: { fontSize: 27, fontWeight: 800, letterSpacing: '-1.5px', color: '#204f4d' },
  kicker: { fontSize: 9, letterSpacing: 1.8, fontWeight: 800, color: '#87999b', marginTop: 3 },
  account: { display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: '#65787a' },
  signOut: { border: '1px solid #d9e3e3', borderRadius: 8, background: '#fff', padding: '9px 13px', color: '#315f5b', fontWeight: 700 },
  welcome: { maxWidth: 1100, margin: '0 auto 34px', padding: '30px 34px', borderRadius: 17, background: 'linear-gradient(110deg,#1b4548,#2e716b)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  kickerLight: { fontSize: 10, letterSpacing: 1.8, fontWeight: 800, color: '#b8d8d2' },
  avatar: { width: 70, height: 70, borderRadius: 20, display: 'grid', placeItems: 'center', background: '#ffffff20', fontSize: 28 },
  sectionHead: { maxWidth: 1100, margin: '0 auto 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 12 },
  counter: { background: '#e7f0ef', color: '#31635e', borderRadius: 20, padding: '7px 12px', fontSize: 11, fontWeight: 700 },
  cards: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: 16 },
  childCard: { background: '#fff', border: '1px solid #e2eaea', borderRadius: 14, padding: 22, minHeight: 250, boxShadow: '0 5px 20px #183f4508' },
  childTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  childIcon: { width: 42, height: 42, borderRadius: 13, display: 'grid', placeItems: 'center', background: '#eaf2f1', color: '#28645e', fontSize: 19, fontWeight: 800 },
  slot: { fontSize: 9, letterSpacing: 1.2, color: '#98a7a8', fontWeight: 800 },
  year: { fontSize: 12, color: '#6e8584', marginTop: 5 },
  idBlock: { marginTop: 18, padding: 12, borderRadius: 9, background: '#f4f7f7' },
  smallNote: { fontSize: 11, color: '#7e8d8d', lineHeight: 1.5 },
  placeholder: { color: '#829291', fontSize: 12, lineHeight: 1.6, minHeight: 39 },
  disabledButton: { width: '100%', border: 0, borderRadius: 8, padding: 12, background: '#edf1f1', color: '#899696', fontWeight: 700, fontSize: 12, cursor: 'not-allowed' },
  info: { maxWidth: 1100, margin: '22px auto 0', padding: 17, border: '1px solid #dce9e6', background: '#edf5f2', borderRadius: 11, display: 'flex', gap: 12, color: '#426b63' },
  infoIcon: { width: 23, height: 23, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#dcece6', fontWeight: 800, flexShrink: 0 },
  footer: { maxWidth: 1100, margin: '34px auto 0', textAlign: 'center', fontSize: 11, color: '#9aa8a8' },
  empty: { maxWidth: 1100, margin: '0 auto', padding: 30, textAlign: 'center', color: '#7d8c8d' },
  error: { maxWidth: 1100, margin: '0 auto 15px', padding: 12, background: '#fff1f0', color: '#a33d36', borderRadius: 8, fontSize: 12 },
};
