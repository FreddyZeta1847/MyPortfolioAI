/**
 * Privacy.tsx
 *
 * The page at /privacy: what happens to a visitor's data on this site and in the chat with Pod (GDPR,
 * art. 13). EVERY LINE MUST MATCH THE CODE AND THE AZURE SETTINGS: api/src/counter.ts (what is
 * counted and for how long), request.ts (the daily code), azure.ts (what is sent to the model),
 * src/pod (what the browser keeps). Change them together.
 */
import { useEffect } from 'react';
import { setMode } from '../../lib/mode';
import { followLink } from '../../lib/router';
import { EMAIL } from '../contact/useCopyEmail';
import './Privacy.css';

const OUT = { rel: 'noopener noreferrer', target: '_blank' };

export default function Privacy() {
  useEffect(() => {
    const before = document.title;
    document.title = 'Privacy — Federico Santini';
    setMode('space'); // the hero's overflow lock must go
    return () => { document.title = before; };
  }, []);
  return (
    <main className="privacy wrap" id="page">
      <a className="pill ghost" href="/" onClick={(e) => followLink(e, '/', 'contact')}>← Back to the site</a>
      <h1>Privacy</h1>
      <p className="lede">The short version: no tracking, no ads, no cookies. If you chat with Pod, your message goes to an AI model run by Microsoft so it can answer you. This site does not save the conversation.</p>

      <h2>Who is responsible</h2>
      <p>Federico Santini, who made this personal site. For anything about your data write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

      <h2>When you visit</h2>
      <p>The site is hosted on Azure Static Web Apps, by Microsoft. Like any web host, it receives your IP address and browser details in order to send you the pages. There are no cookies and no analytics, and the fonts and images come from this site.</p>
      <p>Your browser remembers a few technical facts until you close the tab: that you have seen the opening, that Pod has introduced himself, and whether you hid Pod. They never leave your device.</p>

      <h2>When you chat with Pod</h2>
      <p>Pod is an AI assistant: no person writes or reads the answers as you chat. Please don&apos;t type personal or confidential details. Pod doesn&apos;t need them.</p>
      <dl>
        <dt>Your messages</dt>
        <dd>Your question, with up to three previous exchanges, goes to AI models on Microsoft&apos;s Azure OpenAI service, which find the relevant facts and write the answer. This site does not store the text. It stays in the open page, until you reload or close it. Microsoft does not use it to train its models. Its automatic abuse checks may keep messages they flag, and authorised Microsoft staff may read those. The three ready-made questions are answered in your browser; if you then ask something else, they go along as part of the earlier exchanges.</dd>
        <dt>Your IP address</dt>
        <dd>It becomes a scrambled code that changes every day and is used to limit how many messages one visitor can send. The address itself is not stored. The codes are erased when the first message of a following day arrives. The same code goes to Microsoft with your question, so that abuse can be told apart without knowing who you are.</dd>
        <dt>Counts</dt>
        <dd>Monthly totals only: how many messages, errors and filtered messages, and how often Pod could not answer on a topic such as “availability”. They contain no text, say nothing about you, and are kept to follow costs over time.</dd>
      </dl>

      <h2>Why, and on what basis</h2>
      <p>To answer the questions you choose to ask, and to keep the service from being abused: in both cases the legal basis is legitimate interest (Article 6(1)(f) of the GDPR). Using Pod is optional: nothing on this site requires it. Pod takes no decisions about you. Everything he knows comes from what is already public on this site, in the CV and in the project READMEs.</p>

      <h2>Who receives the data, and where</h2>
      <p>Only Microsoft, which provides the hosting, the AI models and the small table with the counts. The AI resource and the table are in Sweden, and the model may process a message in other EU countries. Microsoft is a US company: for any access from outside the EU it relies on the EU–US Data Privacy Framework and on standard contractual clauses (<a href="https://www.microsoft.com/licensing/docs/view/Microsoft-Products-and-Services-Data-Protection-Addendum-DPA" {...OUT}>its data protection terms</a>).</p>

      <h2>Your rights</h2>
      <p>You can ask for access to your data, for its correction or deletion, for limits on its use, and you can object to it. Write to the address above. As no conversation is stored and the codes are erased with the next day's first message, there will usually be nothing left to find, and the answer will say so. You can also complain to the Italian data protection authority, the <a href="https://www.garanteprivacy.it" {...OUT}>Garante per la protezione dei dati personali</a>.</p>
      <p className="measure">Last updated: 20 December 2026</p>
    </main>
  );
}
