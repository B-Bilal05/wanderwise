import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("next/server", () => ({
  NextResponse: { json: (body: unknown, init?: unknown) => ({ body, init }) },
}));

import { parseAiJson, packerResponseSchema, destinationResponseSchema } from "./ai-response";

const packer = {
  categories: [{ name: "Vêtements", icon: "👕", items: ["T-shirt", "Veste"] }],
  tips: ["Prévoir un adaptateur"],
};

const tier = { daily: 50, hotel: 30, food: 15, transport: 5 };
const destination = (aiAdvice: string) => ({
  city: "Tokyo", country: "Japan", flag: "🇯🇵", currency: "JPY", language: "Japanese",
  timezone: "UTC+9", bestSeason: "Spring", overview: "Overview", safetyLevel: "Safe",
  visaInfo: "No visa", cityLat: 35.68, cityLng: 139.69,
  places: [{ name: "Senso-ji", description: "Temple", category: "Culture", entryFee: "Free", duration: "2h", lat: 35.71, lng: 139.79 }],
  budget: { budget: tier, mid: tier, luxury: tier },
  tips: [{ type: "info", title: "Titre", text: "Texte" }],
  aiAdvice,
});

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseAiJson", () => {
  it("accepte un JSON valide", () => {
    const result = parseAiJson(JSON.stringify(packer), packerResponseSchema);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.categories[0].name).toBe("Vêtements");
  });

  it("accepte un JSON entouré de balises markdown", () => {
    const text = "```json\n" + JSON.stringify(packer) + "\n```";
    expect(parseAiJson(text, packerResponseSchema).success).toBe(true);
  });

  it("accepte du texte autour du JSON", () => {
    const text = "Voici la liste : " + JSON.stringify(packer) + " Bon voyage !";
    expect(parseAiJson(text, packerResponseSchema).success).toBe(true);
  });

  it("refuse une réponse vide", () => {
    expect(parseAiJson("", packerResponseSchema).success).toBe(false);
    expect(parseAiJson(null, packerResponseSchema).success).toBe(false);
    expect(parseAiJson(undefined, packerResponseSchema).success).toBe(false);
  });

  it("refuse un texte sans JSON", () => {
    expect(parseAiJson("Désolé, je ne peux pas répondre.", packerResponseSchema).success).toBe(false);
  });

  it("refuse un JSON tronqué", () => {
    const truncated = JSON.stringify(packer).slice(0, -5);
    expect(parseAiJson(truncated, packerResponseSchema).success).toBe(false);
  });

  it("refuse un JSON qui ne respecte pas le schéma", () => {
    const bad = { ...packer, categories: [{ name: "Vêtements", icon: "👕", items: [] }] };
    expect(parseAiJson(JSON.stringify(bad), packerResponseSchema).success).toBe(false);
  });

  it("limite les textes courts à 1000 caractères", () => {
    const ok = { ...packer, tips: ["x".repeat(1000)] };
    const tooLong = { ...packer, tips: ["x".repeat(1001)] };
    expect(parseAiJson(JSON.stringify(ok), packerResponseSchema).success).toBe(true);
    expect(parseAiJson(JSON.stringify(tooLong), packerResponseSchema).success).toBe(false);
  });
});

describe("destinationResponseSchema", () => {
  it("accepte un conseil IA de 1000 caractères (régression)", () => {
    const text = JSON.stringify(destination("a".repeat(1000)));
    expect(parseAiJson(text, destinationResponseSchema).success).toBe(true);
  });

  it("refuse un conseil IA de plus de 1500 caractères", () => {
    const text = JSON.stringify(destination("a".repeat(1501)));
    expect(parseAiJson(text, destinationResponseSchema).success).toBe(false);
  });
});
