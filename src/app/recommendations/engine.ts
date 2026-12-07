import { DESTINATION_CATALOG, normalizeCity } from "./catalog";
import { PREFERENCE_TAGS, type Recommendation, type TravelAction } from "./types";

const ACTION_WEIGHTS = {
  view: 1,
  favorite: 3,
  itinerary: 2,
  unfavorite: -2,
} as const;

const TAG_LABELS: Record<(typeof PREFERENCE_TAGS)[number], string> = {
  beach: "plages",
  culture: "culture",
  food: "gastronomie",
  nature: "nature",
  adventure: "aventure",
  history: "histoire",
  architecture: "architecture",
  nightlife: "vie nocturne",
  budget: "petit budget",
  luxury: "luxe",
  shopping: "shopping",
  family: "voyages en famille",
};

const MAX_ACTION_AGE_MS = 365 * 24 * 60 * 60 * 1_000;

function cosineSimilarity(
  left: Partial<Record<(typeof PREFERENCE_TAGS)[number], number>>,
  right: Partial<Record<(typeof PREFERENCE_TAGS)[number], number>>,
): number {
  let dotProduct = 0;
  let leftNorm = 0;
  let rightNorm = 0;

  for (const tag of PREFERENCE_TAGS) {
    const leftValue = left[tag] ?? 0;
    const rightValue = right[tag] ?? 0;
    dotProduct += leftValue * rightValue;
    leftNorm += leftValue * leftValue;
    rightNorm += rightValue * rightValue;
  }

  return leftNorm && rightNorm ? dotProduct / Math.sqrt(leftNorm * rightNorm) : 0;
}

function buildProfile(actions: TravelAction[], now: number): Record<string, number> {
  const profile: Record<string, number> = Object.fromEntries(PREFERENCE_TAGS.map(tag => [tag, 0]));
  const destinations = new Map(DESTINATION_CATALOG.map(destination => [
    normalizeCity(destination.city),
    destination,
  ]));

  for (const action of actions) {
    const age = Math.max(0, now - action.createdAt);
    if (age > MAX_ACTION_AGE_MS) continue;

    const destination = destinations.get(normalizeCity(action.city));
    if (!destination) continue;

    const freshness = 1 - (age / MAX_ACTION_AGE_MS) * 0.5;
    const weight = ACTION_WEIGHTS[action.action] * freshness;
    for (const [tag, score] of Object.entries(destination.tags)) {
      profile[tag] += weight * (score ?? 0);
    }
  }

  return profile;
}

function reasonFor(
  destination: (typeof DESTINATION_CATALOG)[number],
  profile: Record<string, number>,
): string {
  const matches = PREFERENCE_TAGS
    .map(tag => ({
      tag,
      score: (profile[tag] ?? 0) * (destination.tags[tag] ?? 0),
    }))
    .filter(match => match.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 2)
    .map(match => TAG_LABELS[match.tag]);

  return matches.length
    ? `Parce que tu t’intéresses à ${matches.join(" et ")}.`
    : "Une destination populaire à découvrir.";
}

export function getRecommendations(
  actions: TravelAction[],
  limit = 5,
  now = Date.now(),
): Recommendation[] {
  const seenCities = new Set(actions.map(action => normalizeCity(action.city)));
  const profile = buildProfile(actions, now);
  const hasPositivePreference = Object.values(profile).some(value => value > 0.1);
  const candidates = DESTINATION_CATALOG
    .filter(destination => !seenCities.has(normalizeCity(destination.city)));

  if (!hasPositivePreference) {
    return candidates
      .sort((left, right) => left.popularity - right.popularity)
      .slice(0, limit)
      .map(destination => ({
        destination,
        reason: "Destinations populaires pour commencer.",
        score: 0,
      }));
  }

  const selected: Recommendation[] = [];
  const remaining = [...candidates];

  while (selected.length < limit && remaining.length > 0) {
    let bestIndex = 0;
    let bestScore = Number.NEGATIVE_INFINITY;

    remaining.forEach((destination, index) => {
      const relevance = cosineSimilarity(profile, destination.tags);
      const redundancy = selected.length
        ? Math.max(...selected.map(item => cosineSimilarity(destination.tags, item.destination.tags)))
        : 0;
      const diverseScore = relevance * 0.8 - Math.max(0, redundancy) * 0.2;
      const tieBreaker = (36 - destination.popularity) * 0.00001;
      const score = diverseScore + tieBreaker;

      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    const [destination] = remaining.splice(bestIndex, 1);
    selected.push({
      destination,
      reason: reasonFor(destination, profile),
      score: bestScore,
    });
  }

  return selected;
}
