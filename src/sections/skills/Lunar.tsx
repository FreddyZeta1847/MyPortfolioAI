/**
 * Lunar.tsx
 *
 * The moons of one planet: a dashed ring around the stage centre, one moon per tool (logo disc and
 * a label with where it was used) and the group's title underneath. Hidden until the planet opens.
 * On phones CSS turns this into a two-column list under the planet.
 */
import type { CSSProperties, Ref } from 'react';
import type { Group } from '../../data/skills';
import { BrandIcon } from '../../lib/BrandIcon';
import { H, moonSpot, pct } from './geometry';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

interface Props { group: Group; centre: [number, number]; open: boolean; lunarRef: Ref<HTMLDivElement> }

export default function Lunar({ group, centre, open, lunarRef }: Props) {
  const style: Vars = { left: `calc(${centre[0].toFixed(1)}px * var(--k))`, top: pct(centre[1], H), '--rx': 300, '--ry': 185 };
  return (
    <div className={'lunar' + (open ? ' open' : '')} style={style} ref={lunarRef}>
      <i className="lring" />
      {group.tools.map((tool, k) => {
        const m = moonSpot(k, group.tools.length);
        const moon: Vars = { '--x': m.x.toFixed(0), '--y': m.y.toFixed(0), '--i': k };
        return (
          <div className={'moon ' + m.side} style={moon} key={tool.name}>
            <span className="mdisc"><BrandIcon name={tool.slug || tool.name} size={20} /></span>
            <span className="ml"><b>{tool.name}</b><small>{tool.where}</small></span>
          </div>
        );
      })}
      <div className="ltitle"><b>{group.name}</b><small>{group.tools.length} tools · click anywhere to close</small></div>
    </div>
  );
}
