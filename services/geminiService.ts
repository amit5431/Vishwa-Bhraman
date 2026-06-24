import { Itinerary, ItineraryRequest } from "../types";

// This module must not import server-only libraries at top-level because
// it is used in the browser build. Server-only imports (like @google/genai)
// are dynamically loaded inside the server branch below.


const generatePrompt = (request: ItineraryRequest): string => {
  return `
    Act as an expert travel planner named "Bharat Bhraman". Your goal is to create a hyper-efficient, immersive, and logically structured travel itinerary that is also **budget-friendly**.

    **Travel Details:**
    - **Destination:** ${request.destination}
    - **Duration:** ${request.duration} days
    - **Traveler's Interests:** ${request.interests.join(', ')}
    - **Preferred Pace:** ${request.pace}
    - **Budget Level:** ${request.budget}
    - **Daily Touring Window:** ${request.startTime} to ${request.endTime}

    **Your Task:**

    **1. Create a Day-by-Day Itinerary (Budget-Friendly & Hyper-Efficient):**
        -   Generate a detailed plan for each of the ${request.duration} days.
        -   For each day, provide a creative theme and a clear overall **start and end time** for the tour. **These times MUST fall within the traveler's specified Daily Touring Window (${request.startTime} to ${request.endTime}).** For example, if the window is 9:00 AM to 8:00 PM, a valid day plan could be startTime: "9:00 AM", endTime: "7:30 PM".
        -   Structure each day with a list of activities, including estimated times, that also respect this window.
        -   **Crucially, optimize for budget and time:**
            -   Logically cluster activities by location to **minimize travel time and cost**.
            -   Prioritize free attractions, viewpoints, or low-cost activities.
            -   For meals, suggest affordable local eateries, street food stalls, or cafes known for value, rather than expensive restaurants.
            -   Account for travel between locations by adding activities with \`type: 'travel'\`.
        -   The descriptions should be engaging and enticing.

    **2. Specify Travel and Location Details (Crucial):**
        -   For **each travel segment**, you MUST populate the following fields:
            -   \`durationText\`: The estimated real-time travel duration (e.g., "Approx. 20 mins").
            -   \`distanceText\`: The distance between the two points (e.g., "5 km").
            -   \`modeOfTransport\`: The suggested mode of transport. Prioritize walking, public transport, or affordable options like auto-rickshaws over expensive taxis where feasible.
        -   The \`poiName\` for a travel activity should be descriptive, like "Travel to [Next Destination]".
        -   For **ALL** activities (including travel, meals, points of interest), you MUST provide precise \`latitude\` and \`longitude\` coordinates. For a travel activity, these should be the coordinates of the *destination* of that travel leg.

    **3. Generate "Local Insights":**
        -   Provide a collection of rich, authentic insights about the destination. This is crucial.
        -   For each of the following categories, provide a specific title and a detailed, engaging description:
            -   **One District One Product:** What is the officially promoted local product? (e.g., Feni in Goa).
            -   **Must Visit Place:** The single most iconic landmark.
            -   **Local Highlight:** A special place or experience that's a local secret.
            -   **Must Try Food:** The most famous local dish (e.g., Vindaloo in Goa).
            -   **Unique Food:** A more adventurous or rare local delicacy.
            -   **Local Events & Festivals:** A key festival or event the area is known for.
            -   **Culture & Traditions:** An interesting cultural norm or tradition.
            -   **Art & Crafts:** A unique local art form or handicraft.

    **Output Format:**
    -   You MUST provide the output in a valid JSON format that strictly adheres to the provided schema.
    -   Do not include any introductory text or markdown formatting (like \`\`\`json) outside of the main JSON object.
  `;
};

export const generateItinerary = async (request: ItineraryRequest): Promise<Itinerary> => {
  // Client-side (browser) should not attempt to call the Google GenAI SDK directly.
  if (typeof window !== 'undefined') {
    throw new Error(
      'generateItinerary must be called from a server environment. Implement a server endpoint that calls the AI provider.'
    );
  }

  // Server-side: dynamically import server-only SDK and build schema here.
  try {
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    const localInsightDetailSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: 'A catchy title for the insight.' },
        description: { type: Type.STRING, description: 'A detailed and engaging description of the insight.' }
      },
      required: ['title', 'description']
    };

    const itinerarySchema = {
      type: Type.OBJECT,
      properties: {
        destination: { type: Type.STRING },
        duration: { type: Type.INTEGER },
        itinerary: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER },
              theme: { type: Type.STRING },
              startTime: { type: Type.STRING },
              endTime: { type: Type.STRING },
              activities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.STRING },
                    poiName: { type: Type.STRING },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING },
                    latitude: { type: Type.NUMBER },
                    longitude: { type: Type.NUMBER },
                    durationText: { type: Type.STRING },
                    distanceText: { type: Type.STRING },
                    modeOfTransport: { type: Type.STRING }
                  },
                  required: ['time', 'poiName', 'description', 'type', 'latitude', 'longitude']
                }
              }
            },
            required: ['day', 'theme', 'startTime', 'endTime', 'activities']
          }
        },
        localInsights: {
          type: Type.OBJECT,
          properties: {
            oneDistrictOneProduct: { ...localInsightDetailSchema },
            mustVisitPlace: { ...localInsightDetailSchema },
            localHighlight: { ...localInsightDetailSchema },
            mustTryFood: { ...localInsightDetailSchema },
            uniqueFood: { ...localInsightDetailSchema },
            localEventsFestivals: { ...localInsightDetailSchema },
            cultureAndTraditions: { ...localInsightDetailSchema },
            artAndCrafts: { ...localInsightDetailSchema }
          },
          required: [
            'oneDistrictOneProduct', 'mustVisitPlace', 'localHighlight', 'mustTryFood',
            'uniqueFood', 'localEventsFestivals', 'cultureAndTraditions', 'artAndCrafts'
          ]
        }
      },
      required: ['destination', 'duration', 'itinerary', 'localInsights']
    };

    const prompt = generatePrompt(request);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: itinerarySchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);

    if (!parsedData.itinerary || !parsedData.localInsights) {
      throw new Error('Invalid itinerary structure received from API.');
    }

    return parsedData as Itinerary;
  } catch (error) {
    console.error('Error generating itinerary:', error);
    throw new Error('Failed to generate itinerary. The AI may be busy, or the request is too complex. Please try again.');
  }
};

export const generateAudioGuideScript = async (poiName: string, destination: string): Promise<string> => {
  if (typeof window !== 'undefined') {
    throw new Error('generateAudioGuideScript must be called from a server environment.');
  }

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

    const prompt = `
            You are a knowledgeable and engaging tour guide. Provide a concise and interesting audio guide script, approximately 100-150 words, for the following landmark: "${poiName}" located in "${destination}".
            Focus on fascinating facts, historical significance, or unique features. The tone should be conversational and captivating for a tourist.
            Do not include any introductory phrases like "Welcome to..." or "Here is the script:". Just provide the script text directly.
        `;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error('Error generating audio guide script:', error);
    throw new Error('Failed to generate audio guide script.');
  }
};