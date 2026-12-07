export const PREFERENCE_TAGS = [
  "beach",
  "culture",
  "food",
  "nature",
  "adventure",
  "history",
  "architecture",
  "nightlife",
  "budget",
  "luxury",
  "shopping",
  "family",
] as const;

export type PreferenceTag = (typeof PREFERENCE_TAGS)[number];
export type ActionType = "view" | "favorite" | "itinerary" | "unfavorite";

export interface Destination {
  city: string;
  country: string;
  flag: string;
  description: string;
  popularity: number;
  tags: Partial<Record<PreferenceTag, number>>;
}

export interface TravelAction {
  city: string;
  action: ActionType;
  createdAt: number;
}

export interface Recommendation {
  destination: Destination;
  reason: string;
  score: number;
}
