import { NextResponse } from "next/server";
import { z } from "zod";

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const MAX_RATE_LIMIT_BUCKETS = 5_000;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  wanderwiseRateLimitBuckets?: Map<string, RateLimitBucket>;
};

const rateLimitBuckets =
  globalForRateLimit.wanderwiseRateLimitBuckets ??
  (globalForRateLimit.wanderwiseRateLimitBuckets = new Map());

const shortText = (max: number) => z.string().trim().min(1).max(max);
const positiveInt = z.coerce.number().int().min(1);
const boundedDays = positiveInt.max(30);
const boundedBudget = z.coerce.number().finite().positive().max(1_000_000);

export const destinationRequestSchema = z.object({
  destination: shortText(100),
  lang: z.string().trim().min(2).max(40).optional(),
});

export const compareRequestSchema = z.object({
  city1: shortText(100),
  city2: shortText(100),
});

export const budgetRequestSchema = z.object({
  departure: shortText(100),
  destination: shortText(100),
  budget: boundedBudget,
  days: boundedDays,
  flightClass: z.enum(["Economy", "Business", "First Class"]),
  accommodation: z.enum(["Hostel", "Budget Hotel", "Mid-range Hotel", "Luxury Hotel", "Airbnb"]),
  foodStyle: z.enum(["Street food", "Local restaurants", "Mid-range", "Fine dining"]),
  transport: z.enum(["Walking", "Public transport", "Taxi/Uber", "Car rental"]),
});

export const itineraryRequestSchema = z.object({
  city: shortText(100),
  days: boundedDays,
  budget: boundedBudget,
  interests: z.array(shortText(50)).min(1).max(10),
  level: shortText(60),
});

export const packerRequestSchema = z.object({
  city: shortText(100),
  country: shortText(100),
  days: boundedDays,
  weather: shortText(60),
  temp: z.coerce.number().finite().min(-80).max(60),
  season: z.enum(["Printemps", "Été", "Automne", "Hiver"]),
  activities: shortText(500),
  budgetLevel: z.enum(["budget", "mid", "luxury"]),
  gender: z.enum(["mixed", "male", "female"]),
});

export const safetyRequestSchema = z.object({
  city: shortText(100),
  country: shortText(100),
  season: z.enum(["Printemps", "Été", "Automne", "Hiver"]),
  activities: shortText(500),
});

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: shortText(4_000),
});

export const recommendationRequestSchema = z.object({
  history: z.array(chatMessageSchema).min(1).max(20).superRefine((messages, ctx) => {
    const totalCharacters = messages.reduce((total, message) => total + message.content.length, 0);
    if (totalCharacters > 12_000) {
      ctx.addIssue({ code: "custom", message: "Conversation is too long." });
    }
  }),
});

export const translateRequestSchema = z.object({
  data: z.record(z.string(), z.unknown()),
  targetLang: shortText(40),
  targetLangName: shortText(40),
});

function checkRateLimit(request: Request): NextResponse | null {
  const now = Date.now();
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp =
    request.headers.get("x-real-ip")?.trim() ||
    forwardedFor?.split(",")[0]?.trim() ||
    "unknown";
  const key = `${new URL(request.url).pathname}:${clientIp}`;
  const bucket = rateLimitBuckets.get(key);

  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1_000));
      return NextResponse.json(
        { error: "Trop de requêtes. Réessaie dans une minute." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }
    bucket.count += 1;
    return null;
  }

  if (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    for (const [bucketKey, entry] of rateLimitBuckets) {
      if (entry.resetAt <= now) rateLimitBuckets.delete(bucketKey);
    }
    while (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
      const oldestKey = rateLimitBuckets.keys().next().value;
      if (!oldestKey) break;
      rateLimitBuckets.delete(oldestKey);
    }
  }

  rateLimitBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  return null;
}

export async function parseRequestBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T> } | { response: NextResponse }> {
  const limitResponse = checkRateLimit(request);
  if (limitResponse) return { response: limitResponse };

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return {
      response: NextResponse.json({ error: "Corps de requête trop volumineux." }, { status: 413 }),
    };
  }

  if (!request.body) {
    return { response: NextResponse.json({ error: "Corps JSON requis." }, { status: 400 }) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => undefined);
      return {
        response: NextResponse.json({ error: "Corps de requête trop volumineux." }, { status: 413 }),
      };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { response: NextResponse.json({ error: "JSON invalide." }, { status: 400 }) };
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    return {
      response: NextResponse.json(
        { error: "Données invalides.", details: result.error.flatten().fieldErrors },
        { status: 400 },
      ),
    };
  }

  return { data: result.data };
}
