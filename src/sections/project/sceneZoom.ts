/**
 * sceneZoom.ts
 *
 * The scenes are drawn about 620 px wide; they grow with the page column up to one and a half
 * times and never shrink (the mockup's fitScene). useSceneZoom() measures the .scene box.
 */
import { useEffect, useRef, useState } from 'react';

export const sceneZoom = (width: number): number => Math.max(1, Math.min(1.5, width / 620));

export function useSceneZoom() {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setZoom(sceneZoom(box.clientWidth)));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return { ref, zoom };
}
