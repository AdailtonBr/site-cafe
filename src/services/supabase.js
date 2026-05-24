// Cliente do Supabase — instância única usada em todo o app
import { createClient } from '@supabase/supabase-js'

// URL e chave públicas vêm do .env.local (ver .env.example)
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Fail-fast: se as variáveis não estiverem definidas, melhor quebrar logo
if (!url || !key) {
  throw new Error('Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não configuradas (.env.local)')
}

export const supabase = createClient(url, key)
