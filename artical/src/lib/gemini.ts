import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;

if (apiKey && apiKey !== "mock_key_for_testing" && apiKey.trim().length > 0) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export async function generateArticleSummary(content: string): Promise<string> {
  if (!genAI) {
    console.warn("GEMINI_API_KEY is not configured. Returning fallback mock summary.");
    return `[Mock AI Summary] This is a mock summary of the article since no GEMINI_API_KEY is configured. The article discusses: "${content.slice(0, 100)}...". For real summaries, configure your GEMINI_API_KEY environment variable.`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
    const prompt = `Summarize the following article in less than 150 words:\n\n${content}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text.trim();
  } catch (err: any) {
    console.error("Gemini API call failed:", err);
    throw new Error(`Gemini API Failure: ${err.message || err}`);
  }
}
