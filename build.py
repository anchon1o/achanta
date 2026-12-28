"""Xera index.html e o motor do servidor a partir de src/. Uso: python3 build.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).parent
S = R / 'src'
mapa = (S / 'mapa.json').read_text()
motor = (S / 'motor.js').read_text()
fonte = base64.b64encode((S / 'jersey-10.woff2').read_bytes()).decode()
(R / 'index.html').write_text((S / 'index.html').read_text().replace('/*F1*/', fonte).replace('/*MAP*/', mapa).replace('/*ENGINE*/', motor))
(R / 'supabase/functions/achanta/motor.js').write_text(
    '/* XERADO por build.py a partir de src/motor.js: non editar aqui */\nconst MAP={ids:' + json.dumps(json.loads(mapa)['ids']) + '};\n' + motor
    + '\nexport{newGame,dawn,night,resolve,botPlan,clone,count,ADJ,NT,OBJ};\n')
print('feito')
