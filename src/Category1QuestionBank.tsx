import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { supabase } from './lib/supabase';

type Source = {
  id: string;
  subject_id: string;
  subject_name: string;
  exam_board: string;
  qualification: string;
  specification_code: string;
  exam_series: string;
  exam_year: number;
  paper_reference: string;
  question_reference: string;
  topic: string;
  marks: number | null;
  tier: string | null;
  official_paper_url: string;
  official_mark_scheme_url: string | null;
  source_status: string;
};

export default function Category1QuestionBank() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('all');

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!supabase) {
        if (active) { setError('Sign in with a registered student or parent account to access this library.'); setLoading(false); }
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        if (active) { setError('Sign in with a registered student or parent account to access this library.'); setLoading(false); }
        return;
      }
      const { data, error: readError } = await supabase
        .from('category1_question_sources')
        .select('*')
        .order('exam_year', { ascending: false })
        .order('subject_name');
      if (!active) return;
      if (readError) setError('The secure past-paper library is not available yet. Please ask an administrator to apply the past-paper source database migration.');
      else setSources((data ?? []) as Source[]);
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const subjects = useMemo(() => [...new Set(sources.map(item => item.subject_name))].sort(), [sources]);
  const filtered = useMemo(() => sources.filter(item =>
    (subject === 'all' || item.subject_name === subject) &&
    [item.subject_name, item.exam_board, item.specification_code, item.exam_series, item.exam_year, item.paper_reference, item.question_reference, item.topic]
      .join(' ').toLowerCase().includes(query.toLowerCase())
  ), [sources, subject, query]);

  return <section className="past-papers-page">
    <div className="past-papers-intro"><span className="eyebrow">AUTHENTIC GCSE EXAM SOURCES</span><h2>Past-paper question sources</h2><p>Verified references to questions from previously published GCSE examination papers. Each entry records its exam board, specification, series, paper and question number, with links to the official paper and mark scheme.</p></div>
    <div className="past-papers-search"><Search size={16}/><input aria-label="Search past-paper sources" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search subject, topic, exam year or question…"/></div>
    <label className="category1-filter">Subject <select value={subject} onChange={event => setSubject(event.target.value)}><option value="all">All subjects</option>{subjects.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
    {loading ? <div className="past-no-results">Loading verified exam sources…</div> : error ? <div className="past-papers-help" role="alert">{error}</div> : filtered.length ? <div className="category1-list">{filtered.map(item => <article className="past-board-card" key={item.id}>
      <div className="category1-meta">{item.exam_board} · {item.qualification} · {item.exam_year} {item.exam_series}</div>
      <h3>{item.subject_name}: {item.topic}</h3>
      <p><b>Specification:</b> {item.specification_code} · <b>Paper:</b> {item.paper_reference} · <b>Question:</b> {item.question_reference}{item.marks ? ` · ${item.marks} marks` : ''}{item.tier ? ` · ${item.tier}` : ''}</p>
      <div className="category1-links"><a href={item.official_paper_url} target="_blank" rel="noreferrer">Official question paper <ExternalLink size={14}/></a>{item.official_mark_scheme_url && <a href={item.official_mark_scheme_url} target="_blank" rel="noreferrer">Mark scheme <ExternalLink size={14}/></a>}</div>
    </article>)}</div> : <div className="past-no-results">{sources.length ? 'No matching past-paper sources. Try another search.' : 'The secure past-paper source library is ready, but no verified question references have been published yet. Existing Daily Challenge questions have not been changed.'}</div>}
  </section>;
}
