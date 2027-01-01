import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const allowedOrigins = new Set([
  'https://rivalry-desk.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

function corsHeaders(origin: string) {
  return {
    'Access-Control-Allow-Origin': allowedOrigins.has(origin) ? origin : 'https://rivalry-desk.vercel.app',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') ?? ''
  const headers = corsHeaders(origin)
  if (request.method === 'OPTIONS') return new Response('ok', { headers })
  if (request.method !== 'POST') return Response.json({ error: 'Bu uç nokta yalnızca POST kabul eder.' }, { status: 405, headers })
  if (origin && !allowedOrigins.has(origin)) return Response.json({ error: 'Bu siteye izin verilmiyor.' }, { status: 403, headers })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const authorization = request.headers.get('Authorization')
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !authorization) {
    return Response.json({ error: 'Sunucu veya oturum ayarı eksik.' }, { status: 500, headers })
  }

  const authClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } })
  const { data: { user }, error: authError } = await authClient.auth.getUser()
  if (authError || !user) return Response.json({ error: 'Oturum doğrulanamadı.' }, { status: 401, headers })

  const { data: roleRecord, error: roleError } = await authClient
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()
  if (roleError || roleRecord?.role !== 'admin') {
    return Response.json({ error: 'Yalnızca site yöneticisi haberci hesabı açabilir.' }, { status: 403, headers })
  }

  let payload: { email?: unknown; password?: unknown }
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: 'E-posta ve şifre alanlarını kontrol edin.' }, { status: 400, headers })
  }
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''
  const password = typeof payload.password === 'string' ? payload.password : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 128) {
    return Response.json({ error: 'Geçerli e-posta ve en az 10 karakterli şifre girin.' }, { status: 400, headers })
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (createError || !created.user) {
    const message = createError?.message.toLowerCase().includes('already')
      ? 'Bu e-posta ile bir hesap zaten var. Mevcut hesabı haberci yap seçeneğini kullanın.'
      : 'Hesap oluşturulamadı. E-posta ve şifre kurallarını kontrol edin.'
    return Response.json({ error: message }, { status: createError?.status ?? 400, headers })
  }

  const { error: roleInsertError } = await adminClient
    .from('user_roles')
    .insert({ user_id: created.user.id, role: 'reporter' })
  if (roleInsertError) {
    await adminClient.auth.admin.deleteUser(created.user.id)
    return Response.json({ error: 'Hesap açıldı ancak haberci rolü eklenemedi; işlem geri alındı.' }, { status: 500, headers })
  }

  return Response.json({ created: true }, { status: 201, headers })
})
