
import { Itinerary, Phrase, FormData, Companion } from '../types';
import { generateCombinedCompanionPrompt } from '../constants';
import { calculateTotalCosts, addINRCostsToDailyPlans } from './currencyService';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

/**
 * Helper: Call Groq API with a prompt and get a JSON response
 */
const callGroqAPI = async (systemPrompt: string, userPrompt: string): Promise<any> => {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 8000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Groq API error ${response.status}: ${errBody}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content.trim();
  return JSON.parse(text);
};

const generateItineraryPrompt = (formData: FormData): string => {
  let prompt = `Generate a personalized travel itinerary for a ${formData.tripType.toLowerCase()} trip to ${formData.destination} for ${formData.duration} days with a ${formData.budget} budget. ${formData.numberOfMembers > 1 ? `This trip is for ${formData.numberOfMembers} people.` : 'This is a solo trip.'} The response must be in ${formData.language}.

IMPORTANT: Provide detailed cost estimates for ALL activities, daily plans, and overall budget breakdown. Consider the following:

1. **Accommodation Costs**: Include daily hotel/hostel costs based on budget level and number of people (${formData.numberOfMembers > 1 ? 'consider shared rooms, family suites, or group accommodations' : 'single occupancy'})
2. **Food Costs**: Estimate daily meals (breakfast, lunch, dinner, snacks) based on local prices and number of people
3. **Activity Costs**: Include entrance fees, tour costs, and activity prices (consider group discounts for ${formData.numberOfMembers > 1 ? 'multiple people' : 'solo travelers'})
4. **Transportation**: Local transport costs, taxi fares, and any inter-city travel (consider if group travel affects costs)
5. **Miscellaneous**: Souvenirs, tips, emergency funds, and unexpected expenses

Budget Guidelines for ${formData.numberOfMembers} person${formData.numberOfMembers > 1 ? 's' : ''}:
- Low Budget: $${50 * formData.numberOfMembers}-${100 * formData.numberOfMembers} per day (hostels, street food, public transport, free activities)
- Medium Budget: $${100 * formData.numberOfMembers}-${200 * formData.numberOfMembers} per day (mid-range hotels, restaurants, mix of activities)
- High Budget: $${200 * formData.numberOfMembers}+ per day (luxury hotels, fine dining, premium experiences)

Trip Type Considerations:
${formData.tripType === 'Solo Traveler' ? '- Focus on solo-friendly activities, social hostels, and opportunities to meet other travelers' : ''}
${formData.tripType === 'Couple' ? '- Include romantic dining options, couple activities, and intimate experiences' : ''}
${formData.tripType === 'Family' ? '- Prioritize family-friendly activities, child-safe accommodations, and educational experiences' : ''}
${formData.tripType === 'Friends Group' ? '- Include group activities, social venues, and shared accommodation options' : ''}
${formData.tripType === 'Business Trip' ? '- Focus on convenient locations, professional accommodations, and networking opportunities' : ''}

Please ensure all costs are realistic for ${formData.destination} and provide accurate daily and total cost estimates for ${formData.numberOfMembers} person${formData.numberOfMembers > 1 ? 's' : ''}.`;

  if (formData.sustainability) {
    prompt += ` 

SUSTAINABILITY FOCUS: The user has requested a sustainability-focused trip. Please prioritize eco-friendly travel options, such as using public transport, visiting local markets, suggesting farm-to-table restaurants, recommending eco-friendly accommodations like homestays or certified green hotels, and including low-impact activities like hiking or cycling. Consider that sustainable options may have different cost implications.`;
  }

  return prompt;
};

export const generateItinerary = async (formData: FormData): Promise<Itinerary> => {
  try {
    console.log('GroqService: Calling backend /api/generate-trip...');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000);

    const response = await fetch('/api/generate-trip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formData }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to generate trip');
    }

    const data = await response.json();
    const parsed = data.itinerary;

    console.log('GroqService: Response from Groq');

    // Validate the parsed data has required properties
    if (!parsed.tripTitle || !parsed.destination || !parsed.dailyPlans) {
      throw new Error('Invalid API response: Missing required properties');
    }

    // Enhance the itinerary with calculated costs and budget breakdown
    const enhancedItinerary = enhanceItineraryWithCosts(parsed, formData);
    console.log('GroqService: Enhanced itinerary:', enhancedItinerary);

    return enhancedItinerary;
  } catch (error) {
    console.error('GroqService: Error generating itinerary:', error);
    throw error;
  }
};

