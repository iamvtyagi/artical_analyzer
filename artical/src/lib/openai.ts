import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;
const baseURL = process.env.OPENAI_BASE_URL;

let openai: OpenAI | null = null;

if (apiKey && apiKey !== "mock_key_for_testing" && apiKey.trim().length > 0) {
  openai = new OpenAI({ 
    apiKey,
    ...(baseURL ? { baseURL } : {})
  });
}

export async function generateArticleSummary(content: string): Promise<string> {
  if (!openai) {
    console.warn("OPENAI_API_KEY is not configured. Returning fallback mock summary.");
    return `[Mock AI Summary] This is a mock summary of the article since no OPENAI_API_KEY is configured. The article discusses: "${content.slice(0, 100)}...". For real summaries, configure your OPENAI_API_KEY environment variable.`;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful assistant that summarizes articles in less than 150 words.",
        },
        {
          role: "user",
          content: `Summarize the following article:\n\n${content}`,
        },
      ],
    });

    const text = response.choices[0]?.message?.content || "";
    return text.trim();
  } catch (err: any) {
    console.error("OpenAI API call failed:", err);
    throw new Error(`OpenAI API Failure: ${err.message || err}`);
  }
}
