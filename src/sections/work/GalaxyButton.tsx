/**
 * GalaxyButton.tsx
 *
 * One galaxy of the field: a button with its three canvas layers, bulge, name and message (the
 * mockup's markup). Canvases are sized in a layout effect, not through props, so React never resets
 * them; the painter is handed up through onPaint and run by Work, one galaxy per idle slot.
 */
import { forwardRef, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { paintGalaxy, type Galaxy } from '../../lib/galaxy';
import { galaxySide, galaxyStyle } from './fieldLayout';

interface Props {
  galaxy: Galaxy;
  flagship: boolean;
  armed: boolean;
  onPaint: (slug: string, paint: () => void) => void;
  onActivate: (e: MouseEvent<HTMLButtonElement>, slug: string) => void;
}

/** Sizes the three canvases and returns the function that paints them. */
function prepareLayers(button: HTMLElement, g: Galaxy): () => void {
  const px = Math.round(g.size * 1.5);
  const layers = ['.l0', '.l1', '.l2'].map((sel) => {
    const canvas = button.querySelector<HTMLCanvasElement>(sel + ' canvas') as HTMLCanvasElement;
    canvas.width = canvas.height = px;
    return canvas.getContext('2d') as CanvasRenderingContext2D;
  });
  return () => paintGalaxy(layers, g);
}

const GalaxyButton = forwardRef<HTMLButtonElement, Props>(function GalaxyButton({ galaxy: g, flagship, armed, onPaint, onActivate }, ref) {
  const own = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    if (own.current) onPaint(g.slug, prepareLayers(own.current, g));
  }, [g, onPaint]);

  const setRefs = (el: HTMLButtonElement | null) => {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  return (
    <button
      ref={setRefs}
      type="button"
      className={`galaxy ${galaxySide(g)}${flagship ? ' flagship' : ''}${armed ? ' on' : ''}`}
      data-slug={g.slug}
      style={galaxyStyle(g)}
      onClick={(e) => onActivate(e, g.slug)}
    >
      <span className="disc" aria-hidden="true">
        <span className="lw l2"><canvas /></span>
        <span className="lw l1"><canvas /></span>
        <span className="lw l0"><canvas /></span>
      </span>
      <span className="bulge" aria-hidden="true" />
      <span className="name"><b>{g.name}</b><small>{g.stack}</small></span>
      <span className="note"><span className="say">{g.say}</span><span className="go">Fly in &rarr;</span></span>
    </button>
  );
});

export default GalaxyButton;