// Function to enhance itinerary with detailed cost calculations
const enhanceItineraryWithCosts = (itinerary: any, formData: FormData): Itinerary => {
  console.log('GroqService: Starting enhancement with itinerary:', itinerary);
  console.log('GroqService: Daily plans before enhancement:', itinerary.dailyPlans);

  // Calculate total estimated cost and daily averages
  const { totalCost, totalCostINR, dailyAverage, dailyAverageINR } = calculateTotalCosts(itinerary.dailyPlans);
  console.log('GroqService: Calculated costs:', { totalCost, totalCostINR, dailyAverage, dailyAverageINR });

  // Add INR costs to daily plans and activities
  const dailyPlansWithINR = addINRCostsToDailyPlans(itinerary.dailyPlans);
  console.log('GroqService: Daily plans with INR:', dailyPlansWithINR);

  // Calculate budget breakdown by category
  const budgetBreakdown = calculateBudgetBreakdown(dailyPlansWithINR, formData);
  console.log('GroqService: Budget breakdown:', budgetBreakdown);

  // Generate unique ID and add metadata
  const enhancedItinerary: Itinerary = {
    ...itinerary,
    id: `groq_trip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date(),
    totalEstimatedCost: totalCost,
    totalEstimatedCostINR: totalCostINR,
    dailyAverageCost: dailyAverage,
    dailyAverageCostINR: dailyAverageINR,
    pointsEarned: 0,
    dailyPlans: dailyPlansWithINR,
    // Add budget breakdown to the itinerary data
    budgetBreakdown
  };

  console.log('GroqService: Final enhanced itinerary:', enhancedItinerary);
  return enhancedItinerary;
};

// Function to calculate detailed budget breakdown
const calculateBudgetBreakdown = (dailyPlans: any[], formData: FormData) => {
  let accommodation = 0;
  let food = 0;
  let activities = 0;
  let transportation = 0;
  let miscellaneous = 0;

  dailyPlans.forEach((day: any) => {
    day.activities.forEach((activity: any) => {
      const cost = activity.estimatedCost || 0;

      switch (activity.type) {
        case 'Accommodation':
          accommodation += cost;
          break;
        case 'Food':
          food += cost;
          break;
        case 'Attraction':
        case 'Activity':
          activities += cost;
          break;
        default:
          miscellaneous += cost;
          break;
      }
    });

    // Add estimated daily transportation cost
    transportation += 20; // Base daily transport estimate
  });

  const total = accommodation + food + activities + transportation + miscellaneous;

  return {
    accommodation,
    food,
    activities,
    transportation,
    miscellaneous,
    total
  };
};

export const generatePhrases = async (destination: string, language: string): Promise<Phrase[]> => {
  if (language.toLowerCase() === 'english') {
    return []; // No need for phrases if the language is English
  }

  const prompt = `Generate a list of 15 essential travel phrases for a tourist visiting ${destination}. Provide the phrase in ${language} and its English translation. The phrases should cover:

1. **Greetings & Basic Communication**: Hello, thank you, please, excuse me
2. **Cost & Money**: How much does this cost?, Is this expensive?, Can you give me a discount?
3. **Directions**: Where is..., How do I get to..., Is it far?
4. **Food & Dining**: I would like to order..., What do you recommend?, The bill please
5. **Emergencies**: Help, I need a doctor, Where is the hospital?
6. **Transportation**: How much is the fare?, When does the bus come?, I need a taxi

Please ensure all phrases are practical and commonly used by tourists.`;

  const systemPrompt = `You are a language expert. Respond with valid JSON only: an array of objects with "phrase" and "translation" keys. Example: [{"phrase": "Bonjour", "translation": "Hello"}]. No markdown, no code fences, just the JSON array wrapped in a JSON object like {"phrases": [...]}`;

  try {
    const parsed = await callGroqAPI(systemPrompt, prompt);
    // Handle both {phrases: [...]} and direct array response
    const phrases = parsed.phrases || parsed;
    return (Array.isArray(phrases) ? phrases : []) as Phrase[];
  } catch (error) {
    console.error('Error generating phrases with Groq:', error);
    return []; // Return empty array if Groq fails
  }
};

export const generateBookingRecommendations = async (formData: FormData): Promise<any> => {
  const prompt = `Generate comprehensive booking recommendations for a ${formData.tripType.toLowerCase()} trip from ${formData.departure} to ${formData.destination} for ${formData.duration} days with a ${formData.budget} budget for ${formData.numberOfMembers} person${formData.numberOfMembers > 1 ? 's' : ''}.

Please provide detailed booking information for:

1. **HOTELS**: 
   - Recommend 3-5 hotels suitable for ${formData.tripType.toLowerCase()} travelers in ${formData.destination}
   - Consider budget level: ${formData.budget}
   - Include amenities, location, and booking platforms
   - Price should be per night for ${formData.numberOfMembers} person${formData.numberOfMembers > 1 ? 's' : ''}

2. **FLIGHTS** (from ${formData.departure} to ${formData.destination}):
   - Suggest airlines and routes for this specific journey
   - Provide booking tips and best times to book
   - Include price ranges and duration
   - Consider direct vs connecting flights

3. **LOCAL TRANSPORTATION** (in ${formData.destination}):
   - Trains, buses, metro systems
   - Car rental options if applicable
   - Transportation passes or cards
   - Airport transfers from ${formData.destination} airport to city center

4. **ACTIVITIES & EXPERIENCES** (in ${formData.destination}):
   - Bookable tours and activities
   - Museum tickets and attractions
   - Cultural experiences
   - Recommended booking platforms

Budget Guidelines:
- Low Budget: $${50 * formData.numberOfMembers}-${100 * formData.numberOfMembers} per day
- Medium Budget: $${100 * formData.numberOfMembers}-${200 * formData.numberOfMembers} per day  
- High Budget: $${200 * formData.numberOfMembers}+ per day

Trip Type Considerations:
${formData.tripType === 'Solo Traveler' ? '- Focus on solo-friendly accommodations, social hostels, and group activities' : ''}
${formData.tripType === 'Couple' ? '- Include romantic hotels, couple activities, and intimate experiences' : ''}
${formData.tripType === 'Family' ? '- Prioritize family-friendly hotels, child-safe activities, and spacious accommodations' : ''}
${formData.tripType === 'Friends Group' ? '- Include group accommodations, social activities, and shared transportation' : ''}
${formData.tripType === 'Business Trip' ? '- Focus on business hotels, convenient locations, and professional services' : ''}

Please provide realistic prices, actual booking platforms, and practical booking advice for the journey from ${formData.departure} to ${formData.destination}.`;

  const systemPrompt = `You are a travel booking expert. Respond with valid JSON only, no markdown, no code fences. The JSON must match this structure:
{
  "hotels": [{"name": "string", "location": "string", "priceRange": "string", "rating": number, "amenities": ["string"], "bookingUrl": "string", "description": "string"}],
  "flights": [{"route": "string", "airlines": ["string"], "priceRange": "string", "duration": "string", "bookingTips": ["string"], "bestTimeToBook": "string"}],
  "transportation": [{"type": "string", "route": "string", "cost": "string", "duration": "string", "frequency": "string", "bookingInfo": "string"}],
  "activities": [{"name": "string", "type": "string", "price": "string", "duration": "string", "bookingPlatform": "string", "description": "string"}]
}`;

  try {
    console.log('GroqService: Generating booking recommendations...');
    const parsed = await callGroqAPI(systemPrompt, prompt);
    console.log('GroqService: Parsed booking data:', parsed);
    return parsed;
  } catch (error) {
    console.error('GroqService: Error generating booking recommendations:', error);
    throw error;
  }
};
