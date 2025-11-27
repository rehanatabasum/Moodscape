import { GoogleGenAI, Type } from "@google/genai";
import { MoodData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze the text input to determine mood and generation parameters
export const analyzeMood = async (input: string): Promise<MoodData> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze the following user input describing their current feelings: "${input}". 
    Create a mood profile.
    visualPrompt should be a highly detailed, artistic description suitable for generating an immersive background image (e.g., "A serene misty forest at dawn with soft bioluminescent plants").
    musicDescription should describe the ideal ambient sound.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: "e.g., Happy, Melancholic, Stressed, Energetic" },
          intensity: { type: Type.NUMBER, description: "Intensity from 1 to 10" },
          description: { type: Type.STRING, description: "A poetic summary of the mood" },
          visualPrompt: { type: Type.STRING, description: "Prompt for image generation" },
          musicDescription: { type: Type.STRING, description: "Description of ambient sounds" },
          colorPalette: {
            type: Type.OBJECT,
            properties: {
              primary: { type: Type.STRING, description: "Hex code" },
              secondary: { type: Type.STRING, description: "Hex code" },
              accent: { type: Type.STRING, description: "Hex code" }
            },
            required: ["primary", "secondary", "accent"]
          }
        },
        required: ["category", "intensity", "description", "visualPrompt", "musicDescription", "colorPalette"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to analyze mood");
  return JSON.parse(text) as MoodData;
};

// Generate the immersive background image
export const generateMoodscapeImage = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt + " -- style: cinematic, highly detailed, immersive, 8k, atmospheric lighting" }
      ]
    },
    config: {
        // Nano banana models do not support responseMimeType/responseSchema
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
      }
  }
  
  throw new Error("No image generated");
};

// Handle Voice Note Analysis
export const analyzeVoiceNote = async (audioBase64: string): Promise<MoodData> => {
    // We send the audio directly to the model to get the mood analysis
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
            parts: [
                {
                    inlineData: {
                        mimeType: "audio/wav", 
                        data: audioBase64
                    }
                },
                {
                    text: `Listen to the tone and content of this voice note. 
                    Analyze the speaker's mood.
                    Return a JSON object with mood details.`
                }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                intensity: { type: Type.NUMBER },
                description: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                musicDescription: { type: Type.STRING },
                colorPalette: {
                  type: Type.OBJECT,
                  properties: {
                    primary: { type: Type.STRING },
                    secondary: { type: Type.STRING },
                    accent: { type: Type.STRING }
                  },
                  required: ["primary", "secondary", "accent"]
                }
              },
              required: ["category", "intensity", "description", "visualPrompt", "musicDescription", "colorPalette"]
            }
        }
    });

    const text = response.text;
    if (!text) throw new Error("Failed to analyze voice mood");
    return JSON.parse(text) as MoodData;
}
