/**
 * Planet.tsx
 *
 * One planet of the solar system: a button holding the drawn globe and its label. Its position is a
 * percentage of the 1180×640 drawing; --tx/--ty are where it flies when opened (the stage centre).
 */
import type { CSSProperties, Ref } from 'react';
import type { Group } from '../../data/skills';
import { at, CENTRE, pct, W, H } from './geometry';
import { DRAW } from './planets';

type Vars = CSSProperties & Record<`--${string}`, string>;

interface Props { group: Group; index: number; open: boolean; onToggle: (e: React.MouseEvent) => void; btnRef: Ref<HTMLButtonElement> }

export default function Planet({ group, index, open, onToggle, btnRef }: Props) {
  const [x, y] = at(group.orbit, group.angle);
  const style: Vars = {
    left: pct(x, W), top: pct(y, H), width: pct(group.size, W),
    '--tx': (CENTRE[0] - x).toFixed(0) + 'px', '--ty': (CENTRE[1] - y).toFixed(0) + 'px', '--fd': -index * 2.3 + 's',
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
