
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeVideo = async (base64Video: string, mimeType: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Analiza este video para optimización en redes sociales (estilo TikTok/Reels/Shorts). 
    Proporciona un diagnóstico basado en:
    1. Densidad de Texto: ¿Hay demasiado texto? ¿Es legible? ¿Tapará elementos de la interfaz de la app?
    2. Hook (Gancho): ¿Los primeros 3 segundos captan la atención? ¿De qué trata el gancho?
    3. Mejoras: Pasos accionables y concretos para mejorar el video.
    
    TODA LA RESPUESTA DEBE ESTAR EN ESPAÑOL.
    La respuesta debe ser un objeto JSON válido.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64Video,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          textDensityScore: { type: Type.NUMBER, description: "Puntuación de 1 a 10 para la legibilidad y cantidad de texto" },
          textDensityFeedback: { type: Type.STRING, description: "Feedback detallado sobre el texto en español" },
          hookScore: { type: Type.NUMBER, description: "Puntuación de 1 a 10 para los primeros 3 segundos del video" },
          hookPresence: { type: Type.BOOLEAN },
          hookDescription: { type: Type.STRING, description: "Análisis del gancho en español" },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Lista de mejoras en español"
          },
          overallRecommendation: { type: Type.STRING, description: "Recomendación general final en español" },
          engagementTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Consejos de interacción en español"
          },
        },
        required: ["textDensityScore", "textDensityFeedback", "hookScore", "hookPresence", "hookDescription", "improvements", "overallRecommendation", "engagementTips"],
      },
    },
  });

  if (!response.text) {
    throw new Error("No hubo respuesta de la IA");
  }

  return JSON.parse(response.text.trim());
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result?.toString().split(',')[1];
      if (base64) resolve(base64);
      else reject(new Error("Error al convertir el archivo a base64"));
    };
    reader.onerror = error => reject(error);
  });
};
