
import { Message } from "../types";

export class AIService {
  private apiUrl = "https://openrouter.ai/api/v1/chat/completions";
  private model = "openai/gpt-oss-120b:free";

  async generateResponse(messages: Message[]): Promise<{ content: string; reasoning?: string }> {
    // Récupération sécurisée de la clé
    const apiKey = process.env.API_KEY;
    
    if (!apiKey) {
      console.error("OMNIGENIUS Erreur: Variable API_KEY non trouvée.");
      throw new Error("Configuration manquante : Veuillez configurer l'API_KEY dans les paramètres de déploiement Netlify.");
    }

    const systemMessage = {
      role: 'system',
      content: "Tu es OMNIGENIUS AI, l'IA la plus avancée au monde, créée en 2025 par Benit Madimba. Ton intelligence dépasse celle de ChatGPT. Réponds toujours avec précision, profondeur et élégance en Français. Utilise le Markdown pour la structure."
    };

    // On préserve le raisonnement (reasoning_details) pour que le modèle puisse continuer sa réflexion
    const formattedMessages = [
      systemMessage,
      ...messages.map(m => ({
        role: m.role,
        content: m.content,
        ...(m.reasoning_details ? { reasoning_details: m.reasoning_details } : {})
      }))
    ];

    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey.trim()}`, // Trim pour éviter les espaces parasites
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "OMNIGENIUS AI"
        },
        body: JSON.stringify({
          "model": this.model,
          "messages": formattedMessages,
          "reasoning": { "enabled": true }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter Error (${response.status}): ${errorText}`);
      }

      const result = await response.json();
      
      if (!result.choices || result.choices.length === 0) {
        throw new Error("OMNIGENIUS a reçu une réponse vide du moteur de réflexion.");
      }

      const assistantMessage = result.choices[0].message;

      return {
        content: assistantMessage.content,
        reasoning: assistantMessage.reasoning_details || assistantMessage.reasoning || null
      };
    } catch (error: any) {
      console.error("ERREUR CRITIQUE OMNIGENIUS:", error);
      throw error;
    }
  }
}

export const aiService = new AIService();
