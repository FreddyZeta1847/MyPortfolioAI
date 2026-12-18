/**
 * HowDialog.tsx
 *
 * The "How it works" panel of a project page: a native <dialog> opened with showModal() over the
 * card, so the browser keeps the focus inside and closes it on Esc. It holds the four steps, the
 * design choices, the stack, the install command and the link to the code. A click on the
 * backdrop (pressed and released there, not a drag out of the panel) or the X closes it.
 */
import { useRef } from 'react';
import type { MouseEvent, PointerEvent, RefObject } from 'react';
import { BrandIcon } from '../../lib/BrandIcon';
import type { Project } from '../../types';

export function HowDialog({ project: p, dialogRef }: { project: Project; dialogRef: RefObject<HTMLDialogElement> }) {
  const close = () => dialogRef.current?.close();
  const pressedOutside = useRef(false);
  // the panel fills its element: a press or click whose target is the element itself fell on the backdrop
  const onPress = (e: PointerEvent<HTMLDialogElement>) => { pressedOutside.current = e.target === e.currentTarget; };
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => { if (pressedOutside.current && e.target === e.currentTarget) close(); };
  return (
    <dialog className="how" ref={dialogRef} aria-labelledby="how-title" onPointerDown={onPress} onClick={onBackdrop}>
      <div className="how-inner">
        <button type="button" className="x" aria-label="Close" onClick={close}>✕</button>
        <h2 id="how-title">How it <em>works</em></h2>
        <ol className="steps">{p.steps.map((s) => <li key={s.title}><b>{s.title}</b><p>{s.text}</p></li>)}</ol>
        <h3 className="measure">Design choices</h3>
        <ul className="choices">{p.methods.map((m) => <li key={m}>{m}</li>)}</ul>
        <h3 className="measure">Stack</h3>
        <ul className="stack">{p.technologies.map((t) => <li key={t}><BrandIcon name={t} size={16} />{t}</li>)}</ul>
        {p.install && <><h3 className="measure">Try it</h3><div className="install"><span>$</span>{p.install}</div></>}
        <h3 className="measure">Source</h3>
        <a className="source" href={p.githubUrl} target="_blank" rel="noopener">{p.githubUrl.replace('https://', '')}</a>
      </div>
    </dialog>
  );
}
