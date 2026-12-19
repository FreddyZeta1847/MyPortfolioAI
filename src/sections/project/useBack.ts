/**
 * useBack.ts
 *
 * The project page's way back: browser Back when the visitor flew in from the galaxies (so the
 * home entry flies its galaxy back); after a "Next" or a direct visit, a trip home that flies this
 * project's galaxy to its place.
 */
import { useCallback } from 'react';
import { navigate } from '../../lib/router';

export function useBack(slug: string): () => void {
  return useCallback(() => {
    if ((window.history.state as { fly?: boolean } | null)?.fly) window.history.back();
    else navigate('/', 'work', { galaxy: slug });
  }, [slug]);
}
