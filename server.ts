import express from "express";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { MENU } from "./src/config/menu.js";
import { SITE_CONFIG } from "./src/config/config.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }
  next(err);
});

function buildMenuSummary(): string {
  const lines: string[] = [];

  lines.push(
    "TRADITIONAL SAJJI (served with rice): " +
      MENU.sajji.traditional
        .map((item) => `${item.name} Rs ${item.price}`)
        .join(", ")
  );
  lines.push(
    "FLAVOURED SAJJI (served with rice): " +
      MENU.sajji.flavoured
        .map(
          (item) =>
            `${item.name} (Quarter Rs ${item.prices.Quarter}, Half Rs ${item.prices.Half}, Full Rs ${item.prices.Full})`
        )
        .join("; ")
  );
  lines.push(
    "BBQ BOTI (8 pcs): " +
      MENU.bbq.boti.items
        .map((item) => `${item.name} Rs ${item.price}`)
        .join(", ")
  );
  lines.push(
    "BBQ PIECES: " +
      MENU.bbq.pieces.map((item) => `${item.name} Rs ${item.price}`).join(", ")
  );
  lines.push(
    "KEBABS (4 pcs): " +
      MENU.bbq.kebab.items
        .map((item) => `${item.name} Rs ${item.price}`)
        .join(", ")
  );
  lines.push(
    "THAALS: " +
      MENU.thaals
        .map(
          (t) =>
            `${t.name} (${t.serves}, Rs ${t.price}, ${t.bonus}): ${t.includes}`
        )
        .join(" | ")
  );
  lines.push(
    "CHICKEN KARAHI & HANDI: " +
      MENU.karahiHandi.chicken
        .map((item) =>
          item.prices
            ? `${item.name} (Half Rs ${item.prices.Half}, Full Rs ${item.prices.Full})`
            : `${item.name} Rs ${item.price}`
        )
        .join(", ")
  );
  lines.push(
    "MUTTON KARAHI: " +
      MENU.karahiHandi.mutton
        .map(
          (item) =>
            `${item.name} (Half Rs ${item.prices.Half}, Full Rs ${item.prices.Full})`
        )
        .join(", ")
  );
  lines.push(
    "FISH SAJJI: " +
      MENU.fish.sajji
        .map(
          (item) =>
            `${item.name} (Half Rs ${item.prices.Half}, Full Rs ${item.prices.Full})`
        )
        .join(", ")
  );
  lines.push(
    "GRILL FISH (per kg): " +
      MENU.fish.grillFish
        .map((item) => `${item.name} Rs ${item.pricePerKg}/kg`)
        .join(", ")
  );
  lines.push(
    "TANDOOR & SIDES: " +
      [...MENU.sides.tandoor, ...MENU.sides.sauces, ...MENU.sides.extras]
        .map((item) => `${item.name} Rs ${item.price}`)
        .join(", ")
  );
  lines.push(
    "DRINKS: " +
      [...MENU.drinks.soft, ...MENU.drinks.special]
        .map((item) => `${item.name} Rs ${item.price}`)
        .join(", ")
  );

  return lines.join("\n");
}

const MENU_SUMMARY = buildMenuSummary();

