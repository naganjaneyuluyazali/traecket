import type { Subject, Topic, Backup, ChallengeAttempt } from './types';
import { starterSubjects, starterTopics } from './catalogue';
import { supabase } from './lib/supabase';

type Snapshot = { subjects: Subject[]; topics: Topic[]; challengeAttempts: ChallengeAttempt[]; notes: string };

export function createStudentDb(studentAuthUserId: string) {
  if (!supabase) throw new Error('Supabase is not configured.');
  let snapshot: Snapshot | null = null;
  let loading: Promise<Snapshot> | null = null;
  let writes: Promise<void> = Promise.resolve();

  async function load(): Promise<Snapshot> {
    if (snapshot) return snapshot;
    if (!loading) loading = (async () => {
      const { data, error } = await supabase!.from('student_progress')
        .select('payload').eq('student_auth_user_id', studentAuthUserId).maybeSingle();
      if (error) throw error;
      const payload = data?.payload as Partial<Snapshot> | undefined;
      snapshot = {
        subjects: Array.isArray(payload?.subjects) ? payload!.subjects! : [],
        topics: Array.isArray(payload?.topics) ? payload!.topics! : [],
        challengeAttempts: Array.isArray(payload?.challengeAttempts) ? payload!.challengeAttempts! : [],
        notes: typeof payload?.notes === 'string' ? payload.notes : '',
      };
      return snapshot;
    })();
    try { return await loading; } finally { loading = null; }
  }

  async function commit(next: Snapshot): Promise<void> {
    const { error } = await supabase!.from('student_progress').upsert({
      student_auth_user_id: studentAuthUserId,
      payload: next,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'student_auth_user_id' });
    if (error) throw error;
    snapshot = next;
  }

  function mutate(change: (current: Snapshot) => Snapshot): Promise<void> {
    const operation = writes.then(async () => commit(change(await load())));
    writes = operation.catch(() => undefined);
    return operation;
  }

  return {
    subjects: async () => (await load()).subjects,
    topics: async () => (await load()).topics,
    notes: async () => (await load()).notes,
    saveNotes: (notes: string) => mutate(current => ({ ...current, notes })),
    saveSubject: (subject: Subject) => mutate(current => ({ ...current, subjects: [...current.subjects.filter(item => item.id !== subject.id), subject] })),
    saveTopic: (topic: Topic) => mutate(current => ({ ...current, topics: [...current.topics.filter(item => item.id !== topic.id), topic] })),
    deleteSubject: (id: string) => mutate(current => ({ ...current, subjects: current.subjects.filter(item => item.id !== id), topics: current.topics.filter(item => item.subjectId !== id) })),
    deleteTopic: (id: string) => mutate(current => ({ ...current, topics: current.topics.filter(item => item.id !== id) })),
    challengeAttempt: async (date: string) => (await load()).challengeAttempts.find(item => item.date === date),
    challengeAttempts: async () => (await load()).challengeAttempts,
    saveChallengeAttempt: (attempt: ChallengeAttempt) => mutate(current => ({ ...current, challengeAttempts: [...current.challengeAttempts.filter(item => item.date !== attempt.date), attempt] })),
    deleteChallengeAttempt: (date: string) => mutate(current => ({ ...current, challengeAttempts: current.challengeAttempts.filter(item => item.date !== date) })),
    seed: async () => {
      const current = await load();
      if (!current.subjects.length) {
        await mutate(state => ({ ...state, subjects: starterSubjects, topics: starterTopics }));
      }
    },
    export: async (): Promise<Backup> => {
      const current = await load();
      return { schemaVersion: 2, app: 'traecket-gcse-tracker', exportedAt: new Date().toISOString(), ...current };
    },
    import: async (backup: Backup) => mutate(() => ({
      subjects: backup.subjects,
      topics: backup.topics,
      challengeAttempts: backup.challengeAttempts ?? [],
      notes: backup.notes ?? '',
    })),
  };
}
