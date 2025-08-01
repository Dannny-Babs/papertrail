import { supabase } from "./supabase";
import { User } from "@supabase/supabase-js";
import { OnboardingData } from "../app/types/onboarding";

export interface OnboardingStatus {
  isComplete: boolean;
  hasProfile: boolean;
  hasInterests: boolean;
  hasPeers: boolean;
}

export async function checkOnboardingStatus(
  user: User
): Promise<OnboardingStatus> {
  try {
    // Check if user has a profile
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("username, full_name, avatar_url")
      .eq("id", user.id)
      .single();

    const hasProfile = !profileError && profile && profile.username;

    // Check if user has interests
    const { data: interests, error: interestsError } = await supabase
      .from("user_interests")
      .select("interest_id")
      .eq("user_id", user.id);

    const hasInterests = !interestsError && interests && interests.length >= 3;

    // Check if user has followed peers (optional, so we'll consider it complete if they have a profile)
    const { data: following, error: followingError } = await supabase
      .from("follows")
      .select("followed_id")
      .eq("follower_id", user.id);

    const hasPeers = !followingError && following && following.length > 0;

    // Onboarding is complete if user has profile and interests
    const isComplete = hasProfile && hasInterests;

    return {
      isComplete,
      hasProfile,
      hasInterests,
      hasPeers,
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    return {
      isComplete: false,
      hasProfile: false,
      hasInterests: false,
      hasPeers: false,
    };
  }
}

export async function saveProfile(
  userId: string,
  profile: {
    email: string;
    username: string;
    fullName: string;
    school: string;
    degree: string;
  }
) {
  const { error } = await supabase.from("users").upsert({
    id: userId,
    email: profile.email,
    username: profile.username,
    full_name: profile.fullName,
    school: profile.school,
    degree: profile.degree,
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;
}

export async function saveInterests(userId: string, interests: string[]) {
  // First, delete existing interests
  await supabase.from("user_interests").delete().eq("user_id", userId);

  // Then insert new interests
  const interestRecords = interests.map((interestId) => ({
    user_id: userId,
    interest_id: interestId,
  }));

  const { error } = await supabase
    .from("user_interests")
    .insert(interestRecords);

  if (error) throw error;
}

export async function saveFollowing(userId: string, followingIds: string[]) {
  const followRecords = followingIds.map((followedId) => ({
    follower_id: userId,
    followed_id: followedId,
  }));

  const { error } = await supabase.from("follows").insert(followRecords);

  if (error) throw error;
}

export async function markOnboardingComplete(userId: string) {
  const { error } = await supabase
    .from("users")
    .update({
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw error;
}

export async function checkUserProfile(userId: string) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  return { data, error };
}

export async function updateUserProfile(
  userId: string,
  profileData: Partial<OnboardingData>
) {
  const { data, error } = await supabase
    .from("users")
    .update({
      ...profileData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function completeOnboarding(userId: string) {
  const { error } = await supabase
    .from("users")
    .update({
      is_onboarded: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw error;
}

export async function searchUsers(query: string, currentUserId: string) {
  const { data, error } = await supabase
    .from("users")
    .select("id, username, full_name, avatar_url, school, degree")
    .neq("id", currentUserId)
    .or(
      `full_name.ilike.%${query}%,username.ilike.%${query}%,school.ilike.%${query}%`
    )
    .limit(10);

  return { data, error };
}

export async function followUser(followerId: string, followingId: string) {
  const { error } = await supabase
    .from("follows")
    .insert({ follower_id: followerId, following_id: followingId });

  if (error) throw error;
}

export async function unfollowUser(followerId: string, followingId: string) {
  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", followerId)
    .eq("following_id", followingId);

  if (error) throw error;
}

export async function checkUsernameAvailable(username: string) {
  const { data, error } = await supabase
    .from("users")
    .select("username")
    .eq("username", username.toLowerCase())
    .single();

  return !data; // true if available, false if taken
}
