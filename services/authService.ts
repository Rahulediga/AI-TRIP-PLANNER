import { supabase } from './supabase';
import { User, Session } from '@supabase/supabase-js';
import { UserProfile } from '../types';

// User profile interface for Supabase (profiles table)
interface SupabaseUserProfile {
  id: string;
  email: string;
  display_name?: string;
  total_points: number;
  total_trips: number;
  total_spent: number;
  loyalty_tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  created_at: string;
  last_login: string;
}

// Sign up with email and password
export const signUp = async (email: string, password: string, displayName?: string) => {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (authError) throw authError;

    if (authData.user) {
      // Profile is created via trigger in Supabase (usually), 
      // but let's ensure it exists if no trigger is set.
      // Based on the 'list_tables' output, we have a 'profiles' table.
      const userProfile: Partial<SupabaseUserProfile> = {
        id: authData.user.id,
        email: authData.user.email || email,
        display_name: displayName,
        total_points: 0,
        total_trips: 0,
        total_spent: 0,
        loyalty_tier: 'Bronze',
        created_at: new Date().toISOString(),
        last_login: new Date().toISOString()
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(userProfile);

      if (profileError) console.error('Error creating profile:', profileError);
    }

    return authData;
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
};

// Sign in with email and password
export const signIn = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.user) {
      // Update last login
      await supabase
        .from('profiles')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id);
    }

    return data;
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
};

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Listen to auth state changes
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user ?? null);
  });

  return () => {
    subscription.unsubscribe();
  };
};

// Reset password
export const resetPassword = async (email: string): Promise<void> => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  } catch (error) {
    console.error('Error resetting password:', error);
    throw error;
  }
};

// Get user profile from Supabase
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single();

    if (error) {
      console.error('Error getting user profile:', error);
      return null;
    }

    if (data) {
      return {
        totalPoints: data.total_points,
        totalTrips: data.total_trips,
        totalSpent: data.total_spent,
        loyaltyTier: data.loyalty_tier,
        savedTrips: [] // Will be loaded separately
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

// Update user profile in Supabase
export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>): Promise<void> => {
  try {
    // Map UserProfile back to SupabaseUserProfile fields
    const supabaseUpdates: any = {};
    if (updates.totalPoints !== undefined) supabaseUpdates.total_points = updates.totalPoints;
    if (updates.totalTrips !== undefined) supabaseUpdates.total_trips = updates.totalTrips;
    if (updates.totalSpent !== undefined) supabaseUpdates.total_spent = updates.totalSpent;
    if (updates.loyaltyTier !== undefined) supabaseUpdates.loyalty_tier = updates.loyaltyTier;

    const { error } = await supabase
      .from('profiles')
      .update(supabaseUpdates)
      .eq('id', uid);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Check if user is authenticated
export const isAuthenticated = async (): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  return !!user;
};
