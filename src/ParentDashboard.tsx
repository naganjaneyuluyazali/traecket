import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Category1QuestionBank from './Category1QuestionBank';

type Student = {
  id: string;
  student_user_id: string;
  display_name: string;
  school_year: string;
  created_at: string;
  auth_user_id: string | null;
};

type Progress = { subjects: { id: string }[]; topics: { status: string }[]; challengeAttempts: { score: number; answered: number; completed: boolean }[] };
type CreatedCredentials = { studentUserId: string; temporaryPassword: string; displayName: string };

export default function ParentDashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [progressByStudent, setProgressByStudent] = useState<Record<string, Progress>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [childName, setChildName] = useState('');
  const [schoolYear, setSchoolYear] = useState('Year 7');
  const [saving, setSaving] = useState(false);
  const [credentials, setCredentials] = useState<CreatedCredentials | null>(null);

  async function loadChildren() {
    if (!supabase) { setLoading(false); return; }
    const { data: family, error: familyError } = await supabase.from('families').select('id').maybeSingle();
    if (familyError) { setError(familyError.message); setLoading(false); return; }
    if (!family) { setStudents([]); setLoading(false); return; }
    const { data, error: studentsError } = await supabase
      .from('students')
      .select('id, student_user_id, display_name, school_year, created_at, auth_user_id')
      .eq('family_id', family.id)
      .order('created_at', { ascending: true });
    if (studentsError) setError(studentsError.message);
    else {
      const childRows = data ?? [];
      setStudents(childRows);
      const authIds = childRows.map((child: Student) => child.auth_user_id).filter((id): id is string => Boolean(id));
      if (authIds.length) {
        const { data: progressRows, error: progressError } = await supabase
          .from('student_progress')
          .select('student_auth_user_id, payload')
          .in('student_auth_user_id', authIds);
        if (progressError) setError('Children loaded, but progress could not be retrieved: ' + progressError.message);
        else {
          const mapped: Record<string, Progress> = {};
          for (const row of progressRows ?? []) mapped[row.student_auth_user_id] = row.payload as Progress;
          setProgressByStudent(mapped);
        }
      } else setProgressByStudent({});
    }
    setLoading(false);
  }

  useEffect(() => { void loadChildren(); }, []);

  async function addChild(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || students.length >= 2) return;
    setSaving(true); setError(''); setCredentials(null);
    const { data, error: functionError } = await supabase.functions.invoke('create-student', {
      body: { displayName: childName.trim(), schoolYear },
    });
    if (functionError) {
      let detail = functionError.message;
      try {
        const response = functionError.context as Response | undefined;
        if (response) {
          const payload = await response.clone().json();
          if (payload?.error) detail = payload.error;
        }
      } catch { /* retain the SDK error */ }
      setError(detail + ' If this is a deployment issue, the create-student Edge Function may not be deployed yet.');
    } else if (data?.error) {
      setError(data.error);
    } else if (data?.studentUserId && data?.temporaryPassword) {
      setCredentials({ studentUserId: data.studentUserId, temporaryPassword: data.temporaryPassword, displayName: childName.trim() });
      setChildName(''); setSchoolYear('Year 7'); setShowForm(false);
      await loadChildren();
    } else {
      setError('The server response was incomplete. Please refresh and check the child list before trying again.');
    }
    setSaving(false);
  }

  return <main style={styles.page}>
    <header style={styles.header}>
      <div><div style={styles.logo}>traecket</div><div style={styles.kicker}>GCSE REVISION TRACKER</div></div>
      <div style={styles.account}><span>{email}</span><button onClick={onSignOut} style={styles.signOut}>Sign out</button></div>
    </header>
    <section style={styles.welcome}>
      <div><div style={styles.kickerLight}>PARENT SPACE</div><h1>Parent Dashboard</h1><p>Manage your children’s learning accounts from one place.</p></div>
      <div style={styles.avatar}>家</div>
    </section>
    <section style={{maxWidth:1100,margin:'0 auto 26px',background:'#fff',border:'1px solid #e2eaea',borderRadius:14,padding:'20px 22px'}}><h2 style={{margin:'0 0 8px',fontSize:18}}>Category 1 past-paper library</h2><p style={{margin:'0 0 14px',fontSize:13,color:'#6e8584'}}>Browse verified GCSE exam-paper references and official mark schemes.</p><Category1QuestionBank/></section>
    <section style={styles.sectionHead}>
      <div><h2>Your children</h2><p>You can add up to two child accounts.</p></div>
      <span style={styles.counter}>{students.length} / 2 accounts</span>
    </section>
    {error && <div role="alert" style={styles.error}>{error}</div>}
    {credentials && <section role="status" style={styles.credentials}>
      <div style={styles.credentialsTitle}>Child account created — save these sign-in details</div>
      <p>Give these details to {credentials.displayName}. The temporary password is shown only once.</p>
      <div style={styles.credentialRow}><span>STUDENT ID</span><strong>{credentials.studentUserId}</strong><button type="button" onClick={() => void navigator.clipboard?.writeText(credentials.studentUserId)}>Copy</button></div>
      <div style={styles.credentialRow}><span>TEMPORARY PASSWORD</span><strong>{credentials.temporaryPassword}</strong><button type="button" onClick={() => void navigator.clipboard?.writeText(credentials.temporaryPassword)}>Copy</button></div>
      <p style={styles.smallNote}>Keep these details private. The child must create a new password the first time they sign in.</p>
      <button type="button" onClick={() => setCredentials(null)} style={styles.dismiss}>I’ve saved these details</button>
    </section>}
    {loading ? <div style={styles.empty}>Loading your family…</div> : <div style={styles.cards}>
      {[0, 1].map(index => {
        const child = students[index];
        return <article key={index} style={styles.childCard}>
          <div style={styles.childTop}><div style={styles.childIcon}>{child ? child.display_name.slice(0, 1).toUpperCase() : '+'}</div><span style={styles.slot}>CHILD {index + 1}</span></div>
          {child ? <>
            <h3>{child.display_name}</h3><p style={styles.year}>{child.school_year}</p>
            <div style={styles.idBlock}><span>STUDENT ID</span><strong>{child.student_user_id}</strong></div>
            {(() => {
              const progress = child.auth_user_id ? progressByStudent[child.auth_user_id] : undefined;
              const topics = progress?.topics ?? [];
              const confident = topics.filter(topic => topic.status === 'confident').length;
              const attempts = (progress?.challengeAttempts ?? []).filter(attempt => attempt.completed);
              const average = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + (attempt.answered ? attempt.score / attempt.answered : 0), 0) / attempts.length * 100) : 0;
              return <div style={styles.progressPanel}>
                <strong>Learning progress</strong>
                <div style={styles.progressGrid}>
                  <span><b>{topics.length}</b><small>Topics</small></span>
                  <span><b>{confident}</b><small>Confident</small></span>
                  <span><b>{topics.length ? Math.round(confident / topics.length * 100) : 0}%</b><small>Topic progress</small></span>
                  <span><b>{attempts.length}</b><small>Challenges</small></span>
                  <span><b>{attempts.length ? average + '%' : '—'}</b><small>Avg. challenge score</small></span>
                </div>
                {!progress && <p style={styles.smallNote}>Progress will appear after the student signs in and starts revising.</p>}
              </div>;
            })()}
            <p style={styles.smallNote}>Student account created. Passwords are not stored or displayed again.</p>
          </> : <>
            <h3>Child account slot</h3><p style={styles.year}>Available</p>
            <p style={styles.placeholder}>Create a separate revision account and student sign-in ID.</p>
            {index === students.length && students.length < 2 && <button type="button" onClick={() => { setShowForm(true); setCredentials(null); }} style={styles.addButton}>+ Add child</button>}
          </>}
        </article>;
      })}
    </div>}
    {showForm && <section style={styles.formCard}>
      <div style={styles.formHeading}><div><h2>Add a child</h2><p>Enter the child's name and current school year.</p></div><button type="button" onClick={() => setShowForm(false)} style={styles.dismiss}>Cancel</button></div>
      <form onSubmit={addChild}>
        <label style={styles.formLabel} htmlFor="child-name">Child’s name</label>
        <input id="child-name" required maxLength={80} value={childName} onChange={e => setChildName(e.target.value)} placeholder="Enter child's name" style={styles.formField}/>
        <label style={styles.formLabel} htmlFor="school-year">School year</label>
        <select id="school-year" value={schoolYear} onChange={e => setSchoolYear(e.target.value)} style={styles.formField}>
          {['Year 7','Year 8','Year 9','Year 10','Year 11'].map(year => <option key={year} value={year}>{year}</option>)}
        </select>
        <button type="submit" disabled={saving || !childName.trim()} style={styles.addButton}>{saving ? 'Creating account…' : 'Create child account'}</button>
      </form>
    </section>}
    <section style={styles.info}>
      <div style={styles.infoIcon}>i</div><div><strong>Child account security</strong><p>Each child receives a unique student ID and a temporary password. The password is shown once and is not saved in the database. Student sign-in is available. Children must change their temporary password on first sign-in.</p></div>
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
  progressPanel: { marginTop: 14, padding: 13, border: '1px solid #e2ecea', borderRadius: 10, background: '#fbfdfc', fontSize: 12, color: '#315f5b' },
  progressGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12, marginTop: 12 },
  smallNote: { fontSize: 11, color: '#7e8d8d', lineHeight: 1.5 },
  placeholder: { color: '#829291', fontSize: 12, lineHeight: 1.6, minHeight: 39 },
  addButton: { width: '100%', border: 0, borderRadius: 8, padding: 12, background: '#28645e', color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer', marginTop: 8 },
  info: { maxWidth: 1100, margin: '22px auto 0', padding: 17, border: '1px solid #dce9e6', background: '#edf5f2', borderRadius: 11, display: 'flex', gap: 12, color: '#426b63' },
  infoIcon: { width: 23, height: 23, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#dcece6', fontWeight: 800, flexShrink: 0 },
  footer: { maxWidth: 1100, margin: '34px auto 0', textAlign: 'center', fontSize: 11, color: '#9aa8a8' },
  empty: { maxWidth: 1100, margin: '0 auto', padding: 30, textAlign: 'center', color: '#7d8c8d' },
  error: { maxWidth: 1100, margin: '0 auto 15px', padding: 12, background: '#fff1f0', color: '#a33d36', borderRadius: 8, fontSize: 12 },
  credentials: { maxWidth: 1100, margin: '0 auto 18px', padding: 20, border: '1px solid #b8d8c8', background: '#f0f8f3', borderRadius: 12, color: '#285a48' },
  credentialsTitle: { fontWeight: 800, fontSize: 16 },
  credentialRow: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 12, marginTop: 10, background: '#fff', borderRadius: 8 },
  dismiss: { border: '1px solid #d9e3e3', borderRadius: 8, background: '#fff', padding: '9px 13px', color: '#315f5b', fontWeight: 700, cursor: 'pointer' },
  formCard: { maxWidth: 1100, margin: '20px auto 0', padding: 24, background: '#fff', border: '1px solid #e2eaea', borderRadius: 14 },
  formHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 },
  formLabel: { display: 'block', fontSize: 13, fontWeight: 700, margin: '14px 0 7px' },
  formField: { boxSizing: 'border-box', width: '100%', maxWidth: 520, display: 'block', padding: 12, border: '1px solid #cbd8d8', borderRadius: 8, fontSize: 14 },
};
