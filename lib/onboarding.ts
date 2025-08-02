import { supabase } from "./supabase";
import { User } from "@supabase/supabase-js";
import { OnboardingData, UserWithFollowData } from "../app/types/onboarding";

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

    // Check if user has interests (now stored directly in users table)
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("interests")
      .eq("id", user.id)
      .single();

    const hasInterests =
      !userError && userData?.interests && userData.interests.length >= 1;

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
  try {
    // For now, just update the user's interests field directly
    // This assumes you have an 'interests' column in your users table
    const { error } = await supabase
      .from("users")
      .update({
        interests: interests,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (error) {
      console.error("Save interests error:", error);
      throw error;
    }
  } catch (error) {
    console.error("Failed to save interests:", error);
    throw error;
  }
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

export async function searchUsers(
  query: string,
  currentUserId: string
): Promise<UserWithFollowData[]> {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("id, username, full_name, avatar_url, school, degree, interests")
      .neq("id", currentUserId)
      .eq("is_onboarded", true)
      .or(
        `full_name.ilike.%${query}%,username.ilike.%${query}%,school.ilike.%${query}%`
      )
      .limit(10);

    if (error) {
      console.error("Search users error:", error);
      throw error;
    }

    // Check follow status for each user
    const usersWithFollowStatus = await Promise.all(
      (data || []).map(async (user) => {
        const following = await isFollowing(currentUserId, user.id);
        return {
          ...user,
          is_following: following,
        } as UserWithFollowData;
      })
    );

    return usersWithFollowStatus;
  } catch (error) {
    console.error("Search users failed:", error);
    throw error;
  }
}

export async function followUser(followerId: string, followingId: string) {
  // Check if already following
  const { data: existingFollow } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_id", followingId)
    .single();

  if (existingFollow) {
    throw new Error("Already following this user");
  }

  const { data, error } = await supabase
    .from("follows")
    .insert({
      follower_id: followerId,
      following_id: followingId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function unfollowUser(followerId: string, followingId: string) {
  const { error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", followerId)
    .eq("following_id", followingId);

  if (error) throw error;
}

export async function isFollowing(
  followerId: string,
  followingId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", followerId)
    .eq("following_id", followingId)
    .single();

  return !!data;
}

export async function checkUsernameAvailable(username: string) {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("username")
      .eq("username", username.toLowerCase())
      .maybeSingle();
    if (error) {
      return true;
    }

    return !data; // true if available, false if taken
  } catch {
    return true; // Assume available on error
  }
}

export async function getSuggestedUsers(
  currentUserId: string,
  limit: number = 5
): Promise<UserWithFollowData[]> {
  try {
    // Get users with similar interests
    const { data: currentUser } = await supabase
      .from("users")
      .select("interests")
      .eq("id", currentUserId)
      .single();

    if (!currentUser?.interests || currentUser.interests.length === 0) {
      // If no interests, just return recent users
      const { data, error } = await supabase
        .from("users")
        .select(
          "id, username, full_name, avatar_url, school, degree, interests"
        )
        .neq("id", currentUserId)
        .eq("is_onboarded", true)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []) as UserWithFollowData[];
    }

    // Find users with overlapping interests
    const { data, error } = await supabase
      .from("users")
      .select("id, username, full_name, avatar_url, school, degree, interests")
      .neq("id", currentUserId)
      .eq("is_onboarded", true)
      .overlaps("interests", currentUser.interests)
      .limit(limit * 2); // Get more to filter out already following

    if (error) throw error;

    // Filter out users already being followed
    const { data: following } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", currentUserId);

    const followingIds = new Set(following?.map((f) => f.following_id) || []);

    const suggested = (data || [])
      .filter((user) => !followingIds.has(user.id))
      .slice(0, limit);

    return suggested as UserWithFollowData[];
  } catch (error) {
    console.error("Failed to get suggested users:", error);
    return [];
  }
}
