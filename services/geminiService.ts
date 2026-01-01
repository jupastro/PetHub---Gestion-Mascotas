
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";

const getGeminiClient = () => {
  if (!process.env.API_KEY) {
    console.error('API_KEY is not defined. Please set it in your environment variables.');
    throw new Error('Gemini API_KEY is not configured.');
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

let chatInstance: Chat | null = null;

export const initializeChat = async (systemInstruction: string) => {
  const ai = getGeminiClient();
  chatInstance = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: systemInstruction,
    },
  });
  console.log('Gemini chat initialized.');
};

export const sendMessageToGemini = async (
  message: string,
  onNewChunk: (chunk: string) => void,
  onError: (error: Error) => void
) => {
  if (!chatInstance) {
    await initializeChat("You are a helpful assistant for pet owners, providing advice on pet health, nutrition, activity, and well-being. Keep your responses concise and informative.");
  }

  try {
    const streamResponse = await chatInstance?.sendMessageStream({ message: message });
    if (streamResponse) {
      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          onNewChunk(c.text);
        }
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error sending message to Gemini:', error);
      onError(error);
    } else {
      console.error('Unknown error sending message to Gemini:', error);
      onError(new Error('An unknown error occurred with the Gemini API.'));
    }
  }
};

export const getBreedHealthTips = async (breed: string, species: string): Promise<string> => {
  try {
    const ai = getGeminiClient();
    const prompt = `Como experto veterinario, investiga y resume los problemas de salud hereditarios o comunes más importantes para un ${species} de raza "${breed}". 
    Proporciona 3 a 5 consejos de salud específicos, prácticos y preventivos para el dueño. 
    Responde en español, de forma muy concisa, usando viñetas claras. No incluyas introducciones largas.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No se pudieron obtener consejos específicos para esta raza en este momento.";
  } catch (error) {
    console.error("Error fetching breed health tips:", error);
    return "Ocurrió un error al consultar la información de salud de la raza.";
  }
};

/**
 * Generates a comprehensive evolution report for the pet.
 */
export const generateEvolutionReport = async (petData: any, healthHistory: any[], nutritionLogs: any[], activityLogs: any[]): Promise<string> => {
  try {
    const ai = getGeminiClient();
    
    const context = {
      pet: petData,
      health: healthHistory.map(h => ({ date: h.date, type: h.type, desc: h.description, details: h.details })),
      nutrition: nutritionLogs.slice(-10).map(n => ({ date: n.date, calories: n.totalCalories })),
      activity: activityLogs.slice(-10).map(a => ({ date: a.date, km: a.distanceKm }))
    };

    const prompt = `Genera un INFORME PROFESIONAL DE EVOLUCIÓN VETERINARIA para la siguiente mascota:
    ${JSON.stringify(context)}
    
    El informe debe estar en ESPAÑOL y estructurado de la siguiente manera:
    1. RESUMEN EJECUTIVO: Estado general actual.
    2. EVOLUCIÓN CLÍNICA: Análisis del historial de enfermedades, vacunas y visitas al veterinario. Menciona tendencias de peso si hay datos.
    3. ANÁLISIS DE ESTILO DE VIDA: Comenta sobre la nutrición y nivel de actividad reciente.
    4. RECOMENDACIONES PROACTIVAS: Consejos específicos para mejorar su bienestar a largo plazo.
    
    Usa un tono profesional pero cercano. Usa Markdown para el formato (negritas, listas, etc.). Evita introducciones innecesarias.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Use pro for better synthesis
      contents: prompt,
    });

    return response.text || "No se pudo generar el informe en este momento.";
  } catch (error) {
    console.error("Error generating report:", error);
    return "Ocurrió un error al procesar el informe de evolución.";
  }
};
