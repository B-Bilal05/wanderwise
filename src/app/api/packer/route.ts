import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { packerRequestSchema, parseRequestBody } from "../_lib/request";
import { invalidAiResponse, packerResponseSchema, parseAiJson } from "../_lib/ai-response";

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, packerRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { city, country, days, weather, temp, season, activities, budgetLevel, gender } = parsed.data;

  const prompt = `Tu es un expert en préparation de voyage.
Destination : ${city} (${country}), saison : ${season}, météo : ${weather}, température : ${temp}°C.
Durée : ${days} jours. Activités : ${activities}. Niveau : ${budgetLevel}. Genre : ${gender}.

Retourne UNIQUEMENT un JSON valide compact, strings courtes:
{"categories":[{"name":"Vêtements","icon":"👕","items":["item1","item2"]},{"name":"Toilette","icon":"🧴","items":[]},{"name":"Électronique","icon":"🔌","items":[]},{"name":"Santé","icon":"💊","items":[]},{"name":"Documents","icon":"📄","items":[]},{"name":"Divers","icon":"🎒","items":[]}],"tips":["tip1","tip2","tip3"]}

Règles: 6-10 items par catégorie, items concrets et courts (max 30 chars), 3-4 tips utiles.`;

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2500,
      temperature: 0.3,
    });

    const result = parseAiJson(completion.choices[0].message.content, packerResponseSchema);
    if (!result.success) return invalidAiResponse();
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
