/**
 * fxScenes.tsx
 *
 * The animated scenes of fOS and Escape Room (ported from the mockup's project-extra.js). Unlike the
 * Tailwind scenes they are pure CSS cycles (9 s, see project.css): the `playing` class is on while
 * the scene is on screen and motion is allowed.
 */
import { useInView } from 'react-intersection-observer';
import type { CSSProperties } from 'react';
import { useReducedMotion } from '../../lib/motion';
import ExampleNote from './ExampleNote';

const TASKS = ['Review the PR for az-mod', 'Gym: push day', 'Pay the electricity bill'];
const HABITS = ['Read', 'Walk', 'Water', 'Sleep'];
const AREAS = ['Today', 'Calendar', 'Tasks', 'Habits', 'Gym', 'Spending', 'Work', 'Goals', 'News'];
const ITEMS: [string, boolean][] = [['Photo', true], ['Gloves', true], ['Key', false]];

const index = (i: number) => ({ '--i': i }) as CSSProperties;

/** Root class: `playing` while visible and motion is allowed. */
function usePlaying(base: string) {
  const { ref, inView } = useInView({ threshold: 0.3 });
  const reduced = useReducedMotion();
  return { ref, className: base + (inView && !reduced ? ' playing' : '') };
}

export function FosScene() {
  const { ref, className } = usePlaying('fx-scene fos');
  return (
    <div ref={ref} className={className}>
      <div className="fos-side">
        {AREAS.map((n, i) => <span key={n} className={i === 0 ? 'on' : ''}>{n}</span>)}
      </div>
      <div className="fos-main">
        <div className="fos-top"><b>Tuesday</b><span className="fos-clock">08:42</span></div>
        <div className="fos-grid">
          <div className="fos-card">
            <p className="fos-h">Tasks</p>
            {TASKS.map((t, i) => <p key={t} className="fos-task" style={index(i)}><i />{t}</p>)}
          </div>
          <div className="fos-card">
            <p className="fos-h">Habits</p>
            <div className="fos-habits">
              {HABITS.map((h, i) => <span key={h} style={index(i)}><i />{h}</span>)}
            </div>
            <p className="fos-h" style={{ marginTop: '.7rem' }}>Spending this month</p>
            <div className="fos-bar"><i /></div>
            <p className="fos-small">€312 of €450</p>
          </div>
        </div>
        <div className="fos-claude">
          <span className="fos-who">Claude</span>
          <p>Move <b>Gym: push day</b> to 18:00, after your last meeting?</p>
          <span className="fos-ok">Confirm</span>
        </div>
        <ExampleNote />
      </div>
    </div>
  );
}

export function EscapeScene() {
  const { ref, className } = usePlaying('fx-scene esc');
  return (
    <div ref={ref} className={className}>
      <div className="esc-room">
        <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path d="M0 150 H400" stroke="rgba(246,239,228,.25)" />
          <rect x="282" y="40" width="70" height="110" rx="2" fill="none" stroke="rgba(246,239,228,.45)" />
          <circle cx="340" cy="98" r="2.5" className="esc-knob" />
          <rect x="40" y="62" width="58" height="40" fill="none" stroke="rgba(246,239,228,.3)" />
          <path d="M150 150 V112 H230 V150 M160 112 V96 H220 V112" fill="none" stroke="rgba(246,239,228,.3)" />
          <circle cx="120" cy="30" r="9" fill="none" stroke="rgba(246,239,228,.3)" />
          <path d="M120 0 V21" stroke="rgba(246,239,228,.3)" />
        </svg>
        <span className="esc-room-name">The study</span>
      </div>
      <div className="esc-talk">
        <p className="esc-you"><span>You</span><em>Where did you last see the key?</em></p>
        <p className="esc-npc"><span>Mrs Whitmore</span><em>Ask Marco about the photograph. He never forgets a face, or a pocket.</em></p>
      </div>
      <div className="esc-inv">
        {ITEMS.map(([name, has], i) => <span key={name} className={has ? 'has' : 'key'} style={index(i)}>{name}</span>)}
      </div>
      <ExampleNote />
    </div>
  );
}
