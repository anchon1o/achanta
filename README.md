# Achanta

Juego de conquista en pixel art para 2 a 6 imperios, contra bots o en línea. En gallego, castellano, catalán y euskera.
Se juega en **https://achanta.vercel.app** (Vercel publica solo lo que hay en `main`).

## Reglas en corto

- Cada día das 4 órdenes en secreto (alba, mediodía, tarde y noche) y todo se resuelve a la vez.
- **Conquista total:** gana el último imperio en pie, o quien acabe un día con 2 de cada 3 territorios (los demás achantan). Cada bando tiene 3 vidas y pierde una si capturan a su general, como mucho una cada dos días; el general vuelve con 5 tropas. Sin vidas, todo lo suyo pasa a quien lo capturó y sigue como pirata.
- **Cuentas:** tropas +2 si está el general y +4 si hay defensa. El mayor gana y pierde lo que sumaba el segundo; los extras paran golpes, pero no son tropas. Caben 15 tropas por territorio.
- **Con dados (de serie) o sin suerte:** con dados, cuando chocan dos imperios cada uno tira un dado y lo suma; si empatan, repiten. Las aldeas no tiran. En línea, el servidor sortea los dados al resolver el día, así que nadie puede verlos antes.
- **Reglas a prueba** (se eligen al crear la partida): *Día en 2 partes* (2 órdenes, se ve qué pasa y otras 2), *Sin muralla* y *Carta gana* (en conquista total, quien acabe un día con los 6 territorios de su carta gana).
- **Contra la plaga** (prototipo, solo contra bots y en solitario): no hay rivales; los focos de plaga crecen cada noche y, si uno de nivel 3 tiene que crecer, hay un brote que contagia a los vecinos. Se gana completando la carta (la vacuna) o dejando el mapa sin focos; se pierde con 7 brotes.
- **Épocas:** antigua (solo vecinos), moderna (un avión al día: llega la mitad) y futura (un rayo al día: quema la mitad, 5 como mucho).
- **Mapas:** Mundo (27), Mundo 42, España (50 provincias), Europa (34), EE. UU. (42), África (36), Glaciación (37: el mundo hace 20 000 años, con el mar más bajo), Hiboria (42), El Sueño, Gulliver, Pangea, El cuerpo, Galicia, Roma, Odisea, Oz (42), Marte e Infierno. En los de 42 basta alrededor de la mitad para ganar, y en España con el 42 %. En Hiboria, El Sueño, Gulliver, Pangea y El cuerpo cada jugador lleva un pueblo distinto, todos con la misma fuerza. Las épocas se eligen en los mapamundis, España, Europa, EE. UU. y África. Por mar se pasa solo por las rutas de puntos.
- **Partida rápida:** gana quien acabe un día en la meta de territorios o cumpla su carta; 10 días como mucho.
- Se puede empezar **juntos** (3 territorios y aldeas neutrales) o **repartidos** (se sortea todo el mapa).

## Qué hay en el repositorio

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego completo. **Se genera solo: no se edita a mano.** |
| `src/index.html` | Pantalla, textos y estilos |
| `src/motor.js` | Las reglas y los bots (las usan la web y el servidor) |
| `src/mapas/*.json` | Los mapas: celdas, conexiones, zonas, cartas y salidas |
| `build.py` | Junta lo de `src/` en `index.html` y copia las reglas al servidor |
| `supabase/` | El modo en línea |
| `tools/` | Cómo se generaron los mapas (`mundo.cjs`, `mapas.cjs`) y las salidas igualadas (`saidas.cjs`) |

Después de cambiar algo en `src/`: `python3 build.py`. Si cambian las reglas, hay que volver a desplegar también la función `achanta` en Supabase, o la web y el servidor no jugarán igual.

## Modo en línea

Proyecto de Supabase `xogos`, ya montado:

- Tabla `ach_salas` y función SQL `ach_ver` (`supabase/achanta.sql`).
- Edge Function `achanta` (`supabase/functions/achanta/`): crea las salas, guarda cartas y órdenes en secreto y resuelve cada día.
- Las salas sin movimiento en 21 días se borran solas.

Mapas: Natural Earth (dominio público) y municipios y provincias de es-atlas (datos del IGN), estados de us-atlas (Census Bureau) y batimetría de Natural Earth (dominio público). Los de la Odisea, Oz, Marte e Infierno son dibujos propios; Homero, Dante, Swift y los libros de Oz de L. Frank Baum son de dominio público. Los de Robert E. Howard (m. 1936) y H. P. Lovecraft (m. 1937) lo son en España; en otros países conviene comprobarlo. No se usa el nombre de Conan, que es marca. Tipografía: Jersey 10 (licencia OFL).

by ancho
