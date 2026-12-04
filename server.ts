import express from "express";
import { GoogleGenAI } from "@google/genai";
import viteExpress from "vite-express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const systemInstruction = `You are "Sajji AI", the friendly, knowledgeable AI assistant for Khabbi Sajji restaurant located at 18 – Central Block, Bahria Orchard, Lahore.
We are open daily from 2:00 PM to 2:00 AM for dine-in, takeaway, and delivery.
Our phone and WhatsApp is 0325-8848373.
We specialize in slow-roasted authentic Balochi Sajji (Traditional, Peri Peri, Chipotle), succulent BBQ (Tikka, Malai Boti, Kasturi Boti, Hyderabadi Boti, Niblets, Chicken & Beef Kebabs), massive Thaals (Mini, 3 Ki Yarri, Char Yar, Khandani, Grand Mehfil), Karahi & Handi (Lahori, Makhni, Achari, Ginger, Mughlai, Kabab Masala, Tawa Chicken, Mutton Karahi, Mutton Shinwari), Fish Sajji & Grill Fish, and fresh Tandoor items, drinks, and desserts.
Help customers with menu recommendations, pricing, reservations, opening hours, block delivery in Bahria Orchard, or general questions about Khabbi Sajji. Keep replies warm, appetizing, concise, and helpful.`;

    // Convert message history into contents for generateContent
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({ reply: response.text || "Sorry, I couldn't process that right now. Feel free to WhatsApp us at 0325-8848373!" });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

const port = 3000;
viteExpress.listen(app, port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
