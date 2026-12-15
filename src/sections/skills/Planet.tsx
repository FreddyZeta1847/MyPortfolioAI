/**
 * Planet.tsx
 *
 * One planet of the solar system: a button holding the drawn globe and its label. Its spot is in
 * drawing units (× --k px across, a percentage of the 640-high drawing down); --tx/--ty are where it
 * flies when opened (the stage centre).
 */
import type { CSSProperties, Ref } from 'react';
import type { Group } from '../../data/skills';
import { H, pct, type Spot } from './geometry';
import { DRAW } from './planets';

type Vars = CSSProperties & Record<`--${string}`, string>;

interface Props { group: Group; index: number; spot: Spot; centre: [number, number]; open: boolean; onToggle: (e: React.MouseEvent) => void; btnRef: Ref<HTMLButtonElement> }

export default function Planet({ group, index, spot: { x, y }, centre, open, onToggle, btnRef }: Props) {
  const style: Vars = {
    left: `calc(${x.toFixed(1)}px * var(--k))`, top: pct(y, H), width: `calc(${group.size}px * var(--k))`,
    '--tx': (centre[0] - x).toFixed(0) + 'px', '--ty': (centre[1] - y).toFixed(0) + 'px', '--fd': -index * 2.3 + 's',
  };
  return (
    <button type="button" className={'planet' + (open ? ' open' : '')} aria-expanded={open} style={style} onClick={onToggle} ref={btnRef}>
      <span className="globe">
        <svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DRAW[index]('pl' + index) }} />
      </span>
      <span className="plabel"><b>{group.name}</b><small>{group.tools.length} tools</small></span>
    </button>
  );
}
