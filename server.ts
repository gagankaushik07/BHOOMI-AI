import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const MODEL = "gemini-3-flash-preview";
const SYSTEM_INSTRUCTION =
  "You are BHOOMI AI, a specialized agricultural assistant. Provide accurate, practical advice on plant care, disease management, and sustainable farming. Be helpful, concise, and professional.";

function getAI() {
  const apiKey = process.env.BHOOMI_API_KEY || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key is not configured on the server.");
  }

  return new GoogleGenAI({ apiKey });
}

function cleanImageData(value: string) {
  return value.includes(",") ? value.split(",")[1] : value;
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  app.use(express.json({ limit: "12mb" }));

  // Basic in-memory rate limiting for AI endpoints.
  const requests = new Map<string, { count: number; resetAt: number }>();

  app.use("/api/ai", (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const current = requests.get(key);

    if (!current || now > current.resetAt) {
      requests.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }

    if (current.count >= 20) {
      return res.status(429).json({
        error: "Too many requests. Please try again in a minute.",
      });
    }

    current.count++;
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      env: process.env.NODE_ENV,
      distExists: fs.existsSync(path.join(process.cwd(), "dist")),
      time: new Date().toISOString(),
    });
  });

  // Plant disease detection.
  app.post("/api/ai/analyze-plant", async (req, res) => {
    try {
      const { base64Image, mimeType } = req.body;

      if (!isString(base64Image) || !isString(mimeType)) {
        return res.status(400).json({ error: "Valid image data and MIME type are required." });
      }

      const ai = getAI();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanImageData(base64Image),
                mimeType,
              },
            },
            {
              text: "Analyze this plant leaf image. Identify if it is healthy or diseased. If diseased, provide the disease name, confidence level (0-1), symptoms, causes, treatment, and prevention steps. If the image is not a plant leaf, identify it as 'Unknown' and set isHealthy to true with 0 confidence. Return JSON.",
            },
          ],
        },
        config: {
          systemInstruction: "You are an expert plant pathologist. Return a valid JSON object matching the requested schema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diseaseName: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
              causes: { type: Type.ARRAY, items: { type: Type.STRING } },
              treatment: { type: Type.ARRAY, items: { type: Type.STRING } },
              prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
              isHealthy: { type: Type.BOOLEAN },
            },
            required: [
              "diseaseName", "confidence", "symptoms", "causes",
              "treatment", "prevention", "isHealthy",
            ],
          },
        },
      });

      if (!response.text) {
        return res.status(502).json({ error: "No response from AI model." });
      }

      return res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Plant analysis failed:", error);
      return res.status(500).json({ error: "Plant analysis failed. Please try again." });
    }
  });

  // Crop recommendation.
  app.post("/api/ai/crop-recommendation", async (req, res) => {
    try {
      const { soilType, climate, location } = req.body;

      if (!isString(soilType) || !isString(climate)) {
        return res.status(400).json({ error: "Soil type and climate are required." });
      }

      const response = await getAI().models.generateContent({
        model: MODEL,
        contents: `Based on soil type '${soilType}', climate '${climate}'${isString(location) ? ` and location '${location}'` : ""}, recommend the best crop to grow. Provide the crop name, reason, best season, soil requirements, and water requirements in JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              crop: { type: Type.STRING },
              reason: { type: Type.STRING },
              season: { type: Type.STRING },
              soilType: { type: Type.STRING },
              waterRequirement: { type: Type.STRING },
            },
            required: ["crop", "reason", "season", "soilType", "waterRequirement"],
          },
        },
      });

      if (!response.text) {
        return res.status(502).json({ error: "No response from AI model." });
      }

      return res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Crop recommendation failed:", error);
      return res.status(500).json({ error: "Crop recommendation failed. Please try again." });
    }
  });

  // Fertilizer recommendation.
  app.post("/api/ai/fertilizer-recommendation", async (req, res) => {
    try {
      const { crop, growthStage, soilCondition } = req.body;

      if (!isString(crop) || !isString(growthStage) || !isString(soilCondition)) {
        return res.status(400).json({ error: "Crop, growth stage, and soil condition are required." });
      }

      const response = await getAI().models.generateContent({
        model: MODEL,
        contents: `For crop '${crop}' at growth stage '${growthStage}' with soil condition '${soilCondition}', recommend the best fertilizer. Provide the fertilizer name, dosage, application method, and frequency in JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fertilizer: { type: Type.STRING },
              dosage: { type: Type.STRING },
              applicationMethod: { type: Type.STRING },
              frequency: { type: Type.STRING },
            },
            required: ["fertilizer", "dosage", "applicationMethod", "frequency"],
          },
        },
      });

      if (!response.text) {
        return res.status(502).json({ error: "No response from AI model." });
      }

      return res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Fertilizer recommendation failed:", error);
      return res.status(500).json({ error: "Fertilizer recommendation failed. Please try again." });
    }
  });

  // Agricultural chat, including optional image input.
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, history, imageData } = req.body;

      if (!isString(message) && !imageData) {
        return res.status(400).json({ error: "A message or image is required." });
      }

      const chatHistory = Array.isArray(history)
        ? history
            .filter(
              (item: any) =>
                item &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.content === "string" &&
                item.content.trim()
            )
            .slice(-20)
            .map((item: any) => ({
              role: item.role === "assistant" ? "model" : "user",
              parts: [{ text: item.content }],
            }))
        : [];

      const ai = getAI();
      const chat = ai.chats.create({
        model: MODEL,
        history: chatHistory,
        config: { systemInstruction: SYSTEM_INSTRUCTION },
      });

      let response;

      if (imageData && isString(imageData.base64) && isString(imageData.mimeType)) {
        response = await chat.sendMessage({
          message: [
            {
              inlineData: {
                data: cleanImageData(imageData.base64),
                mimeType: imageData.mimeType,
              },
            },
            { text: message || "Analyze this plant image and tell me about it." },
          ],
        });
      } else {
        response = await chat.sendMessage({
          message: message || "Please analyze the uploaded plant image.",
        });
      }

      return res.json({ text: response.text || "" });
    } catch (error) {
      console.error("BHOOMI chat failed:", error);
      return res.status(500).json({ error: "Chat request failed. Please try again." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode");

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode");

    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));

    app.get("*", (_req, res) => {
      const indexPath = path.join(distPath, "index.html");

      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application Error: index.html not found. Please rebuild.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
});
