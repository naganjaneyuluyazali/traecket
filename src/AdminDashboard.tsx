import { useEffect, useMemo, useState } from 'react';
import { Activity, BookOpen, GraduationCap, LayoutDashboard, LogOut, RefreshCw, Search, ShieldCheck, Users } from 'lucide-react';
import { supabase } from './lib/supabase';

type AdminStudent = { id: string; display_name: string; school_year: string; student_user_id: string; created_at: string; parent_email: string | null };
type Summary = { parent_accounts: number; student_accounts: number; students_with_progress: number; recent_students: AdminStudent[] };

export default function AdminDashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<'overview' | 'students'>('overview');

  async function load() {
    if (!supabase) return;
    setLoading(true); setError('');
    const { data, error: rpcError } = await supabase.rpc('admin_dashboard_summary');
    if (rpcError) setError(rpcError.message);
    else setSummary(data as Summary);
    setLoading(false);
  }
  useEffect(() => { void load(); }, []);

  const students = useMemo(() => (summary?.recent_students ?? []).filter(student =>
    [student.display_name, student.school_year, student.student_user_id, student.parent_email ?? '']
      .some(value => value.toLowerCase().includes(query.toLowerCase()))
  ), [summary, query]);

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-brand">traecket <span>ADMIN</span></div>
      <div className="admin-nav-label">WORKSPACE</div>
      <button className={section === 'overview' ? 'admin-nav active' : 'admin-nav'} onClick={() => setSection('overview')}><LayoutDashboard size={17}/> Overview</button>
      <button className={section === 'students' ? 'admin-nav active' : 'admin-nav'} onClick={() => setSection('students')}><GraduationCap size={17}/> Students</button>
      <div className="admin-sidebar-foot"><ShieldCheck size={17}/><span>Restricted administrator access</span></div>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><span className="admin-eyebrow">TRAECKET CONTROL CENTRE</span><h1>{section === 'overview' ? 'Admin dashboard' : 'Student accounts'}</h1></div><div className="admin-account"><span>{email}</span><button onClick={onSignOut}><LogOut size={15}/> Sign out</button></div></header>
      {error && <div className="admin-error" role="alert">{error}<p>Check that the Admin access SQL migration has been run in Supabase.</p></div>}
      {loading ? <div className="admin-loading">Loading secure account summary…</div> : <>
        {section === 'overview' && <>
          <div className="admin-welcome"><div><span>WELCOME BACK</span><h2>Traecket at a glance</h2><p>Monitor parent accounts, student registrations and learning activity.</p></div><div className="admin-shield"><ShieldCheck size={34}/></div></div>
          <div className="admin-stat-grid">
            <article className="admin-stat"><span><Users size={17}/> Parent accounts</span><strong>{summary?.parent_accounts ?? 0}</strong><small>Registered parent accounts</small></article>
            <article className="admin-stat"><span><GraduationCap size={17}/> Student accounts</span><strong>{summary?.student_accounts ?? 0}</strong><small>Child learning accounts</small></article>
            <article className="admin-stat"><span><Activity size={17}/> Active learners</span><strong>{summary?.students_with_progress ?? 0}</strong><small>Students with saved progress</small></article>
          </div>
          <section className="admin-panel"><div className="admin-panel-head"><div><h2>Recently added students</h2><p>Latest student accounts registered on Traecket.</p></div><button onClick={() => setSection('students')}>View students</button></div><StudentTable students={students.slice(0, 6)}/></section>
          <section className="admin-info"><BookOpen size={19}/><div><strong>More admin tools can be added here</strong><p>This first release provides a secure overview and student account directory. Account editing, curriculum controls and challenge publishing can be added as separate admin modules.</p></div></section>
        </>}
        {section === 'students' && <section className="admin-panel admin-directory"><div className="admin-panel-head"><div><h2>Student directory</h2><p>Showing the latest student accounts available to the administrator.</p></div><button className="admin-refresh" onClick={() => void load()}><RefreshCw size={14}/> Refresh</button></div><label className="admin-search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, student ID, year or parent email"/></label><StudentTable students={students}/></section>}
      </>}
      <footer className="admin-footer">Traecket Admin · Access restricted to the authorised administrator</footer>
    </section>
  </main>;
}

function StudentTable({ students }: { students: AdminStudent[] }) {
  if (!students.length) return <div className="admin-empty">No student accounts found.</div>;
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>STUDENT</th><th>YEAR</th><th>STUDENT ID</th><th>PARENT EMAIL</th><th>CREATED</th></tr></thead><tbody>{students.map(student => <tr key={student.id}><td><strong>{student.display_name}</strong></td><td>{student.school_year}</td><td><code>{student.student_user_id}</code></td><td>{student.parent_email || '—'}</td><td>{new Date(student.created_at).toLocaleDateString('en-GB')}</td></tr>)}</tbody></table></div>;
}
