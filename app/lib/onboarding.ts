import { supabase } from './supabase'
import { User } from '@supabase/supabase-js'
import { OnboardingData } from '../types/onboarding'

// ... existing functions ...

export async function checkUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  
  return { data, error }
}

export async function updateUserProfile(userId: string, profileData: Partial<OnboardingData>) {
  const { data, error } = await supabase
    .from('users')
    .update({
      ...profileData,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function completeOnboarding(userId: string) {
  const { error } = await supabase
    .from('users')
    .update({ 
      is_onboarded: true,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
  
  if (error) throw error
}

export async function searchUsers(query: string, currentUserId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('id, username, full_name, avatar_url, school, degree')
    .neq('id', currentUserId)
    .or(`full_name.ilike.%${query}%,username.ilike.%${query}%,school.ilike.%${query}%`)
    .limit(10)
  
  return { data, error }
}

export async function followUser(followerId: string, followingId: string) {
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId })
  
  if (error) throw error
}

export async function unfollowUser(followerId: string, followingId: string) {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
  
  if (error) throw error
}

export async function checkUsernameAvailable(username: string) {
  const { data, error } = await supabase
    .from('users')
    .select('username')
    .eq('username', username.toLowerCase())
    .single()
  
  return !data // true if available, false if taken
}