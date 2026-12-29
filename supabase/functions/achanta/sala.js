/* Achanta · modo en liña. Toda a lóxica das salas vive aquí, no servidor:
   as cartas e as ordes son secretas ata que se resolve o día, e ninguén pode tocar o estado.
   db = {ler(id), crear(fila), gardar(id, rev, cambios) -> true|false, limpar()} */
import { newGame, dawn, night, resolve, seed, planOf, span, clone, useMap, ADJ, NT, MAPS, ERAS } from './motor.js';

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const azar = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => abc[b % abc.length]).join('');
const limpo = (x) => String(x ?? '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
const TEMPOS = [60, 120, 86400];
const erro = (e) => ({ erro: e });
const FILME = 25; // segundos de cortesía para ver a película do día

/* Só pasan ordes ben feitas */
function plano(plan, s, p) {
  if (!Array.isArray(plan)) return [null, null, null, null];
  const int = (x) => Number.isInteger(x) && x >= 0 && x < NT;
  let raid = false;
  const [a, z] = span(s);
  return [0, 1, 2, 3].map((i) => {
    const o = plan[i];
    if (!o || !int(o.t) || i < a || i >= z) return null;
    if (s.out[p]) { if (o.k !== 'raid' || raid) return null; raid = true; return { k: 'raid', t: o.t }; }
    if (o.k === 'ray') return s.era === 'futura' ? { k: 'ray', t: o.t } : null;
    if (o.k === 'dig' && s.nowall) return null;
    if (o.k === 're' || o.k === 'dig') return { k: o.k, t: o.t };
    if (o.k !== 'mv' || !int(o.to) || o.to === o.t) return null;
    const veciño = ADJ[o.t].includes(o.to);
    if (o.fly) return veciño || s.era !== 'moderna' ? null : { k: 'mv', t: o.t, to: o.to, fly: true };
    return veciño ? { k: 'mv', t: o.t, to: o.to, all: !!o.all } : null;
  });
}
const humano = (e, p) => !e.seats[p].bot && !e.seats[p].auto;
const falta = (e, seg) => e.seats.some((_, p) => humano(e, p) && !e.s.out[p] && !seg.plans[p]);

/* Resolve unha quenda: o día enteiro ou, coa regra das metades, medio día (a noite só chega tras a segunda). Quen non mandou ordes a tempo, xoga por el un bot */
function dia(e, seg) {
  const s = clone(e.s); s.obj = seg.obj;
  if (s.dice) s.dice = seed(); // os dados sortéanse agora: a semente que se ve antes de xogar non serve para adiviñar
  const plans = e.seats.map((x, p) => {
    if (seg.plans[p]) { x.faltas = 0; return seg.plans[p]; }
    if (!x.bot && !x.auto && !s.out[p] && ++x.faltas >= 2) x.auto = true; // dúas ausencias seguidas: non se espera máis
    return s.out[p] ? [null, null, null, null] : planOf(s, p);
  });
  const antes = { ...clone(e.s), dice: s.dice, obj: null };
  const [a, z] = span(s), mid = !!s.half && !a;
  for (let i = a; i < z; i++) resolve(s, plans.map((x) => x[i]));
  let fin = false, rb = null;
  if (mid) s.mom = 2;
  else {
    if (s.half) s.mom = 0;
    fin = night(s);
    if (!fin) { s.day++; const r = dawn(s); rb = { reb: [...r], bonus: r.bonus, cards: r.cards, guard: r.guard }; }
  }
  e.last = { dia: antes.day, mom: a, mid, s: antes, plans, rb };
  e.s = { ...s, obj: null };
  e.enviadas = []; seg.plans = {};
  if (fin) { e.fase = 'fin'; e.obj = seg.obj; }
  return fin;
}
const prazo = (e, filme = true) => new Date(Date.now() + (e.cfg.tempo + (filme && e.cfg.tempo < 3600 ? FILME : 0)) * 1000).toISOString();
function resolver(e, seg) {
  let fin = dia(e, seg);
  // sen persoas vivas na partida, remátana os bots
  for (let q = 0; !fin && q < 40 && !e.seats.some((_, p) => humano(e, p) && !e.s.out[p]); q++) fin = dia(e, seg);
  return fin ? null : prazo(e);
}

export async function xogar(b, db) {
  if (!b || typeof b !== 'object') return erro('datos');
  if (b.accion === 'crear') {
    const nome = limpo(b.nome); if (!nome) return erro('nome');
    const cfg = { modo: b.modo === 'rapida' ? 'rapida' : 'total', ini: b.ini === 'repartido' ? 'repartido' : 'xuntos', sorte: b.sorte === 'contas' ? 'contas' : 'dados', mit: !!b.mit, nm: !!b.nm, cg: !!b.cg, mapa: Object.hasOwn(MAPS, b.mapa) ? b.mapa : 'mundo', era: ERAS.includes(b.era) ? b.era : 'antiga', np: Math.min(6, Math.max(2, b.np | 0)), tempo: TEMPOS.includes(b.tempo) ? b.tempo : 120 };
    const tok = crypto.randomUUID();
    await db.limpar();
    for (let q = 0; q < 6; q++) {
      const id = azar(5, ABC);
      if (await db.crear({ id, rev: 1, estado: { fase: 'sala', cfg, seats: [{ nome, bot: false, faltas: 0 }], enviadas: [] }, segredo: { tok: [tok], plans: {} } })) return { id, tok, asento: 0 };
    }
    return erro('repetir');
  }
  const id = String(b.id ?? '').toUpperCase().slice(0, 8);
  for (let q = 0; q < 8; q++) { // se alguén gardou á vez, volve ler e repite
    const f = await db.ler(id);
    if (!f) return erro('sala');
    useMap(f.estado.cfg.mapa); // de aquí a gardar non hai esperas: ningunha outra sala pode cambiar o mapa polo medio
    const e = f.estado, seg = f.segredo, p = b.tok ? seg.tok.indexOf(b.tok) : -1;
    let limite = f.limite, ret = { ok: true };
    if (b.accion === 'unirse') {
      if (p >= 0) return { id, tok: b.tok, asento: p };
      if (e.fase !== 'sala') return erro('empezada');
      if (e.seats.length >= e.cfg.np) return erro('chea');
      const nome = limpo(b.nome); if (!nome) return erro('nome');
      const tok = crypto.randomUUID();
      e.seats.push({ nome, bot: false, faltas: 0 }); seg.tok.push(tok);
      ret = { id, tok, asento: e.seats.length - 1 };
    } else if (p < 0) return erro('permiso');
    else if (b.accion === 'eu') return { asento: p, carta: seg.obj?.[p] ?? null, plan: seg.plans[p] ?? null };
    else if (b.accion === 'comezar') {
      if (p !== 0) return erro('permiso');
      if (e.fase !== 'sala') return { ok: true };
      while (e.seats.length < e.cfg.np) { e.seats.push({ nome: '', bot: true, faltas: 0 }); seg.tok.push(null); }
      const s = newGame(e.cfg.np, e.cfg.modo, e.cfg.ini, e.cfg.mapa, e.cfg.era, e.cfg.sorte === 'dados', { half: e.cfg.mit, nowall: e.cfg.nm, cardwin: e.cfg.cg }); dawn(s);
      seg.obj = s.obj; seg.plans = {}; e.s = { ...s, obj: null }; e.fase = 'xogo'; e.last = null; e.enviadas = []; delete e.obj;
      e.partida = (e.partida || 0) + 1; limite = prazo(e);
    } else if (b.accion === 'enviar') {
      if (e.fase !== 'xogo' || b.dia !== e.s.day || (b.mom | 0) !== (e.s.mom | 0)) return erro('tarde');
      seg.plans[p] = plano(b.plan, e.s, p); e.seats[p].auto = false; e.seats[p].faltas = 0;
      if (!e.enviadas.includes(p)) e.enviadas.push(p);
      if (!falta(e, seg)) limite = resolver(e, seg);
    } else if (b.accion === 'tic') {
      if (e.fase !== 'xogo' || b.dia !== e.s.day || (b.mom | 0) !== (e.s.mom | 0) || Date.now() < Date.parse(limite)) return { ok: true };
      limite = resolver(e, seg);
    } else if (b.accion === 'sair') {
      if (e.fase === 'sala') { if (p === 0) return erro('permiso'); e.seats.splice(p, 1); seg.tok.splice(p, 1); }
      else { e.seats[p].bot = true; if (e.fase === 'xogo' && !falta(e, seg)) limite = resolver(e, seg); }
    } else if (b.accion === 'outra') {
      if (e.fase !== 'fin') return { ok: true };
      const vivos = e.seats.map((x, i) => i).filter((i) => !e.seats[i].bot);
      e.seats = vivos.map((i) => ({ nome: e.seats[i].nome, bot: false, faltas: 0 })); seg.tok = vivos.map((i) => seg.tok[i]);
      seg.plans = {}; seg.obj = null; e.fase = 'sala'; e.s = null; e.last = null; e.enviadas = []; delete e.obj; limite = null;
    } else return erro('accion');
    if (await db.gardar(id, f.rev, { estado: e, segredo: seg, limite })) return ret;
  }
  return erro('repetir');
}
