/**
 * Chat.tsx
 *
 * The panel where one talks to Pod: a non-modal <dialog> (the page stays usable) at the bottom right,
 * a sheet from the bottom on phones. Conversation, three questions ready to click, the text field, and
 * the notice that Pod is an AI. Only text is ever rendered: an answer's one link comes from a closed list.
 */
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import { navigate } from '../lib/router';
import { scrollToElement } from '../lib/scrollTo';
import { MAX_QUESTION, READY, splitAnswer, type Line, type Link } from './ask';

interface Props {
  dialogRef: RefObject<HTMLDialogElement>;
  lines: Line[];
  thinking: boolean;
  onAsk: (question: string) => void;
  onClose: () => void;
  onHide: () => void;
}

const phone = () => matchMedia('(max-width: 760px)').matches;

function go(link: Link) {
  const home = window.location.pathname === '/';
  if (link.section && home) scrollToElement(link.section, 0);
  else navigate(link.to, link.section);
}

function Answer({ content, onFollow }: { content: string; onFollow: () => void }) {
  const { text, link } = splitAnswer(content);
  const follow = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(link!);
    onFollow();
  };
  return (
    <div className="pod-answer">
      {/* every word fades in on its own; a screen reader still gets the whole answer at once */}
      <p>{text.split(/(\s+)/).map((word, i) => (/\S/.test(word) ? <span key={i} style={{ animationDelay: `${Math.min(i * 14, 1200)}ms` }}>{word}</span> : word))}</p>
      {link && <a className="pod-link" href={link.to + (link.section ? `#${link.section}` : '')} onClick={follow}>{link.label} <span aria-hidden="true">→</span></a>}
    </div>
  );
}

/** Keeps the sheet above the phone's keyboard, which covers fixed elements without resizing the page. */
function useKeyboardRoom(dialogRef: RefObject<HTMLDialogElement>) {
  useEffect(() => {
    const screen = window.visualViewport;
    if (!screen) return;
    const fit = () => dialogRef.current?.style.setProperty('--keyboard', `${Math.max(0, Math.round(innerHeight - screen.height - screen.offsetTop))}px`);
    screen.addEventListener('resize', fit);
    screen.addEventListener('scroll', fit);
    return () => { screen.removeEventListener('resize', fit); screen.removeEventListener('scroll', fit); };
  }, [dialogRef]);
}

function Question({ thinking, onAsk }: Pick<Props, 'thinking' | 'onAsk'>) {
  const [draft, setDraft] = useState('');
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const question = draft.trim();
    if (!question || thinking) return;
    setDraft('');
    onAsk(question);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };
  return (
    <form className="pod-form" onSubmit={send}>
      <textarea rows={1} maxLength={MAX_QUESTION} value={draft} placeholder="Ask about Federico…" aria-label="Your question"
        autoComplete="off" enterKeyHint="send" onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} />
      <button type="submit" aria-label="Send" disabled={!draft.trim() || thinking}><span aria-hidden="true">↑</span></button>
    </form>
  );
}

export default function Chat({ dialogRef, lines, thinking, onAsk, onClose, onHide }: Props) {
  const log = useRef<HTMLDivElement>(null);
  useKeyboardRoom(dialogRef);
  useEffect(() => {
    // the newest question at the top: a long answer is read from its start
    const questions = log.current?.querySelectorAll<HTMLElement>('.pod-question');
    const last = questions?.[questions.length - 1];
    if (last && log.current) log.current.scrollTop = last.offsetTop - log.current.offsetTop - 6;
  }, [lines, thinking]);

  const asked = new Set(lines.map((l) => l.content));
  const ready = READY.filter((r) => !asked.has(r.question));
  return (
    <dialog className="pod-chat" ref={dialogRef} aria-labelledby="pod-name" aria-describedby="pod-hello">
      <header>
        <h2 id="pod-name">Pod <small>AI assistant</small></h2>
        <button type="button" className="pod-x" onClick={onClose} aria-label="Close the chat">×</button>
      </header>
      <div className="pod-scroll" tabIndex={0} role="region" aria-label="Conversation with Pod" ref={log}>
        <div role="log">
          <p id="pod-hello">Hi, I&apos;m Pod, an AI assistant. Ask me about Federico&apos;s projects, skills or experience.</p>
          {lines.map((l, i) => (l.role === 'user'
            ? <p key={i} className="pod-question"><span className="pod-sr">You asked: </span>{l.content}</p>
            : <Answer key={i} content={l.content} onFollow={() => { if (phone()) onClose(); }} />))}
          {thinking && <p className="pod-wait">Looking through the atlas…</p>}
        </div>
        {ready.length > 0 && !thinking && (
          <ul className="pod-ready" aria-label="Questions to start from">
            {ready.map((r) => <li key={r.question}><button type="button" onClick={() => onAsk(r.question)}>{r.question}</button></li>)}
          </ul>
        )}
      </div>
      <Question thinking={thinking} onAsk={onAsk} />
      <p className="pod-notice">
        Pod is an AI and can be wrong. Please don&apos;t share personal or confidential details. This site doesn&apos;t save your chat.{' '}
        <a href="/privacy" onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); navigate('/privacy'); if (phone()) onClose(); } }}>Privacy</a>
        {' · '}<button type="button" onClick={onHide}>Hide Pod</button>
      </p>
    </dialog>
  );
}
