import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Yetkisiz istek.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Giriş yapmalısın.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: roleRow } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id)
      .maybeSingle()

    if (roleRow?.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Sadece yönetici kullanabilir.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { text } = await req.json()
    if (!text || typeof text !== 'string' || text.trim().length < 5) {
      return new Response(JSON.stringify({ error: 'Boş metin gönderildi.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const apiKey = Deno.env.get('GROQ_API_KEY')
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'GROQ_API_KEY Supabase Secrets içinde tanımlı değil.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const systemPrompt = `Sen bir futbol maçı kayıt ayrıştırıcısısın. Verilen Türkçe maç metnini okuyup SADECE geçerli JSON döndür.
Takımlar:
- "y" = cekirgeyagiz
- "m" = muratspsp

Kurallar:
- Oyuncu ve asist isimlerinin başındaki forma numaralarını (#9, #24 vb.) sil.
- Asist "Bilinmeyen Oyuncu", "Yok", "-" veya belirtilmemişse assist_name null olsun.
- Video saatlerini (ör. (05:16)) minute_raw içine yazma; minute_raw "30'", "90+3'" gibi olsun.
- event_type sadece şunlardan biri olabilir: "goal", "penalty_goal", "own_goal", "penalty_miss", "yellow_card", "red_card".
- decided_by sadece şunlardan biri olabilir: "regular", "extra_time", "penalties", "cancelled" (belirtilmemişse null).
- Olayın altında açıklama cümlesi varsa note alanına yaz; yoksa null olsun.
- Metinde pas, şut, isabetli şut, kaleci kurtarışı, korner veya ofsayt sayıları varsa ilgili *_y / *_m alanlarına tam sayı yaz; yoksa null olsun.
- Skor yoksa null olsun.

Döndüreceğin JSON şeması:
{
  "score_y": number | null,
  "score_m": number | null,
  "passes_y": number | null,
  "passes_m": number | null,
  "shots_y": number | null,
  "shots_m": number | null,
  "shots_on_y": number | null,
  "shots_on_m": number | null,
  "saves_y": number | null,
  "saves_m": number | null,
  "corners_y": number | null,
  "corners_m": number | null,
  "offsides_y": number | null,
  "offsides_m": number | null,
  "decided_by": "regular" | "extra_time" | "penalties" | "cancelled" | null,
  "events": [
    {
      "minute_raw": string,
      "team": "y" | "m",
      "event_type": "goal" | "penalty_goal" | "own_goal" | "penalty_miss" | "yellow_card" | "red_card",
      "player_name": string,
      "assist_name": string | null,
      "note": string | null
    }
  ]
}`

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.1,
        reasoning_effort: 'low',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text.trim() },
        ],
      }),
    })

    if (!groqRes.ok) {
      const errText = await groqRes.text()
      return new Response(
        JSON.stringify({ error: `Groq hatası: ${groqRes.status}`, detail: errText.slice(0, 300) }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const groqJson = await groqRes.json()
    const rawText = groqJson?.choices?.[0]?.message?.content ?? ''
    if (!rawText) {
      return new Response(JSON.stringify({ error: 'Groq boş yanıt döndürdü.' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const parsed = JSON.parse(rawText)
    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
