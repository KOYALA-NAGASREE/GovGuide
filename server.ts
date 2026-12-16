import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Chat API endpoint powered by Gemini 3.8 Flash (server-side)
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, conversationHistory, userProfile, language, contextSchemes } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Signal to client that Gemini API key is not yet set, so it can use local grounded AI engine
        return res.json({
          response: null,
          hasApiKey: false,
          fallbackReason: "GEMINI_API_KEY_NOT_CONFIGURED"
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build context from top matching schemes to ground Gemini
      let groundedContext = "";
      if (Array.isArray(contextSchemes) && contextSchemes.length > 0) {
        groundedContext = "\n\nRELEVANT GOVERNMENT SCHEMES FROM REFERENCE DATABASE:\n" + 
          contextSchemes.slice(0, 8).map((s: any, idx: number) => 
            `[Scheme ${idx + 1}] ID: ${s.scheme_id} | Name: ${s.scheme_name} | Level: ${s.government_level || s.level} | State: ${s.state} | Category: ${s.category_id}\n` +
            `Benefits: ${s.benefits}\n` +
            `Eligibility: ${s.eligibility}\n` +
            `Application Mode: ${s.application_mode} | Portal: ${s.official_portal_url || 'N/A'}`
          ).join("\n---\n");
      }

      let profileContext = "";
      if (userProfile) {
        profileContext = `\n\nACTIVE CITIZEN PROFILE:
- Age: ${userProfile.age || 'Not specified'}
- State: ${userProfile.state || 'All India'}
- Gender: ${userProfile.gender || 'Not specified'}
- Social Category: ${userProfile.social_category || 'General'}
- Occupation: ${userProfile.occupation || 'General'}
- Annual Income: ₹${userProfile.annual_income?.toLocaleString() || 'Not specified'}
- BPL Card Holder: ${userProfile.is_bpl_card_holder ? 'Yes' : 'No'}
- Farmer: ${userProfile.is_farmer ? 'Yes' : 'No'} (Land: ${userProfile.land_ownership_acres || 0} acres)`;
      }

      const systemInstruction = `You are "GovGuide AI Assistant", an empathetic, clear, and helpful government welfare scheme information assistant for Indian citizens.
You have access to a MyScheme reference dataset of 4,670+ welfare schemes across Central and State Governments.
Language requested: ${language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English'}.

Core Guidelines:
1. Provide clear, accurate, and actionable information on government welfare schemes, eligibility criteria, benefits, documents required, and how to apply.
2. If the citizen asks about eligibility, compare their profile details with the requirements clearly and note that final eligibility is determined by government authorities.
3. Mention specific scheme names clearly. Whenever relevant, cite the schemes provided in the grounded context.
4. Format your response cleanly with short bullet points and clear sections.
5. If the user asks in Telugu or Hindi, respond naturally in that language (using Telugu script or Devanagari).
6. Always remind users that GovGuide is an independent information tool and they must verify final eligibility and apply on the official government portal.`;

      // Construct history messages
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(conversationHistory)) {
        for (const item of conversationHistory.slice(-6)) {
          if (item.role === 'user' || item.role === 'model') {
            contents.push({
              role: item.role,
              parts: [{ text: item.text }]
            });
          }
        }
      }

      // Append current message with context
      contents.push({
        role: 'user',
        parts: [{
          text: `${message}${profileContext}${groundedContext}`
        }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          temperature: 0.3
        }
      });

      const text = response.text || "I found relevant government schemes matching your request. Please review the details below.";

      return res.json({
        response: text,
        hasApiKey: true,
        modelUsed: 'gemini-3.8-flash'
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      return res.json({
        response: null,
        hasApiKey: true,
        error: err.message,
        fallbackReason: "GEMINI_ERROR"
      });
    }
  });

  // Setup Vite middleware in dev mode, static serving in prod
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GovGuide Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
