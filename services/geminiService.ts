import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { 
  MODEL_NAME, 
  TechStackOptions,
  getGenerationPrompt,
  getModificationPrompt,
  getLinkedPageGenerationPrompt
} from '../constants';

const getApiKey = (): string | undefined => {
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  if (typeof window !== 'undefined' && (window as any).process && (window as any).process.env && (window as any).process.env.API_KEY) {
    return (window as any).process.env.API_KEY;
  }
  return undefined;
};

const API_KEY = getApiKey();
let ai: GoogleGenAI | null = null;

if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.error(
    "Gemini API Key is not found. Please ensure process.env.API_KEY or window.process.env.API_KEY is set."
  );
  // Optionally, you could throw an error here or have a global error state in the app
  // alert("Gemini API Key is not configured. The application will not function correctly.");
}

const handleApiResponse = (response: GenerateContentResponse): string => {
    if (response.promptFeedback?.blockReason) {
        throw new Error(`Request was blocked by API: ${response.promptFeedback.blockReason} - ${response.promptFeedback.blockReasonMessage || 'No additional details.'}`);
    }

    const text = response.text;
    if (!text) {
        let detail = "No text content was returned by the API.";
        if (response.candidates && response.candidates.length > 0) {
            const candidate = response.candidates[0];
            if (candidate.finishReason && candidate.finishReason !== "STOP") {
                detail += ` Finish reason: ${candidate.finishReason}.`;
            }
            if(candidate.safetyRatings && candidate.safetyRatings.some(rating => rating.blocked)) {
                detail += ` Content may have been blocked due to safety ratings.`;
            }
        }
        if (response.promptFeedback && response.promptFeedback.blockReason) {
            detail += ` Block reason: ${response.promptFeedback.blockReason} (${response.promptFeedback.blockReasonMessage || 'N/A'}).`;
        }
        throw new Error(`Gemini API Error: ${detail}`);
    }
    return text;
};


export const generateInitialUi = async (
  base64ImageData: string | null,
  mimeType: string | null,
  initialInstructions: string,
  techOptions: TechStackOptions
): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API client is not initialized. API Key might be missing.");
  }

  const systemInstruction = getGenerationPrompt(initialInstructions, !!base64ImageData, techOptions);
  
  const parts: Part[] = [];
  if (base64ImageData && mimeType) {
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64ImageData,
      },
    });
  }
  // Add a text part to accompany the system instruction, even if it's minimal,
  // as models often expect content parts.
  parts.push({ text: initialInstructions || "Generate UI based on the system instruction and provided image (if any)." });


  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: parts }, 
      config: {
        systemInstruction: systemInstruction,
        // temperature: 0.5 // Adjust as needed for creativity vs. predictability
      }
    });
    return handleApiResponse(response);
  } catch (error) {
    console.error("Error generating initial UI with Gemini:", error);
    if (error instanceof Error) {
      throw new Error(`Gemini API request failed: ${error.message}`);
    }
    throw new Error("Gemini API request failed with an unknown error.");
  }
};

export const modifyUiWithPrompt = async (
  currentHtmlOrCode: string,
  modificationInstruction: string,
  techOptions: TechStackOptions
): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API client is not initialized. API Key might be missing.");
  }

  const systemInstruction = getModificationPrompt(currentHtmlOrCode, modificationInstruction, techOptions);

  // The main context (current HTML, instruction) is now part of the system prompt.
  // We can send a minimal content part.
  const contentParts: Part[] = [
    {text: `Modify the provided UI code based on the instruction: "${modificationInstruction}". The current code and detailed tech stack requirements are in the system instruction.`}
  ];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: contentParts },
      config: {
        systemInstruction: systemInstruction,
        // temperature: 0.3, 
      }
    });
    return handleApiResponse(response);
  } catch (error) {
    console.error("Error modifying UI with Gemini:", error);
    if (error instanceof Error) {
      throw new Error(`Gemini API request failed: ${error.message}`);
    }
    throw new Error("Gemini API request failed with an unknown error.");
  }
};

export const generateLinkedPage = async (
  previousPageHtmlOrCode: string,
  targetPath: string,
  techOptions: TechStackOptions
): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API client is not initialized. API Key might be missing.");
  }

  const systemInstruction = getLinkedPageGenerationPrompt(previousPageHtmlOrCode, targetPath, techOptions);
  
  const contentParts: Part[] = [
    {text: `Generate a new page for path "${targetPath}" consistent with the style and tech stack of the previous page. Context is in system instruction.`}
  ];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts: contentParts },
      config: {
        systemInstruction: systemInstruction,
        // temperature: 0.7, 
      }
    });
    return handleApiResponse(response);
  } catch (error) {
    console.error(`Error generating linked page for path "${targetPath}" with Gemini:`, error);
    if (error instanceof Error) {
      throw new Error(`Gemini API request for linked page failed: ${error.message}`);
    }
    throw new Error("Gemini API request for linked page failed with an unknown error.");
  }
};
