import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI client if key exists
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn('Gemini AI initialization warning:', e);
    }
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Multilingual & Intelligent AI Search API Route
  app.post('/api/ai-search', async (req, res) => {
    const { query, district } = req.body || {};

    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.json({
        originalQuery: query || '',
        expandedKeywords: [],
        translatedQuery: '',
        detectedCategory: null,
        medicalSynonyms: [],
        correctedQuery: ''
      });
    }

    const cleanQuery = query.trim();

    if (ai && process.env.GEMINI_API_KEY) {
      try {
        const prompt = `You are an AI search assistant for "Local Connect", a hyper-local district marketplace in India (specifically Karnataka districts like Koppal, Gangavathi, Hospet, Raichur).
Analyze the user's search query: "${cleanQuery}".
Task:
1. Translate any Kannada / local language search query (in Kannada script or Hinglish/Kanglish Latin script) into English.
2. Fix typos or spelling mistakes (e.g. "Crosin" -> "Crocin", "paracetimol" -> "paracetamol", "samsung chargr" -> "Samsung charger").
3. Generate medical, brand, or general synonyms (e.g., if user searches "Crocin", generate "Paracetamol", "Dolo 650", "fever tablet", "painkiller"; if "mobile charger", generate "adapter", "type-c", "fast charger").
4. Identify the best product category (e.g., 'Groceries & Kirana', 'Electronics & Mobiles', 'Pharmacy & Medical', 'Clothing & Fashion', 'Hardware & Building', 'Fruits & Vegetables', 'Services & Repairs').
5. Return ONLY a valid JSON object strictly matching this schema:
{
  "correctedQuery": "clean corrected query in English",
  "translatedQuery": "English translation if originally Kannada",
  "detectedCategory": "matched category or null",
  "expandedKeywords": ["array", "of", "relevant", "search", "keywords"],
  "medicalSynonyms": ["synonyms", "brand names", "generic names"]
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const textResult = response.text;
        if (textResult) {
          const parsed = JSON.parse(textResult);
          return res.json({
            originalQuery: cleanQuery,
            correctedQuery: parsed.correctedQuery || cleanQuery,
            translatedQuery: parsed.translatedQuery || cleanQuery,
            detectedCategory: parsed.detectedCategory || null,
            expandedKeywords: Array.isArray(parsed.expandedKeywords) ? parsed.expandedKeywords : [cleanQuery],
            medicalSynonyms: Array.isArray(parsed.medicalSynonyms) ? parsed.medicalSynonyms : []
          });
        }
      } catch (err) {
        console.error('Gemini AI Search API Error:', err);
      }
    }

    // Smart Local Fallback if AI key not configured or fails
    const lower = cleanQuery.toLowerCase();
    const synonymsMap: Record<string, string[]> = {
      crocin: ['paracetamol', 'dolo 650', 'fever', 'tablet', 'painkiller'],
      dolo: ['paracetamol', 'crocin', 'fever', 'tablet'],
      fever: ['dolo 650', 'crocin', 'paracetamol', 'thermometer'],
      mobile: ['smartphone', 'charger', 'cover', 'tempered glass', 'earphones'],
      rice: ['sona masoori', 'basmati', 'paddy', 'grain', 'kirana'],
      milk: ['dairy', 'curd', 'paneer', 'butter', 'nandini']
    };

    let matchedKeywords: string[] = [cleanQuery];
    Object.keys(synonymsMap).forEach((k) => {
      if (lower.includes(k)) {
        matchedKeywords.push(...synonymsMap[k]);
      }
    });

    return res.json({
      originalQuery: cleanQuery,
      correctedQuery: cleanQuery,
      translatedQuery: cleanQuery,
      detectedCategory: lower.includes('crocin') || lower.includes('dolo') || lower.includes('medicine') ? 'Pharmacy & Medical' : null,
      expandedKeywords: Array.from(new Set(matchedKeywords)),
      medicalSynonyms: lower.includes('crocin') || lower.includes('dolo') ? ['Paracetamol', 'Dolo 650', 'Fever Medicine'] : []
    });
  });

  // Vite development middleware or production static server
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Local Connect Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
