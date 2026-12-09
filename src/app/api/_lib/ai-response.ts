import { NextResponse } from "next/server";
import { z } from "zod";

export function parseAiJson<T extends z.ZodType>(text: string | null | undefined, schema: T) {
  if (!text) { console.warn("[ai-json] réponse vide"); return { success: false as const }; }
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) return { success: false as const };

  try {
    const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
    const result = schema.safeParse(parsed);
    if (!result.success) {
      console.warn("[ai-json] validation refusée:", result.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`).join(" | "));
      return { success: false as const };
    }
    return { success: true as const, data: result.data };
  } catch (e) {
    console.warn("[ai-json] JSON invalide:", (e as Error).message, "| longueur:", text.length, "| fin:", JSON.stringify(text.slice(-60)));
    return { success: false as const };
  }
}

export function invalidAiResponse() {
  return NextResponse.json({ error: "Réponse IA invalide. Réessaie." }, { status: 502 });
}

const shortString = z.string().trim().min(1).max(1000);
const textArray = z.array(shortString).min(1).max(30);
const money = z.number().finite().min(0).max(10_000_000);
const budgetTier = z.object({ daily: money, hotel: money, food: money, transport: money });

const longString = z.string().min(1).max(1500);

export const destinationResponseSchema = z.object({
  city: shortString, country: shortString, flag: shortString, currency: shortString,
  language: shortString, timezone: shortString, bestSeason: longString,
  overview: longString, safetyLevel: shortString, visaInfo: longString,
  cityLat: z.number().finite().min(-90).max(90), cityLng: z.number().finite().min(-180).max(180),
  places: z.array(z.object({ name: shortString, description: longString, category: shortString, entryFee: shortString, duration: shortString, lat: z.number().finite().min(-90).max(90), lng: z.number().finite().min(-180).max(180) })).min(1).max(20),
  budget: z.object({ budget: budgetTier, mid: budgetTier, luxury: budgetTier }),
  tips: z.array(z.object({ type: z.enum(["info", "warn", "ok"]), title: shortString, text: longString })).min(1).max(20),
  aiAdvice: longString,
});

const cityComparison = z.object({
  name: shortString, country: shortString, flag: shortString, currency: shortString,
  language: shortString, safety: shortString, bestSeason: shortString, budgetPerDay: money,
  highlights: z.array(shortString).length(3), pros: z.array(shortString).length(3),
  cons: z.array(shortString).length(2), idealFor: shortString, rating: z.number().finite().min(0).max(10),
});
export const compareResponseSchema = z.object({
  city1: cityComparison, city2: cityComparison,
  verdict: z.object({ winner: shortString, reason: shortString, budgetWinner: shortString, safetyWinner: shortString, cultureWinner: shortString }),
});

const lineItem = z.object({ name: shortString, price: money });
export const budgetResponseSchema = z.object({
  destination: shortString, departure: shortString, flag: shortString, totalBudget: money, days: z.number().int().min(1).max(30), currency: shortString,
  flight: z.object({ economy: money, business: money, firstClass: money, selected: money, selectedClass: shortString, tip: shortString }),
  accommodation: z.object({ hostel: money, budgetHotel: money, midHotel: money, luxuryHotel: money, airbnb: money, selected: money, selectedType: shortString, totalStay: money }),
  food: z.object({ streetFood: money, localRestaurant: money, midRange: money, fineDining: money, selected: money, selectedStyle: shortString, total: money, breakdown: z.array(z.object({ meal: shortString, price: money })).min(1).max(10) }),
  transport: z.object({ publicTransport: money, taxiUber: money, carRental: money, walking: money, selected: money, selectedMode: shortString, total: money, tips: shortString }),
  activities: z.object({ daily: money, total: money, mustSee: z.array(lineItem).min(1).max(10) }),
  misc: z.object({ daily: money, total: money, includes: shortString }),
  summary: z.object({ totalEstimated: money, remaining: z.number().finite(), isEnough: z.boolean(), verdict: shortString, savingTips: textArray }),
});

const activity = z.object({ time: shortString, place: shortString, description: shortString, duration: shortString, cost: money, category: shortString, tip: shortString, lat: z.number().finite().min(-90).max(90), lng: z.number().finite().min(-180).max(180) });
const dayPlan = z.object({ day: z.number().int().min(1).max(30), title: shortString, theme: shortString, activities: z.array(activity).length(4), budgetBreakdown: z.object({ food: money, transport: money, activities: money, total: money }) });
export const itineraryResponseSchema = z.object({ city: shortString, days: z.number().int().min(1).max(30), totalEstimated: money, weatherAdvice: shortString, itinerary: z.array(dayPlan).min(1).max(30) });

export const packerResponseSchema = z.object({ categories: z.array(z.object({ name: shortString, icon: shortString, items: textArray })).min(1).max(12), tips: z.array(shortString).min(1).max(10) });

export const safetyResponseSchema = z.object({
  riskLevel: z.enum(["faible", "moyen", "élevé"]), riskColor: z.enum(["#4ade80", "#f59e0b", "#f87171"]),
  healthAdvice: textArray, securityAdvice: textArray,
  emergencyNumbers: z.object({ police: shortString, ambulance: shortString, pompiers: shortString, urgences: shortString }),
  specificRisks: textArray, localCustoms: textArray, waterSafe: z.boolean(), vaccinesRequired: z.array(shortString).max(20),
});

export const translationResponseSchema = z.record(z.string(), z.unknown());
