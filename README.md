# Achanta

Juego de conquista en pixel art para 2 a 6 imperios, contra bots o en línea. En gallego, castellano, catalán y euskera.
Se juega en **https://achanta.vercel.app** (Vercel publica solo lo que hay en `main`).

## Reglas en corto

- Cada día das 4 órdenes en secreto (alba, mediodía, tarde y noche) y todo se resuelve a la vez, sin dados.
- **Conquista total:** hasta que queda un solo imperio. Cada bando tiene 3 vidas y pierde una cada vez que capturan a su general; sin vidas, todo lo suyo pasa a quien lo capturó. Quien cae sigue como pirata.
- **Partida rápida:** gana quien acabe un día en la meta de territorios o cumpla su carta; 10 días como mucho.
- Se puede empezar **juntos** (3 territorios y aldeas neutrales) o **repartidos** (se sortea todo el mapa).

## Qué hay en el repositorio

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego completo. **Se genera solo: no se edita a mano.** |
| `src/index.html` | Pantalla, textos y estilos |
| `src/motor.js` | Las reglas y los bots (las usan la web y el servidor) |
| `src/mapa.json` | El mapa en celdas |
| `build.py` | Junta lo de `src/` en `index.html` y copia las reglas al servidor |
| `supabase/` | El modo en línea |
| `tools/xerar-mapa.cjs` | Cómo se generó el mapa (necesita `world-atlas` y `topojson-client`) |

Después de cambiar algo en `src/`: `python3 build.py`. Si cambian las reglas, hay que volver a desplegar también la función `achanta` en Supabase, o la web y el servidor no jugarán igual.

## Modo en línea

Proyecto de Supabase `xogos`, ya montado:

- Tabla `ach_salas` y función SQL `ach_ver` (`supabase/achanta.sql`).
- Edge Function `achanta` (`supabase/functions/achanta/`): crea las salas, guarda cartas y órdenes en secreto y resuelve cada día.
- Las salas sin movimiento en 21 días se borran solas.

Mapa: Natural Earth (dominio público). Tipografía: Jersey 10 (licencia OFL).

by ancho
