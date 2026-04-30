import { supabase } from './supabase';
import { Itinerary, SavedTrip } from '../types';

/**
 * Checks if cloud storage is currently available (user authenticated).
 */
export const isCloudStorageAvailable = async (): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  return !!user;
};

/**
 * Saves a trip itinerary to Supabase.
 */
export const saveTripToCloud = async (itinerary: Itinerary, notes: string = '', tags: string[] = []): Promise<SavedTrip | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  try {
    const { data, error } = await supabase
      .from('trips')
      .insert({
        user_id: user.id,
        itinerary,
        notes,
        tags,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      itinerary: data.itinerary,
      notes: data.notes,
      tags: data.tags,
      savedAt: new Date(data.saved_at),
    };
  } catch (error) {
    console.error('Error saving trip to cloud:', error);
    return null;
  }
};

/**
 * Loads all trips for the current user from Supabase.
 */
export const loadTripsFromCloud = async (): Promise<SavedTrip[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  try {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('user_id', user.id)
      .order('saved_at', { ascending: false });

    if (error) throw error;

    return data.map((trip: any) => ({
      id: trip.id,
      itinerary: trip.itinerary,
      notes: trip.notes || '',
      tags: trip.tags || [],
      savedAt: new Date(trip.saved_at),
    }));
  } catch (error) {
    console.error('Error loading trips from cloud:', error);
    return [];
  }
};

/**
 * Deletes a trip from Supabase.
 */
export const deleteTripFromCloud = async (tripId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('trips')
      .delete()
      .eq('id', tripId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting trip from cloud:', error);
    return false;
  }
};

/**
 * Searches trips in cloud by destination, title, or notes.
 */
export const searchTripsInCloud = async (searchQuery: string): Promise<SavedTrip[]> => {
  const allTrips = await loadTripsFromCloud();
  const q = searchQuery.toLowerCase();

  return allTrips.filter(trip =>
    trip.itinerary.destination.toLowerCase().includes(q) ||
    trip.itinerary.tripTitle.toLowerCase().includes(q) ||
    (trip.notes && trip.notes.toLowerCase().includes(q))
  );
};

/**
 * Filters trips in cloud by tags.
 */
export const filterTripsByTagsInCloud = async (tags: string[]): Promise<SavedTrip[]> => {
  if (tags.length === 0) return loadTripsFromCloud();

  const allTrips = await loadTripsFromCloud();
  return allTrips.filter(trip =>
    trip.tags && tags.some(tag => trip.tags!.includes(tag))
  );
};

/**
 * Retrieves all unique tags from user's cloud trips.
 */
export const getAllTagsFromCloud = async (): Promise<string[]> => {
  const allTrips = await loadTripsFromCloud();
  const tagSet = new Set<string>();

  allTrips.forEach(trip => {
    if (trip.tags) {
      trip.tags.forEach(tag => tagSet.add(tag));
    }
  });

  return Array.from(tagSet).sort();
};

// Aliases for compatibility if named differently in imports
export const loadSavedTripsFromCloud = loadTripsFromCloud;
export const deleteSavedTripFromCloud = deleteTripFromCloud;
