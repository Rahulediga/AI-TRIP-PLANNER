import { Itinerary } from '../types';

const API_URL = '/api';

/**
 * Sends the itinerary as a PDF attachment to the specified email address.
 * Calls the Express backend server which uses Nodemailer + Puppeteer.
 */
export const sendItineraryEmail = async (
  itinerary: Itinerary,
  recipientEmail: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_URL}/send-itinerary-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itinerary, recipientEmail }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to send email');
    }

    return { success: true, message: data.message };
  } catch (error: any) {
    console.error('Email sending failed:', error);
    return { success: false, message: error.message || 'Failed to send email' };
  }
};

/**
 * Shares the itinerary PDF with a friend via email, including sender's name and a personal message.
 */
export const shareItineraryWithFriend = async (
  itinerary: Itinerary,
  recipientEmail: string,
  senderName: string,
  personalMessage?: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_URL}/share-itinerary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itinerary, recipientEmail, senderName, personalMessage }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to share trip');
    }

    return { success: true, message: data.message };
  } catch (error: any) {
    console.error('Trip sharing failed:', error);
    return { success: false, message: error.message || 'Failed to share trip' };
  }
};
