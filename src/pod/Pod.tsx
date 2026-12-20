/**
 * Pod.tsx
 *
 * Pod, the robot assistant, over every page except the hero: the character that jumps around
 * (engine.ts moves it), the line he says once per visit, his chat, and "hide" for the rest of the visit.
 * The conversation lives above the character, so it follows the visitor across pages and to the hero and
 * back. Loaded by App as a separate chunk; if it fails, the site goes on without it.
 */
import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { flushSync } from 'react-dom';
import { useMode } from '../lib/mode';
import { askPod, READY, type Line } from './ask';
import Chat from './Chat';
import { startPod, type Pod as Engine } from './engine';
import PodFigure from './PodFigure';
import './pod.css';

const HIDDEN = 'pod-hidden';
const SPOKE = 'pod-spoke';
const SPEECH_MS = 8000;
const FIRST_JUMP_MS = 1500;
const speechWidth = () => Math.min(236, innerWidth / 2 - 32); // .pod-speech in pod.css, and its distance from him

// sessionStorage can be blocked: then he speaks again, or comes back after a reload
const remembered = (key: string): boolean => { try { return sessionStorage.getItem(key) === '1'; } catch { return false; } };
const remember = (key: string) => { try { sessionStorage.setItem(key, '1'); } catch { /* blocked */ } };

/** The conversation: one question at a time, in memory only. */
function useConversation(onAnswer: () => void) {
  const [lines, setLines] = useState<Line[]>([]);
  const [thinking, setThinking] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const busy = useRef(false);
  const said = useRef<Line[]>([]); // what the model should remember: refusals and errors are left out

  const ask = useCallback(async (question: string) => {
    if (busy.current) return;
    busy.current = true;
    const asked: Line = { role: 'user', content: question };
    const answered = (content: string): Line => ({ role: 'assistant', content });
    const ready = READY.find((r) => r.question === question);
    setLines((l) => [...l, asked]);
    setThinking(!ready);
    const reply = ready ? { text: ready.answer, ok: true } : await askPod([...said.current, asked]);
    if (reply.ok) said.current = [...said.current, asked, answered(reply.text)];
    if (!ready) setAsleep('asleep' in reply && !!reply.asleep);
    setLines((l) => [...l, answered(reply.text)]);
    setThinking(false);
    busy.current = false;
    if (reply.ok) onAnswer();
  }, [onAnswer]);
  return { lines, thinking, asleep, ask };
}

/** Esc closes the chat and nothing else, from anywhere, unless a modal panel is open above it. */
function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || document.querySelector('dialog:modal')) return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, close]);
}

interface CharacterProps { engine: MutableRefObject<Engine | null>; talk: ReturnType<typeof useConversation>; onHide: () => void }

function Character({ engine, talk, onHide }: CharacterProps) {
  const layer = useRef<HTMLDivElement>(null), pod = useRef<HTMLDivElement>(null);
  const squash = useRef<HTMLDivElement>(null), turn = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [speech, setSpeech] = useState<'' | 'left' | 'right'>('');
  const { lines, thinking, asleep, ask } = talk;

  useEffect(() => {
    if (!layer.current || !pod.current || !squash.current || !turn.current) return;
    let quiet = 0;
    engine.current = startPod({ layer: layer.current, pod: pod.current, squash: squash.current, turn: turn.current }, {
      firstJumpMs: FIRST_JUMP_MS, speechWidth,
      onLanded: () => {
        const r = button.current!.getBoundingClientRect(), side = r.left + r.right > innerWidth ? 'left' : 'right';
        const fits = side === 'left' ? r.left > speechWidth() : r.right + speechWidth() < innerWidth;
        // in this very frame: he has just become visible in his new place
        if (remembered(SPOKE)) return flushSync(() => setSpeech((now) => now && fits ? side : ''));
        if (!fits) return; // he will say it from the next place
        remember(SPOKE);
        setSpeech(side);
        quiet = window.setTimeout(() => setSpeech(''), SPEECH_MS);
      },
    });
    return () => { window.clearTimeout(quiet); engine.current?.stop(); engine.current = null; };
  }, [engine]);

  const close = useCallback(() => {
    dialog.current?.close();
    setOpen(false);
    engine.current?.perchOn(null);
    button.current?.focus({ preventScroll: true });
  }, [engine]);
  const show = () => {
    if (open) return close();
    remember(SPOKE);
    setSpeech('');
    setOpen(true);
    dialog.current?.show();
    dialog.current?.querySelector('textarea')?.focus({ preventScroll: true });
    engine.current?.perchOn(dialog.current);
  };
  useEscape(open, close);

  const mood = thinking ? 'thinking' : asleep && open ? 'asleep' : '';
  return (
    <>
      <div className="pod-layer" ref={layer}>
        {/* engine.ts owns the classes of .pod, React the moods on the stand */}
        <div className="pod" ref={pod}>
          <div className={`pod-stand ${mood}`}>
            <div className="pod-squash" ref={squash}>
              <div className="pod-turn" ref={turn}>
                <button type="button" className="pod-button" ref={button} onClick={show} aria-expanded={open}
                  aria-label={open ? 'Close the chat with Pod' : 'Ask Pod, an AI assistant, about Federico'}><PodFigure /></button>
              </div>
            </div>
            {speech && <p className={`pod-speech ${speech}`} aria-hidden="true">I&apos;m an AI. Ask me about Federico&apos;s work.</p>}
            {!open && <button type="button" className="pod-hide" onClick={onHide} aria-label="Hide Pod" title="Hide Pod">×</button>}
          </div>
        </div>
      </div>
      <Chat dialogRef={dialog} lines={lines} thinking={thinking} onAsk={(q) => void ask(q)} onClose={close} onHide={onHide} />
    </>
  );
}

export default function Pod() {
  const inSpace = useMode() === 'space';
  const [hidden, setHidden] = useState(() => remembered(HIDDEN));
  const hide = useCallback(() => { remember(HIDDEN); setHidden(true); }, []);
  const engine = useRef<Engine | null>(null);
  const talk = useConversation(useCallback(() => engine.current?.cheer(), []));
  return inSpace && !hidden ? <Character engine={engine} talk={talk} onHide={hide} /> : null;
}
