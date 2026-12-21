/**
 * Contact.tsx
 *
 * The "core" at the end of the page: headline, the "Copy email" daybreak button, three round
 * reach buttons (LinkedIn, GitHub, phone) and the footer with the copyright and the privacy link. Root id "contact".
 */
import { useRef } from 'react';
import { reachLinks, type ReachLink } from './links';
import { followLink } from '../../lib/router';
import { EMAIL, useCopyEmail } from './useCopyEmail';
import './Contact.css';

function Reach({ link }: { link: ReachLink }) {
  const external = !link.href.startsWith('tel:');
  return (
    <li>
      <a className={link.cls} href={link.href} aria-label={link.aria} {...(external ? { rel: 'noopener noreferrer' } : {})}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{link.svg.map((d) => <path key={d} d={d} />)}</svg>
      </a>
      <span className="tip measure" aria-hidden="true">{link.tip}</span>
    </li>
  );
}

export default function Contact() {
  const coreRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const { refused, copy } = useCopyEmail(pillRef, coreRef, labelRef);

  return (
    <section className="core" id="contact" ref={coreRef}>
      <div className="wrap">
        <h2>Let&apos;s build <em>something.</em></h2>
        <p className="lede">Open to internships, junior roles and freelance web work. I usually answer within a day.</p>
        <div className="actions">
          <button className="pill solid daybreak" id="copy" type="button" ref={pillRef} onClick={copy}>
            {/* the label text is owned by relabel(), not by React */}
            <span className="lbl" aria-live="polite" ref={labelRef}>Copy email</span>
          </button>
          {refused && <a className="text" href={`mailto:${EMAIL}`}>Open in your mail app</a>}
        </div>
        <ul className="reach">{reachLinks.map((l) => <Reach key={l.cls} link={l} />)}</ul>
        <footer className="measure"><span>© 2026 Federico Santini</span><a href="/privacy" onClick={(e) => followLink(e, '/privacy')}>Privacy</a></footer>
      </div>
    </section>
  );
}
