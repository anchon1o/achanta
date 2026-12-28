// Edge Function "achanta" (proxecto xogos). A lóxica está en sala.js e as regras en motor.js.
import { xogar } from './sala.js';

const URL_BD = Deno.env.get('SUPABASE_URL') + '/rest/v1/ach_salas';
const CLAVE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: CLAVE, Authorization: 'Bearer ' + CLAVE, 'Content-Type': 'application/json' };
const q = encodeURIComponent;
const db = {
  async ler(id: string) { const r = await fetch(`${URL_BD}?id=eq.${q(id)}`, { headers: H }); if (!r.ok) throw new Error('bd ' + r.status); return (await r.json())[0] ?? null; },
  async crear(f: unknown) { const r = await fetch(URL_BD, { method: 'POST', headers: H, body: JSON.stringify(f) }); await r.body?.cancel(); if (r.status === 409) return false; if (!r.ok) throw new Error('bd ' + r.status); return true; },
  async gardar(id: string, rev: number, c: Record<string, unknown>) {
    const r = await fetch(`${URL_BD}?id=eq.${q(id)}&rev=eq.${rev}&select=rev`, { method: 'PATCH', headers: { ...H, Prefer: 'return=representation' }, body: JSON.stringify({ ...c, rev: rev + 1, actualizada: new Date().toISOString() }) });
    if (!r.ok) throw new Error('bd ' + r.status); return (await r.json()).length === 1;
  },
  // as salas sen movemento en 21 días bórranse soas
  async limpar() { const r = await fetch(`${URL_BD}?actualizada=lt.${q(new Date(Date.now() - 21 * 864e5).toISOString())}`, { method: 'DELETE', headers: H }); await r.body?.cancel(); },
};
const C = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: C });
  let res: unknown;
  try {
    const txt = await req.text();
    res = txt.length > 4000 ? { erro: 'datos' } : await xogar(JSON.parse(txt), db);
  } catch (e) { console.error(e); res = { erro: 'servidor' }; }
  return new Response(JSON.stringify(res), { headers: { ...C, 'Content-Type': 'application/json' } });
});
