import { cache } from 'react'
import { createClient } from '@/utils/supabase/server'

export const getCachedLinks = cache(async (userId: string) => {
  const supabase = await createClient()
  return supabase
    .from('links')
    .select('*')
    .eq('profile_id', userId)
    .order('sort_order', { ascending: true })
})

export const getCachedProfile = cache(async (userId: string) => {
  const supabase = await createClient()
  return supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
})

export const getCachedProfileByUsername = cache(async (username: string) => {
  const supabase = await createClient()
  return supabase
    .from('profiles')
    .select('*, links(*, link_images(*))')
    .eq('username', username)
    .single()
})

export const getCachedThemes = cache(async () => {
  const supabase = await createClient()
  return supabase
    .from('themes')
    .select('*')
    .order('name', { ascending: true })
})
