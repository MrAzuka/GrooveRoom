// src/components/player/useFavourites.ts (owner: Sophia)
// Keeps track of which songs the user has favourited.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export const FAVOURITES_KEY = '@grooveroom/favourites';

export function useFavourites() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(FAVOURITES_KEY)
      .then((raw) => {
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setIds(parsed.filter((x): x is string => typeof x === 'string'));
      })
      .catch(() => {}); // unreadable storage, start with no favourites
  }, []);

  // Adds or removes a song from favourites.
  const toggle = useCallback((id: string) => {
    // Check whether this song is already in the favourites list.
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    // Save the updated list on the phone.
    void AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(next));
  }, [ids]);

  return { isFavourite: (id: string) => ids.includes(id), toggle };
}