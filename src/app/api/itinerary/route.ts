import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { itineraryRequestSchema, parseRequestBody } from "../_lib/request";
import { invalidAiResponse, itineraryResponseSchema, parseAiJson } from "../_lib/ai-response";

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, itineraryRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { city, days, budget, interests, level } = parsed.data;

  const prompt = `Travel planner: Generate a ${days}-day itinerary for ${city}.
Budget: ${level} (~$${budget}/day). Interests: ${interests.join(', ')}.
CRITICAL: Return ONLY valid compact JSON. No markdown. Keep ALL strings SHORT (max 80 chars).

{"city":"${city}","days":${days},"totalEstimated":0,"weatherAdvice":"Short tip under 60 chars","itinerary":[{"day":1,"title":"Short title","theme":"Theme","activities":[{"time":"09:00","place":"Name","description":"One short sentence.","duration":"2h","cost":0,"category":"Museum","tip":"Short tip.","lat":0.0,"lng":0.0}],"budgetBreakdown":{"food":0,"transport":0,"activities":0,"total":0}}]}

Rules:
- Exactly ${days} days in itinerary array
- Exactly 4 activities per day
- ALL strings under 80 characters
- Real GPS coordinates for ${city}
- All costs as integers in USD`;

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      reasoning_effort: "low",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 6000,
      temperature: 0.3,
    });

    const result = parseAiJson(completion.choices[0].message.content, itineraryResponseSchema);
    if (!result.success || result.data.days !== days || result.data.itinerary.length !== days) return invalidAiResponse();
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
