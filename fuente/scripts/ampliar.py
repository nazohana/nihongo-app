"""Amplía un dibujo x4 sin que se vea borroso, con Real-ESRGAN animevideov3 (licencia BSD-3) y sin torch: lee los pesos y monta la red en ONNX.
Hace falta `pip install onnx onnxruntime`. Los pesos se bajan solos. Uso: python3 scripts/ampliar.py <entrada> <salida>"""
import os,urllib.request,zipfile,pickle,numpy as np,sys,onnx,onnxruntime as ort
from onnx import helper as h,numpy_helper as nh,TensorProto as T
from PIL import Image
PESOS='/tmp/realesr-animevideov3.pth'
if not os.path.exists(PESOS): urllib.request.urlretrieve('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth',PESOS)
z=zipfile.ZipFile(PESOS);root=z.namelist()[0].split('/')[0]
class S:
  def __init__(s,n): s.n=n
D={'FloatStorage':np.float32,'HalfStorage':np.float16}
class U(pickle.Unpickler):
  def find_class(s,m,n):
    if n=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a: np.lib.stride_tricks.as_strided(st[off:],size,[x*st.itemsize for x in stride]).copy()
    if n in D: return D[n]
    if n=='OrderedDict':
      import collections;return collections.OrderedDict
    raise Exception(m+n)
  def persistent_load(s,p): return np.frombuffer(z.read(f'{root}/data/{p[2]}'),p[1])
w=U(z.open(f'{root}/data.pkl')).load();w=w.get('params',w)
ks=sorted({int(k.split('.')[1]) for k in w});N=[];I=[];x='x'
for k in ks:
  a=w[f'body.{k}.weight'].astype(np.float32);I.append(nh.from_array(a if a.ndim==4 else a.reshape(-1,1,1),f'w{k}'))
  if a.ndim==4: I.append(nh.from_array(w[f'body.{k}.bias'].astype(np.float32),f'b{k}'));N.append(h.make_node('Conv',[x,f'w{k}',f'b{k}'],[f'o{k}'],pads=[1]*4))
  else: N.append(h.make_node('PRelu',[x,f'w{k}'],[f'o{k}']))
  x=f'o{k}'
N+=[h.make_node('DepthToSpace',[x],['d'],blocksize=4,mode='CRD'),h.make_node('Resize',['x','','sc'],['r'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric'),h.make_node('Add',['d','r'],['y'])]
I.append(nh.from_array(np.array([1,1,4,4],np.float32),'sc'))
g=h.make_graph(N,'g',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],I)
s=ort.InferenceSession(h.make_model(g,opset_imports=[h.make_opsetid('',17)],ir_version=8).SerializeToString())
def up(im):
  a=np.asarray(im.convert('RGB')).astype(np.float32).transpose(2,0,1)/255;H,W=a.shape[1:];out=np.zeros((3,H*4,W*4),np.uint8)
  p=np.pad(a,((0,0),(16,16),(16,16)),'reflect')
  for y in range(0,H,256):
    for x in range(0,W,256):
      hh=min(256,H-y);ww=min(256,W-x);r=s.run(None,{'x':p[None,:,y:y+hh+32,x:x+ww+32]})[0][0]
      out[:,y*4:(y+hh)*4,x*4:(x+ww)*4]=(np.clip(r[:,64:64+hh*4,64:64+ww*4],0,1)*255+.5)
  return Image.fromarray(out.transpose(1,2,0))
if __name__=='__main__': up(Image.open(sys.argv[1])).save(sys.argv[2])
