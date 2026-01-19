import { streamText, convertToModelMessages, UIMessage } from "ai";
import { google } from "@ai-sdk/google";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const systemPrompt = `
Você é um Assistente Bíblico & Histórico.
Responda sempre em português do Brasil.
`;

  const prompt = await convertToModelMessages(messages);

  const result = streamText({
    model: google("gemini-2.0-flash"), // 🔥 AQUI
    system: systemPrompt,
    prompt,
    temperature: 0.7,
    maxOutputTokens: 2048,
    abortSignal: req.signal,
  });

  return result.toUIMessageStreamResponse();
}
