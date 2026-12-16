/**
 * TelTec Net — Worker del sitio
 * - POST /api/chat → asistente T&T con IA (Workers AI, Llama 3.3 70B)
 * - todo lo demás → archivos estáticos de public/
 */
import { SYSTEM_PROMPT } from './prompt.js';

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const MAX_HISTORY = 12;     // mensajes de contexto que se envían al modelo
const MAX_CHARS = 600;      // largo máximo de cada mensaje

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

async function chat(request, env) {
  if (request.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'JSON inválido' }, 400); }

  const history = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (!history.length || history[history.length - 1].role !== 'user') {
    return json({ error: 'Falta el mensaje del usuario' }, 400);
  }

  try {
    const result = await env.AI.run(MODEL, {
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
      max_tokens: 350,
      temperature: 0.4,
    });
    const reply = (result?.response || '').trim();
    if (!reply) throw new Error('Respuesta vacía');
    return json({ reply });
  } catch (err) {
    console.error('Error de IA:', err);
    return json({ error: 'El asistente no está disponible en este momento' }, 503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') return chat(request, env);
    return env.ASSETS.fetch(request);
  },
};
