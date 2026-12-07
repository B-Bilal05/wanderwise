import { useMemo } from "react";
import { getRecommendations } from "../recommendations/engine";
import { useUserProfile } from "./useUserProfile";

export function useRecommendations() {
  const { actions } = useUserProfile();
  const recommendations = useMemo(() => getRecommendations(actions), [actions]);
  const hasHistory = recommendations.some(recommendation => recommendation.score !== 0);

  return { recommendations, hasHistory };
}
