import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { parseRequestBody, translateRequestSchema } from "../_lib/request";
import { invalidAiResponse, parseAiJson, translationResponseSchema } from "../_lib/ai-response";

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, translateRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { data, targetLangName } = parsed.data;

  const prompt = `Translate the following travel data fields to ${targetLangName}.
Translate ONLY these text fields: overview, aiAdvice, visaInfo, bestSeason, safetyLevel, places descriptions, tips titles and texts.
Keep: city name, country name, flag, currency, numbers, GPS coordinates, category names UNCHANGED.
Return ONLY raw JSON with the exact same structure, no markdown.

Data to translate:
${JSON.stringify(data)}`;

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 3000,
      temperature: 0.1,
    });
    const result = parseAiJson(completion.choices[0].message.content, translationResponseSchema);
    if (!result.success) return invalidAiResponse();
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
