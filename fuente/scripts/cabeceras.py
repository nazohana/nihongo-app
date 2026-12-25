"""Cabeceras de las páginas de subtema, categoría y alfabeto, y del karaoke: public/heads/<id>.webp, 1200x900.

Las tarjetas (public/subs, public/cards y las canciones de public/media) miden 360 px y a todo el ancho se verían borrosas. Aquí se
recorta el mismo dibujo de su lámina original (cabeceras.json: lámina y recuadro) y se amplía x4 con
Real-ESRGAN para dibujos, sin GPU (unos 2 s cada uno). Se mezcla con la ampliación normal para
conservar el grano de papel.

    pip install numpy pillow onnx onnxruntime
    curl -LO https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth
    python3 scripts/cabeceras.py realesr-animevideov3.pth [id…]

Al añadir un subtema, pon su lámina y recuadro en cabeceras.json. Si no está ahí, parte de la tarjeta.
Las láminas están en /mnt/project-files/nihongo-app.
"""
import json
import pickle
import sys
import zipfile
from collections import OrderedDict
from pathlib import Path

import numpy as np
import onnxruntime as ort
from onnx import TensorProto, helper, numpy_helper
from PIL import Image

HERE = Path(__file__).parent
PUBLIC = HERE.parent / 'public'
SHEETS = Path('/mnt/project-files/nihongo-app')
SIZE = (1200, 900)
# De dónde sale el recorte 4:3 dentro del cuadrado: 0 arriba, 1 abajo
FOCUS = {**dict.fromkeys('t01s4 t04s2 t07s3 t12s3 t16s3 t22s1 t22s2 t00s3 t23s3 usagi kagome komoriuta momotaro katatsumuri'.split(), 0), **dict.fromkeys('t05s1 t10s3 t01s3'.split(), 1)}
DEFAULT_FOCUS = .35
# Sin lámina original: parten de la tarjeta
NO_SHEET = 'voc-naturaleza musunde chocho momotaro usagikame hato katatsumuri sakura'.split()


def load_model(path):
    """Monta la red en ONNX a partir de los pesos, sin instalar torch."""
    z = zipfile.ZipFile(path)
    root = z.namelist()[0].split('/')[0]

    class Weights(pickle.Unpickler):
        def find_class(self, module, name):
            if name == '_rebuild_tensor_v2':
                return lambda st, off, size, *_: np.frombuffer(z.read(f'{root}/data/{st[2]}'), st[1])[off:off + int(np.prod(size))].reshape(size)
            known = {'FloatStorage': np.float32, 'HalfStorage': np.float16, 'OrderedDict': OrderedDict}
            return known[name]

        def persistent_load(self, pid):
            return pid

    d = Weights(z.open(f'{root}/data.pkl')).load()
    d = d.get('params', d)
    nodes, init, cur = [], [], 'x'
    for i in sorted({int(k.split('.')[1]) for k in d}):
        w = d[f'body.{i}.weight'].astype(np.float32)
        if w.ndim == 4:
            init += [numpy_helper.from_array(w, f'w{i}'), numpy_helper.from_array(d[f'body.{i}.bias'].astype(np.float32), f'b{i}')]
            nodes.append(helper.make_node('Conv', [cur, f'w{i}', f'b{i}'], [f'o{i}'], pads=[1] * 4))
        else:
            init.append(numpy_helper.from_array(w.reshape(-1, 1, 1), f'w{i}'))
            nodes.append(helper.make_node('PRelu', [cur, f'w{i}'], [f'o{i}']))
        cur = f'o{i}'
    init.append(numpy_helper.from_array(np.array([1, 1, 4, 4], np.float32), 'x4'))
    nodes += [
        helper.make_node('DepthToSpace', [cur], ['detail'], blocksize=4, mode='CRD'),
        helper.make_node('Resize', ['x', '', 'x4'], ['base'], mode='nearest', nearest_mode='floor', coordinate_transformation_mode='asymmetric'),
        helper.make_node('Add', ['detail', 'base'], ['y']),
    ]
    io = [helper.make_tensor_value_info(n, TensorProto.FLOAT, [1, 3, None, None]) for n in 'xy']
    model = helper.make_model(helper.make_graph(nodes, 'sr', io[:1], io[1:], init), opset_imports=[helper.make_opsetid('', 17)])
    model.ir_version = 8
    return ort.InferenceSession(model.SerializeToString())


def enlarge(net, im, size=SIZE):
    x = np.asarray(im, np.float32).transpose(2, 0, 1)[None] / 255
    y = net.run(None, {'x': x})[0][0].transpose(1, 2, 0)
    sharp = Image.fromarray((y.clip(0, 1) * 255 + .5).astype(np.uint8)).resize(size, Image.LANCZOS)
    return Image.blend(sharp, im.resize(size, Image.LANCZOS), .25)


def main():
    net = load_model(sys.argv[1])
    boxes = json.loads((HERE / 'cabeceras.json').read_text())
    out = PUBLIC / 'heads'
    out.mkdir(exist_ok=True)
    for name in sys.argv[2:] or [*boxes, *NO_SHEET]:
        if name in boxes:
            sheet, x0, y0, x1, y1 = boxes[name]
            im = Image.open(SHEETS / sheet).convert('RGB').crop((x0, y0, x1, y1))
        else:
            im = Image.open(next(p for p in (PUBLIC / 'subs' / f'{name}.webp', PUBLIC / 'cards' / f'{name}.webp', PUBLIC / 'media' / f'{name}.webp') if p.exists())).convert('RGB')
        im.thumbnail((640, 640), Image.LANCZOS)
        w, h = im.size
        tall = round(w * SIZE[1] / SIZE[0])
        top = round((h - tall) * FOCUS.get(name, DEFAULT_FOCUS))
        enlarge(net, im.crop((0, top, w, top + tall))).save(out / f'{name}.webp', quality=66, method=6)


if __name__ == '__main__':
    main()
