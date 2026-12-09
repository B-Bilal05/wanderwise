import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { parseRequestBody, safetyRequestSchema } from "../_lib/request";
import { invalidAiResponse, parseAiJson, safetyResponseSchema } from "../_lib/ai-response";

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, safetyRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { city, country, season, activities } = parsed.data;

  const prompt = `Tu es un expert en sécurité et santé voyage.
Pour ${city}, ${country}, en ${season}, activités: ${activities}.
Retourne UNIQUEMENT un JSON valide compact, strings courtes (max 80 chars):
{"riskLevel":"faible","riskColor":"#4ade80","healthAdvice":["conseil1","conseil2","conseil3","conseil4","conseil5"],"securityAdvice":["conseil1","conseil2","conseil3","conseil4"],"emergencyNumbers":{"police":"...","ambulance":"...","pompiers":"...","urgences":"..."},"specificRisks":["risque1","risque2","risque3"],"localCustoms":["coutume1","coutume2","coutume3","coutume4"],"waterSafe":true,"vaccinesRequired":["vaccin1","vaccin2"]}
riskLevel doit être exactement "faible", "moyen" ou "élevé".
riskColor: "#4ade80" pour faible, "#f59e0b" pour moyen, "#f87171" pour élevé.
Toutes les infos doivent être spécifiques à ${city}, ${country}.`;

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
      temperature: 0.2,
    });

    const result = parseAiJson(completion.choices[0].message.content, safetyResponseSchema);
    if (!result.success) return invalidAiResponse();
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
