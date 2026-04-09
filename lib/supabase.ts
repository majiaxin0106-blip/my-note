import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Note = {
  id: string
  content: string
  type: 'text' | 'voice' | 'xiaohongshu'
  source_url?: string
  images?: string[]
  tags?: string[]
  ai_summary?: string
  created_at: string
}
