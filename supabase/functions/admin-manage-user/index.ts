// Supabase Edge Function: admin-manage-user
// Mengelola pembuatan, pembaruan, dan penghapusan akun Supabase Auth oleh Super Admin
// secara aman di server (SUPABASE_SERVICE_ROLE_KEY tidak pernah terekspos di frontend).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Token otorisasi tidak ditemukan.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 1. Verifikasi identitas pemanggil menggunakan JWT user
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: callerAuth, error: callerErr } = await callerClient.auth.getUser();
    if (callerErr || !callerAuth.user) {
      return new Response(JSON.stringify({ error: 'Sesi pengguna tidak valid.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Pastikan pemanggil adalah Super Admin aktif di public.app_users
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: callerProfile, error: profileErr } = await adminClient
      .from('app_users')
      .select('id, role, status')
      .eq('id', callerAuth.user.id)
      .single();

    if (profileErr || !callerProfile || callerProfile.role !== 'Super Admin' || callerProfile.status !== 'Aktif') {
      return new Response(JSON.stringify({ error: 'Akses ditolak. Hanya Super Admin aktif yang diizinkan.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { action } = body;

    if (action === 'create') {
      const { nama, email, password, jabatan, status, permissions, wargaId, noKk } = body;
      if (!nama || !email || !password || String(password).length < 6) {
        return new Response(JSON.stringify({ error: 'Nama, email, dan password (minimal 6 karakter) wajib diisi.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: createdAuth, error: createErr } = await adminClient.auth.admin.createUser({
        email: String(email).trim().toLowerCase(),
        password: String(password),
        email_confirm: true,
        user_metadata: { nama, jabatan },
      });

      if (createErr || !createdAuth.user) {
        return new Response(JSON.stringify({ error: createErr?.message || 'Gagal membuat akun Auth.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: upsertedUser, error: upsertErr } = await adminClient
        .from('app_users')
        .upsert({
          id: createdAuth.user.id,
          nama: String(nama).trim(),
          email: String(email).trim().toLowerCase(),
          jabatan: String(jabatan || 'Pengguna Terdaftar').trim(),
          role: 'Pengguna Kustom',
          status: status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
          warga_id: wargaId || null,
          no_kk: noKk || null,
          permissions: permissions || {},
        })
        .select('*')
        .single();

      if (upsertErr) {
        return new Response(JSON.stringify({ error: upsertErr.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ user: upsertedUser }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'update') {
      const { userId, nama, email, password, jabatan, status, permissions, wargaId, noKk } = body;
      if (!userId) {
        return new Response(JSON.stringify({ error: 'userId wajib disertakan.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: targetRow } = await adminClient
        .from('app_users')
        .select('role')
        .eq('id', userId)
        .single();

      if (targetRow?.role === 'Super Admin') {
        return new Response(JSON.stringify({ error: 'Akun Super Admin tidak dapat dimodifikasi lewat endpoint ini.' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const authUpdates: Record<string, unknown> = {};
      if (email) authUpdates.email = String(email).trim().toLowerCase();
      if (password && String(password).length >= 6) authUpdates.password = String(password);
      if (status === 'Nonaktif') authUpdates.ban_duration = '876000h';
      if (status === 'Aktif') authUpdates.ban_duration = 'none';

      if (Object.keys(authUpdates).length > 0) {
        const { error: authUpdErr } = await adminClient.auth.admin.updateUserById(userId, authUpdates);
        if (authUpdErr) {
          return new Response(JSON.stringify({ error: authUpdErr.message }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      const { data: updatedUser, error: updErr } = await adminClient
        .from('app_users')
        .update({
          nama: String(nama).trim(),
          email: String(email).trim().toLowerCase(),
          jabatan: String(jabatan || 'Pengguna Terdaftar').trim(),
          status: status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
          warga_id: wargaId || null,
          no_kk: noKk || null,
          permissions: permissions || {},
        })
        .eq('id', userId)
        .select('*')
        .single();

      if (updErr) {
        return new Response(JSON.stringify({ error: updErr.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ user: updatedUser }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'delete') {
      const { userId } = body;
      if (!userId) {
        return new Response(JSON.stringify({ error: 'userId wajib disertakan.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: targetRow } = await adminClient
        .from('app_users')
        .select('role')
        .eq('id', userId)
        .single();

      if (targetRow?.role === 'Super Admin') {
        return new Response(JSON.stringify({ error: 'Akun Super Admin utama tidak dapat dihapus.' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { error: delErr } = await adminClient.auth.admin.deleteUser(userId);
      if (delErr) {
        return new Response(JSON.stringify({ error: delErr.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Aksi tidak dikenali.' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message || 'Terjadi kesalahan server.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
