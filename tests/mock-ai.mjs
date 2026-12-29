/** Stands in for the AI service during tests: node tests/mock-ai.mjs 3999, then ANTHROPIC_BASE_URL=http://localhost:3999 */
import { createServer } from 'node:http';

createServer((request, response) => {
  let body = '';
  request.on('data', (part) => { body += part; });
  request.on('end', () => {
    const send = (status, data) => { response.writeHead(status, { 'content-type': 'application/json' }); response.end(JSON.stringify(data)); };
    if (request.url !== '/v1/messages' || !request.headers.authorization) return send(401, { type: 'error', error: { type: 'authentication_error', message: 'no key' } });
    const { output_config, messages, model } = JSON.parse(body);
    const asked = JSON.stringify(messages);
    if (asked.includes('PANNE')) return send(400, { type: 'error', error: { type: 'invalid_request_error', message: 'mock failure' } });
    const text = output_config?.format
      ? JSON.stringify({ headline: 'Titre écrit par le faux service', body: asked.includes('"type":"image"') ? 'Photo reçue.' : 'Texte.', cta: 'Commandez', hashtags: ['#Test'], ideas: [] })
      : 'Analyse écrite par le faux service.';
    send(200, { id: 'msg_test', type: 'message', role: 'assistant', model, content: asked.includes('REFUS') ? [] : [{ type: 'text', text }], stop_reason: asked.includes('REFUS') ? 'refusal' : 'end_turn', stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } });
  });
}).listen(Number(process.argv[2] ?? 3999));
