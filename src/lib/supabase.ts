import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export let supabase: SupabaseClient | null = null
export let supabaseConfigMessage = ''

if (!url || !key) {
  supabaseConfigMessage = 'VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY .env.local dosyasına eklenmeli.'
} else {
  try {
    const parsedUrl = new URL(url)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      throw new Error('Supabase URL http:// veya https:// ile başlamalı.')
    }
    supabase = createClient(url, key)
  } catch (error) {
    supabaseConfigMessage = error instanceof Error ? error.message : 'Supabase URL geçersiz.'
  }
}
