"""Xera index.html e o motor do servidor a partir de src/. Uso: python3 build.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).parent
S = R / 'src'
ORDE = ['mundo', 'mundo42', 'glaciar', 'espana', 'europa', 'eeuu', 'africa', 'hiboria', 'sono', 'gulliver', 'panxea', 'corpo', 'galicia', 'mare', 'odisea', 'oz', 'marte', 'inferno']
mapas = {k: json.loads((S / 'mapas' / f'{k}.json').read_text()) for k in ORDE}
motor = (S / 'motor.js').read_text()
fonte = base64.b64encode((S / 'jersey-10.woff2').read_bytes()).decode()
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
(R / 'index.html').write_text((S / 'index.html').read_text().replace('/*F1*/', fonte).replace('/*MAPS*/', js(mapas)).replace('/*ENGINE*/', motor))
# o servidor non debuxa: só precisa as regras de cada mapa
regras = {k: {c: v for c, v in m.items() if c not in ('rle', 'cen', 'W', 'H', 'det', 'eyes')} for k, m in mapas.items()}
(R / 'supabase/functions/achanta/motor.js').write_text(
    '/* XERADO por build.py a partir de src/motor.js: non editar aqui */\nconst MAPS=' + js(regras) + ';\n' + motor
    + '\nexport{newGame,useMap,dawn,night,resolve,seed,botPlan,planOf,span,clone,count,ADJ,NT,OBJ,MAPS,ERAS};\n')
print('feito')
