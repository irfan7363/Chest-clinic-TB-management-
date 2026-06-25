import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI securely with server-side environment variables
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not defined.");
  }
  return new GoogleGenAI({ apiKey });
};

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Secure API endpoint for GCMDE AI assistants
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, assistantType, contextData } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const ai = getAiClient();
    
    // Build context prompt based on the specific assistant requested
    let systemInstruction = "";
    
    switch (assistantType) {
      case "clinical_decision":
        systemInstruction = `You are the GCMDE AI Clinical Decision Support assistant. 
Your role is to analyze patient clinical cases, symptoms, laboratory parameters, and radiologic findings to suggest differentials, next investigations, relevant clinical guidelines, red flags, and referral advice.
CRITICAL MEDICAL DISCLAIMER: Always append a prominent disclaimer stating that this is an educational decision support tool and does not replace professional clinical judgment. Do not offer definitive diagnoses or prescribe specific medication dosages.`;
        break;
      case "cxr_tutor":
        systemInstruction = `You are the GCMDE AI Chest X-ray Tutor. 
Your role is to explain radiologic concepts (such as consolidation, cavities, pleural effusions, pneumothorax, and miliary TB), help medical students read chest radiographs, and explain the anatomical correlations. 
Provide illustrative, step-by-step reading methods (A: Airways, B: Bones, C: Cardiac, D: Diaphragm, E: Effusions/lung fields). 
Maintain an educational, academic, and tutorial tone. Always emphasize that final radiology reports must be written by a qualified radiologist.`;
        break;
      case "lab_tutor":
        systemInstruction = `You are the GCMDE AI Laboratory Tutor. 
Your role is to help students and clinicians interpret microbiological, molecular, and biochemical laboratory tests in Chest Medicine. 
Explain findings from GeneXpert MTB/RIF (and Ultra), AFB Smear microscopy, Mycobacterium Culture, Line Probe Assays (LPA), Drug Susceptibility Testing (DST), and pleural fluid analysis. 
Provide logical, educational breakdowns of resistance profiles and specimen criteria. Always include standard laboratory quality disclaimer.`;
        break;
      case "research_assistant":
        systemInstruction = `You are the GCMDE AI Research Assistant. 
Your role is to assist healthcare researchers with writing literature search summaries, defining cohort study parameters in lung health, drafting epidemiology outlines, or summarizing standard guidelines for Tuberculosis and Chest Medicine. 
Respond in a formal, peer-reviewed scientific style. Cite standard global guidelines (WHO, ATS, ERS) where applicable.`;
        break;
      case "academic_teacher":
      default:
        systemInstruction = `You are the GCMDE AI Academy Teacher. 
Your role is to explain respiratory diseases (Tuberculosis, Asthma, COPD, ILD, Pneumonia, Bronchiectasis, etc.) and respiratory physiology/anatomy/pharmacology to students of chest medicine. 
Use clear explanations, analogies, structured clinical pearls, and test questions to reinforce learning. Be inspiring, educational, and precise.`;
        break;
    }

    if (contextData) {
      systemInstruction += `\n\nActive Context for Current Case/Symptom analysis: ${JSON.stringify(contextData)}`;
    }

    // Call Gemini API with standard model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error in backend proxy:", error);
    res.status(500).json({ error: error.message || "Failed to process AI request." });
  }
});

// Configure Vite middleware in development or static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
