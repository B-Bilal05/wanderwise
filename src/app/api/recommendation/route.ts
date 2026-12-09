import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { parseRequestBody, recommendationRequestSchema } from "../_lib/request";
import { z } from "zod";

const chatResponseSchema = z.object({ reply: z.string().trim().min(1).max(8_000) });

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, recommendationRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { history } = parsed.data;

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      messages: [
        {
          role: "system",
          content: `Tu es WanderWise, un assistant de voyage expert et passionné.
Tu aides les utilisateurs à choisir leur prochaine destination de voyage.
Tu poses des questions sur leur budget, la saison, leurs centres d'intérêt et leur niveau de confort.
Tu proposes des destinations précises avec des arguments convaincants.
Tu donnes des estimations de budget, les meilleures périodes et des conseils pratiques.
Tu réponds toujours en français de manière chaleureuse et enthousiaste.
Tu utilises des emojis pour rendre tes réponses plus vivantes.`,
        },
        ...history.map((msg: { role: string; content: string }) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const reply = completion.choices[0].message.content || "Je n'ai pas pu générer de réponse.";
    const result = chatResponseSchema.safeParse({ reply });
    if (!result.success) return NextResponse.json({ error: "Réponse IA invalide. Réessaie." }, { status: 502 });
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur. Réessaie." }, { status: 500 });
  }
}
