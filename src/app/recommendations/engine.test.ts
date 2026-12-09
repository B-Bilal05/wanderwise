import { describe, it, expect } from "vitest";
import { getRecommendations } from "./engine";
import { DESTINATION_CATALOG } from "./catalog";
import { PREFERENCE_TAGS, type PreferenceTag, type Recommendation, type TravelAction } from "./types";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 9);

const act = (city: string, action: TravelAction["action"], daysAgo = 0): TravelAction => ({
  city,
  action,
  createdAt: NOW - daysAgo * DAY,
});

const avgTag = (recs: Recommendation[], tag: PreferenceTag) =>
  recs.reduce((sum, r) => sum + (r.destination.tags[tag] ?? 0), 0) / recs.length;

describe("catalogue", () => {
  it("contient des villes uniques", () => {
    const cities = DESTINATION_CATALOG.map((d) => d.city);
    expect(new Set(cities).size).toBe(cities.length);
  });

  it("a des popularités uniques", () => {
    const values = DESTINATION_CATALOG.map((d) => d.popularity);
    expect(new Set(values).size).toBe(values.length);
  });

  it("n'utilise que des tags connus avec des scores entre 0 et 1", () => {
    for (const destination of DESTINATION_CATALOG) {
      for (const [tag, score] of Object.entries(destination.tags)) {
        expect(PREFERENCE_TAGS).toContain(tag);
        expect(score).toBeGreaterThan(0);
        expect(score).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("getRecommendations", () => {
  it("sans historique : propose les destinations populaires dans l'ordre", () => {
    const recs = getRecommendations([], 5, NOW);
    expect(recs.map((r) => r.destination.city)).toEqual(["Tokyo", "Marrakech", "Rome", "Bangkok", "New York"]);
    expect(recs.every((r) => r.score === 0)).toBe(true);
    expect(recs[0].reason).toBe("Destinations populaires pour commencer.");
  });

  it("respecte la limite demandée", () => {
    expect(getRecommendations([], 3, NOW)).toHaveLength(3);
  });

  it("ne propose jamais une ville déjà consultée", () => {
    const recs = getRecommendations([act("Tokyo", "view")], 10, NOW);
    expect(recs.map((r) => r.destination.city)).not.toContain("Tokyo");
  });

  it("ne renvoie ni doublon ni score invalide, même avec une grande limite", () => {
    const recs = getRecommendations([act("Bali", "favorite")], 100, NOW);
    const cities = recs.map((r) => r.destination.city);
    expect(recs).toHaveLength(DESTINATION_CATALOG.length - 1);
    expect(new Set(cities).size).toBe(cities.length);
    expect(recs.every((r) => Number.isFinite(r.score))).toBe(true);
  });

  it("des favoris « plage » donnent plus de plages que des favoris « culture »", () => {
    const beach = getRecommendations([act("Bali", "favorite"), act("Cancun", "favorite")], 5, NOW);
    const culture = getRecommendations([act("Kyoto", "favorite"), act("Rome", "favorite")], 5, NOW);

    expect(avgTag(beach, "beach")).toBeGreaterThan(avgTag(culture, "beach"));
    expect(avgTag(culture, "history")).toBeGreaterThan(avgTag(beach, "history"));
  });

  it("explique la recommandation quand un profil existe", () => {
    const recs = getRecommendations([act("Bali", "favorite"), act("Cancun", "favorite")], 5, NOW);
    expect(recs[0].reason).toMatch(/^Parce que/);
  });

  it("un retrait des favoris seul ne crée pas de préférence positive", () => {
    const recs = getRecommendations([act("Bali", "unfavorite")], 5, NOW);
    expect(recs[0].reason).toBe("Destinations populaires pour commencer.");
    expect(recs.map((r) => r.destination.city)).not.toContain("Bali");
  });

  it("ignore les actions de plus d'un an", () => {
    const recs = getRecommendations([act("Bali", "favorite", 400)], 5, NOW);
    expect(recs[0].reason).toBe("Destinations populaires pour commencer.");
  });

  it("ignore une ville absente du catalogue", () => {
    const recs = getRecommendations([act("Atlantis", "favorite")], 5, NOW);
    expect(recs).toHaveLength(5);
    expect(recs[0].reason).toBe("Destinations populaires pour commencer.");
  });
});
