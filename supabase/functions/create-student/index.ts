import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return Response.json({ error: 'Missing authorization' }, { status: 401, headers: cors });

    const callerClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await callerClient.auth.getUser();
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401, headers: cors });

    const admin = createClient(url, serviceKey);
    const { data: teacher, error: roleError } = await admin
      .from('profiles').select('role').eq('id', user.id).single();
    if (roleError || teacher?.role !== 'teacher') {
      return Response.json({ error: 'Teacher access required' }, { status: 403, headers: cors });
    }

    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const studentId = String(body.student_id ?? '');
    if (!name || !email || !studentId) {
      return Response.json({ error: 'name, email and student_id are required' }, { status: 400, headers: cors });
    }

    const { data: student, error: studentError } = await admin
      .from('students').select('id, teacher_id, user_id').eq('id', studentId).single();
    if (studentError || !student || student.teacher_id !== user.id || student.user_id) {
      return Response.json({ error: 'Student not found, not owned by teacher, or already linked' }, { status: 400, headers: cors });
    }

    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: name },
    });
    if (inviteError || !invited.user) {
      return Response.json({ error: inviteError?.message ?? 'Invitation failed' }, { status: 400, headers: cors });
    }

    const { error: profileError } = await admin.from('profiles').insert({
      id: invited.user.id, full_name: name, role: 'student',
    });
    if (profileError) {
      await admin.auth.admin.deleteUser(invited.user.id);
      return Response.json({ error: profileError.message }, { status: 500, headers: cors });
    }

    const { error: linkError } = await admin.from('students')
      .update({ user_id: invited.user.id, email })
      .eq('id', studentId).eq('teacher_id', user.id);

    if (linkError) {
      await admin.from('profiles').delete().eq('id', invited.user.id);
      await admin.auth.admin.deleteUser(invited.user.id);
      return Response.json({ error: linkError.message }, { status: 500, headers: cors });
    }

    return Response.json({ success: true, user_id: invited.user.id }, { headers: cors });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unexpected error' }, { status: 500, headers: cors });
  }
});
