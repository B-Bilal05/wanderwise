import { useCallback, useSyncExternalStore } from "react";
import type { ActionType, TravelAction } from "../recommendations/types";

const STORAGE_KEY = "wanderwise-travel-actions";
const UPDATE_EVENT = "wanderwise-travel-actions-updated";
const EMPTY_ACTIONS: TravelAction[] = [];

let cachedActions: TravelAction[] | undefined;

function isTravelAction(value: unknown): value is TravelAction {
  if (!value || typeof value !== "object") return false;
  const action = value as Partial<TravelAction>;
  return (
    typeof action.city === "string" &&
    ["view", "favorite", "itinerary", "unfavorite"].includes(action.action ?? "") &&
    typeof action.createdAt === "number" &&
    Number.isFinite(action.createdAt)
  );
}

function readStoredActions(): TravelAction[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Stored travel actions must be an array.");
    return parsed.filter(isTravelAction).slice(-200);
  } catch (error) {
    console.error("Unable to read travel recommendation history:", error);
    return [];
  }
}

function getSnapshot(): TravelAction[] {
  if (typeof window === "undefined") return EMPTY_ACTIONS;
  cachedActions ??= readStoredActions();
  return cachedActions;
}

function getServerSnapshot(): TravelAction[] {
  return EMPTY_ACTIONS;
}

function subscribe(listener: () => void): () => void {
  const onStorage = () => {
    cachedActions = readStoredActions();
    listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(UPDATE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(UPDATE_EVENT, listener);
  };
}

export function useUserProfile() {
  const actions = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const recordAction = useCallback((city: string, action: ActionType) => {
    if (typeof window === "undefined" || !city.trim()) return;

    const updated = [
      ...getSnapshot(),
      { city: city.trim(), action, createdAt: Date.now() },
    ].slice(-200);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Unable to save travel recommendation history:", error);
    }

    cachedActions = updated;
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }, []);

  return { actions, recordAction };
}
