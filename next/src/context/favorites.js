'use client';

import PropTypes from 'prop-types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useContext, useCallback, createContext } from 'react';

import CrudService from 'src/services/cruds-service';
import { AuthContext } from 'src/context/AuthContextProvider';

// The signed-in traveller's favourites (listings and stores), loaded once and shared by every
// heart on the site. Pages are cached and shared by all visitors, so the listings they contain
// never know whose favourites they are: without this, a favourite showed as filled only on the
// pages that reload their data in the browser (home, listing page). Guests have no favourites:
// every heart asks them to sign in first (useAuthDialog), and the API refuses them (401).

const KEY = ['favorite-ids'];
const EMPTY = { listings: [], stores: [] };

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const { data, isSuccess } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const [listings, stores] = await Promise.all([CrudService.getFavorites(), CrudService.getFavoritestore()]);
      return {
        listings: (listings?.favorites || []).map(String),
        stores: (stores?.favorites || []).map(String),
      };
    },
    enabled: !!isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });

  // Signed out: no favourites (and nothing left over from the previous account)
  const ids = isAuthenticated ? data || EMPTY : EMPTY;
  const ready = !isAuthenticated || isSuccess;

  const toggle = useCallback(
    async (kind, id, category) => {
      const key = kind === 'store' ? 'stores' : 'listings';
      const sid = String(id);
      const was = (queryClient.getQueryData(KEY) || EMPTY)[key].includes(sid);
      const write = (on) =>
        queryClient.setQueryData(KEY, (old = EMPTY) => {
          const list = old[key].filter((x) => x !== sid);
          return { ...old, [key]: on ? [...list, sid] : list };
        });

      write(!was); // at once, before the server answers
      try {
        const res = kind === 'store' ? await CrudService.createFavoriteStore(id) : await CrudService.createFavorite(category, id);
        write(!!res?.favorite);
        // The Wishlist page reloads on its next visit (not now, so a card doesn't vanish under the click)
        queryClient.invalidateQueries({ queryKey: [kind === 'store' ? 'favoriteStores' : 'favorites'], refetchType: 'none' });
        return !!res?.favorite;
      } catch (error) {
        write(was);
        throw error;
      }
    },
    [queryClient]
  );

  const value = useMemo(() => ({ ids, ready, toggle }), [ids, ready, toggle]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

FavoritesProvider.propTypes = { children: PropTypes.node };

/** Ids of the listings the signed-in traveller saved (strings); empty for guests. */
export function useSavedListingIds() {
  const ctx = useContext(FavoritesContext);
  return ctx?.ids?.listings || [];
}

/**
 * One heart: whether it is filled, and toggle() to add / remove it (call it inside requireAuth so
 * guests are asked to sign in). `initial` (the page data's is_favorited) is only used until the
 * favourites have loaded.
 */
export function useFavorite(kind, id, category, initial = false) {
  const ctx = useContext(FavoritesContext);
  const key = kind === 'store' ? 'stores' : 'listings';
  const favorite = ctx?.ready ? ctx.ids[key].includes(String(id)) : !!initial;

  const toggle = useCallback(async () => {
    if (!ctx) return;
    try {
      await ctx.toggle(kind, id, category);
    } catch (error) {
      console.error('Failed to update favorite:', error);
    }
  }, [ctx, kind, id, category]);

  return { favorite, toggle };
}
