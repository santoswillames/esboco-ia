import { streamText } from "ai";
import { google } from "@ai-sdk/google";

export const maxDuration = 15;

export async function POST(req: Request) {
  const { text, enabled }: { text: string; enabled: boolean } =
    await req.json();

  if (!enabled || !text.trim()) {
    return new Response(null, { status: 204 });
  }

  const system = `
Você é um assistente que ajuda a completar esboços de mensagens bíblicas.
Continue o texto mantendo o mesmo tom, estilo e linguagem.
Não repita o que já foi escrito.
Não explique, apenas continue o texto.
`;

  const result = streamText({
    model: google("gemini-2.0-flash"),
    system,
    prompt: text,
    temperature: 0.6,
    maxOutputTokens: 150,
  });

  return result.toTextStreamResponse();
}
