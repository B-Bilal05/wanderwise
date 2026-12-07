import { useState } from 'react';
import { useUserProfile } from './useUserProfile';

export interface Favorite {
  city: string;
  country: string;
  flag: string;
  budgetPerDay: number;
  savedAt: string;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem('wanderwise-favorites') ?? '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  const { recordAction } = useUserProfile();

  const persist = (updated: Favorite[]) => {
    try { window.localStorage.setItem('wanderwise-favorites', JSON.stringify(updated)); }
    catch { /* Favorites remain available for the current session. */ }
  };

  const addFavorite = (fav: Omit<Favorite, 'savedAt'>) => {
    const newFav = { ...fav, savedAt: new Date().toISOString() };
    const updated = [newFav, ...favorites.filter(f => f.city !== fav.city)];
    setFavorites(updated);
    persist(updated);
    recordAction(fav.city, 'favorite');
  };

  const removeFavorite = (city: string) => {
    const updated = favorites.filter(f => f.city !== city);
    setFavorites(updated);
    persist(updated);
    recordAction(city, 'unfavorite');
  };

  const isFavorite = (city: string) => favorites.some(f => f.city === city);

  return { favorites, addFavorite, removeFavorite, isFavorite };
}
