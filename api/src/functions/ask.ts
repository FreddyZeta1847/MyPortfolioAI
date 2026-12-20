/**
 * functions/ask.ts
 *
 * POST /api/ask on Azure: the Functions wrapper around answer(). It passes on only the body and the
 * three headers answer() needs, and writes nothing to the logs.
 */
import { app, type HttpRequest, type HttpResponseInit } from '@azure/functions';
import { answer, refuse } from '../answer';
import { liveParts } from '../live';
import { MAX_BODY } from '../request';
import { addressOf } from '../address';

async function ask(req: HttpRequest): Promise<HttpResponseInit> {
  const parts = liveParts();
  const tooBig = Number(req.headers.get('content-length') ?? 0) > MAX_BODY;
  const { status, text } = !parts ? refuse('off') : tooBig ? refuse('too_long') : await answer({
    method: req.method, contentType: req.headers.get('content-type') ?? '', site: req.headers.get('sec-fetch-site'),
    address: addressOf((name) => req.headers.get(name)), body: await req.text(),
  }, parts);
  return { status, body: text, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } };
}

app.http('ask', { methods: ['POST'], authLevel: 'anonymous', route: 'ask', handler: ask });
