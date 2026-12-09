import { GROQ_MODEL } from "../_lib/model";
import { NextResponse } from "next/server";
import { groq } from "../_lib/groq";
import { destinationRequestSchema, parseRequestBody } from "../_lib/request";
import { destinationResponseSchema, invalidAiResponse, parseAiJson } from "../_lib/ai-response";

async function generate(prompt: string) {
  const completion = await groq.chat.completions.create({
    model: GROQ_MODEL,
    reasoning_effort: "low",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 2500,
    temperature: 0.4,
  });
  const result = parseAiJson(completion.choices[0].message.content, destinationResponseSchema);
  return result.success ? result.data : null;
}

type DestinationResult = NonNullable<Awaited<ReturnType<typeof generate>>>;

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX = 100;
const cache = new Map<string, { expires: number; data: DestinationResult }>();
const inflight = new Map<string, Promise<DestinationResult | null>>();

export async function POST(req: Request) {
  const parsed = await parseRequestBody(req, destinationRequestSchema);
  if ("response" in parsed) return parsed.response;
  const { destination, lang = "English" } = parsed.data;

  const prompt = `You are an expert travel writer. Write rich, detailed travel content in ${lang} for: "${destination}".
Return ONLY a valid JSON object. No markdown, no backticks, no trailing commas.

Content rules:
- overview: 4-5 sentences about atmosphere, history, culture, uniqueness.
- places descriptions: 2-3 sentences with history, what to see, practical tips.
- tips: 2-3 sentences each, concrete and actionable with specific details.
- aiAdvice: 4-5 sentences of insider tips with specific neighborhood names, restaurants, hidden gems.
- ALL text content must be written in ${lang}.

{
  "city": "city name",
  "country": "country name",
  "flag": "🇲🇦",
  "currency": "MAD (Dh)",
  "language": "Arabic, French",
  "timezone": "UTC+1",
  "bestSeason": "...",
  "overview": "...",
  "safetyLevel": "Safe / Generally Safe / Use Caution",
  "visaInfo": "...",
  "cityLat": 0.0,
  "cityLng": 0.0,
  "places": [
    {"name":"...","description":"...","category":"...","entryFee":"...","duration":"...","lat":0.0,"lng":0.0}
  ],
  "budget": {
    "budget": {"daily":0,"hotel":0,"food":0,"transport":0},
    "mid":    {"daily":0,"hotel":0,"food":0,"transport":0},
    "luxury": {"daily":0,"hotel":0,"food":0,"transport":0}
  },
  "tips": [
    {"type":"info","title":"...","text":"..."},
    {"type":"warn","title":"...","text":"..."},
    {"type":"ok","title":"...","text":"..."},
    {"type":"info","title":"...","text":"..."}
  ],
  "aiAdvice": "..."
}
5 places, 4 tips, all budget numbers as integers in USD. ALL content in ${lang}.`;

  const key = `${destination.trim().toLowerCase()}|${lang}`;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) {
    return NextResponse.json(hit.data, { headers: { "X-Cache": "HIT" } });
  }

  try {
    let pending = inflight.get(key);
    if (!pending) {
      pending = generate(prompt).finally(() => inflight.delete(key));
      inflight.set(key, pending);
    }
    const data = await pending;
    if (!data) return invalidAiResponse();

    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
    cache.set(key, { expires: Date.now() + CACHE_TTL_MS, data });
    return NextResponse.json(data);
  } catch (error) {
    const status = (error as { status?: number }).status;
    console.error("destination error:", status, (error as Error).message, (error as { cause?: unknown }).cause);
    if (status === 429) {
      const retryAfter = (error as { headers?: Headers }).headers?.get?.("retry-after") ?? "20";
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": retryAfter } },
      );
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
