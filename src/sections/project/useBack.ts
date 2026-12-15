/**
 * useBack.ts
 *
 * The project page's way back: browser Back when the visitor flew in from the galaxies (so the
 * home entry flies its galaxy back), otherwise a normal trip to the work section.
 */
import { useCallback } from 'react';
import { navigate } from '../../lib/router';

export function useBack(): () => void {
  return useCallback(() => {
    if ((window.history.state as { fly?: boolean } | null)?.fly) window.history.back();
    else navigate('/', 'work');
  }, []);
}
