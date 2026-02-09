import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const polishMotivation = async (text: string): Promise<string> => {
  if (!apiKey) {
    console.warn("API Key not found. Returning original text.");
    return text;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an AI assistant for a futuristic educational program called "InnoTeach AI". 
      A teacher has written a reason for joining the program. 
      Please polish the following text to sound professional, enthusiastic, and visionary, in Bahasa Melayu.
      Keep it concise (under 50 words).
      
      Original text: "${text}"`,
    });
    
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return text; // Fallback to original
  }
};

export const generateAIPersona = async (name: string, option: string): Promise<string> => {
  if (!apiKey) return "InnoTeacher";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a cool, futuristic 2-word title/persona for a teacher named ${name} who teaches ${option}. 
      Examples: "Cyber Pedagogue", "Data Guardian", "Neural Mentor". 
      Just return the title.`,
    });
    return response.text?.trim() || "Digital Educator";
  } catch (error) {
    return "Digital Educator";
  }
};

export const transformUserImage = async (imageBase64: string, name: string, option: string): Promise<string | null> => {
  if (!apiKey) return null;

  try {
    // Parse the data URL to get mimeType and base64 data
    const matches = imageBase64.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      console.error("Invalid base64 string");
      return null;
    }
    const mimeType = matches[1];
    const base64Data = matches[2];

    const prompt = `Transform this photo into a cool, futuristic professional avatar for a teacher named ${name} who teaches ${option}.
    Style: Cyberpunk, sci-fi, high-tech, glowing accents, cinematic lighting.
    Maintain the person's facial features to be recognizable but dress them in futuristic attire (e.g., sleek armor, digital visor, smart suit) and place them in a high-tech background.
    High quality, 8k resolution, photorealistic digital art.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating avatar:", error);
    return null;
  }
};