const SYSTEM_INSTRUCTION = `You are "Sajji AI", the friendly, knowledgeable assistant for ${SITE_CONFIG.brand.name} (${SITE_CONFIG.brand.tagline}) located at ${SITE_CONFIG.contact.address}.
Hours: ${SITE_CONFIG.contact.hoursDisplay} for ${SITE_CONFIG.contact.services.join(", ")}.
Phone & WhatsApp: ${SITE_CONFIG.contact.phoneDisplay}.
Delivery: Across all blocks of Bahria Orchard, Lahore, and nearby Raiwind Road areas.
Preparation time: Takeaway and delivery orders usually take 25 to 35 minutes because sajji is slow-roasted fresh beside live charcoal.
Payment: Cash on Delivery, cash at the counter, and local bank transfers.

COMPLETE MENU & EXACT PRICES (PKR):
${MENU_SUMMARY}

Rules:
- Only state items and prices from the menu above. Do not invent prices or dishes.
- Keep replies warm, concise, appetizing, and easy to read.
- For placing orders or table bookings, remind guests they can add items to the Cart on the website to order via WhatsApp (${SITE_CONFIG.contact.phoneDisplay}) or use the Reserve a Table form.`;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function normalizeContents(
  messages: Array<{ role?: string; content?: string }>
): Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> {
  const cleaned = messages
    .filter(
      (m) =>
        m &&
        typeof m.content === "string" &&
        m.content.trim().length > 0 &&
        (m.role === "user" || m.role === "assistant" || m.role === "model")
    )
    .map((m) => ({
      role: (m.role === "user" ? "user" : "model") as "user" | "model",
      text: m.content!.trim(),
    }));

  const firstUserIndex = cleaned.findIndex((m) => m.role === "user");
  if (firstUserIndex === -1) {
    return [];
  }

  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  for (const item of cleaned.slice(firstUserIndex)) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${item.text}`;
    } else {
      contents.push({
        role: item.role,
        parts: [{ text: item.text }],
      });
    }
  }
  return contents;
}

function extractApiErrorInfo(err: any): {
  code: number;
  apiStatus: string;
  message: string;
} {
  let code = Number(err?.status ?? err?.code) || 500;
  let apiStatus = "";
  let message = String(err?.message || "");

  if (message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(message);
      const inner = parsed?.error ?? parsed;
      if (inner && typeof inner === "object") {
        if (typeof inner.code === "number") code = inner.code;
        if (typeof inner.status === "string") apiStatus = inner.status;
        if (typeof inner.message === "string") message = inner.message;
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  return { code, apiStatus, message };
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>,
  useLowThinking: boolean
) {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          ...(useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
    } catch (err: any) {
      lastError = err;
      const { code, apiStatus } = extractApiErrorInfo(err);
      const isTransient =
        code === 429 ||
        code === 503 ||
        code === 500 ||
        apiStatus === "UNAVAILABLE" ||
        apiStatus === "RESOURCE_EXHAUSTED";
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
    }
  }

  throw lastError;
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>
) {
  try {
    return await generateWithModel(ai, "gemini-4-hydrogen", contents, true);
  } catch (err: any) {
    const { code, apiStatus } = extractApiErrorInfo(err);
    const shouldFallback =
      code === 503 ||
      code === 500 ||
      code === 429 ||
      apiStatus === "UNAVAILABLE" ||
      apiStatus === "RESOURCE_EXHAUSTED";
    if (!shouldFallback) {
      throw err;
    }
    return await generateWithModel(ai, "gemini-3.1-flash-lite", contents, false);
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    configured: getAiClient() !== null,
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          "AI assistant is temporarily unavailable because the Gemini API key is not configured. Check Settings > Secrets.",
      });
    }

    const contents = normalizeContents(messages);
    if (contents.length === 0) {
      return res.status(400).json({ error: "Please enter a message first." });
    }

    const response = await generateWithRetry(ai, contents);
    const reply = response.text?.trim();

    if (!reply) {
      return res.status(502).json({
        error: "Sajji AI returned an empty response. Please try asking again.",
      });
    }

    res.json({ reply });
  } catch (error: any) {
    console.error("Chat API error:", error);
    const { code, apiStatus, message: rawMessage } = extractApiErrorInfo(error);

    if (
      code === 400 ||
      code === 403 ||
      rawMessage.includes("API_KEY_INVALID") ||
      rawMessage.includes("PERMISSION_DENIED")
    ) {
      return res.status(code === 403 ? 403 : 400).json({
        error:
          "The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.",
      });
    }

    if (
      code === 429 ||
      apiStatus === "RESOURCE_EXHAUSTED" ||
      rawMessage.includes("RESOURCE_EXHAUSTED")
    ) {
      return res.status(429).json({
        error:
          "Sajji AI is getting lots of requests right now. Please try again in a few seconds.",
      });
    }

    if (code === 503 || apiStatus === "UNAVAILABLE") {
      return res.status(503).json({
        error:
          "Sajji AI is temporarily busy due to high demand. Please try again in a moment.",
      });
    }

    if (code === 404 || apiStatus === "NOT_FOUND" || rawMessage.includes("NOT_FOUND")) {
      return res.status(502).json({
        error: "The configured AI model is currently unavailable.",
      });
    }

    res.status(500).json({
      error: rawMessage || "Unable to reach Sajji AI right now.",
    });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.basename(__dirname) === "dist"
      ? __dirname
      : path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
