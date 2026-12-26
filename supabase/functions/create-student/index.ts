import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function randomString(length: number, alphabet: string) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => alphabet[byte % alphabet.length]).join('');
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Please sign in again.' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ error: 'The child-account service is not configured yet.' }, 500);
  }

  const token = authorization.slice('Bearer '.length);
  const authClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData.user || !userData.user.email) return json({ error: 'Your parent session is invalid. Please sign in again.' }, 401);

  let input: { displayName?: unknown; schoolYear?: unknown };
  try { input = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const displayName = typeof input.displayName === 'string' ? input.displayName.trim() : '';
  const schoolYear = input.schoolYear;
  const validYears = ['Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11'];
  if (displayName.length < 1 || displayName.length > 80 || !validYears.includes(String(schoolYear))) {
    return json({ error: 'Enter a child name and select a valid school year.' }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: family, error: familyError } = await admin
    .from('families').select('id').eq('parent_auth_user_id', userData.user.id).maybeSingle();
  if (familyError) {
    console.error('create-student family lookup failed:', familyError.code, familyError.message);
    return json({ error: 'The parent record lookup failed. Please check the create-student function logs in Supabase.' }, 500);
  }
  if (!family) {
    console.error('create-student: no family row matched the authenticated parent in the configured project.');
    return json({ error: 'No matching parent record was found in the project configured for this function.' }, 403);
  }

  const { count, error: countError } = await admin
    .from('students').select('id', { count: 'exact', head: true }).eq('family_id', family.id);
  if (countError) return json({ error: 'Could not check your child-account limit.' }, 500);
  if ((count ?? 0) >= 2) return json({ error: 'You can create a maximum of two child accounts.' }, 409);

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const passwordAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let studentUserId = '';
  let syntheticEmail = '';
  let createdUserId = '';
  let createdPassword = '';

  for (let attempt = 0; attempt < 5; attempt++) {
    studentUserId = 'TRK-' + randomString(6, alphabet);
    syntheticEmail = studentUserId.toLowerCase() + '@students.traecket.invalid';
    createdPassword = randomString(18, passwordAlphabet);
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: syntheticEmail,
      password: createdPassword,
      email_confirm: true,
      user_metadata: { account_type: 'student', student_user_id: studentUserId, family_id: family.id },
    });
    if (!createError && created.user) { createdUserId = created.user.id; break; }
    if (!createError || !/already|registered|exists/i.test(createError.message)) {
      return json({ error: 'Could not create the child login. Please try again.' }, 500);
    }
  }
  if (!createdUserId) return json({ error: 'Could not generate a unique student ID. Please try again.' }, 500);

  const { error: insertError } = await admin.from('students').insert({
    family_id: family.id,
    student_user_id: studentUserId,
    display_name: displayName,
    school_year: schoolYear,
    auth_user_id: createdUserId,
    must_change_password: true,
  });
  if (insertError) {
    await admin.auth.admin.deleteUser(createdUserId);
    return json({ error: insertError.code === '23505' ? 'Please try again; the student ID was already taken.' : 'The child profile could not be saved. No child account was retained.' }, 500);
  }

  return json({ studentUserId, temporaryPassword: createdPassword, displayName }, 201);
});
