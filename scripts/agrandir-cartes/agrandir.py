import onnxruntime as ort, numpy as np, sys, os, time
from PIL import Image
so=ort.SessionOptions(); so.intra_op_num_threads=2
sess=ort.InferenceSession('/tmp/esr/anime.onnx',so,providers=['CPUExecutionProvider'])
def up(path,out):
    im=Image.open(path).convert('RGBA'); a=np.asarray(im).astype(np.float32)/255
    rgb=a[...,:3]; al=im.getchannel('A')
    pad=8; x=np.pad(rgb,((pad,pad),(pad,pad),(0,0)),mode='edge').transpose(2,0,1)[None]
    y=sess.run(None,{'input':x})[0][0].transpose(1,2,0)[pad*4:-pad*4,pad*4:-pad*4]
    y=(np.clip(y,0,1)*255+0.5).astype(np.uint8)
    A=al.resize((im.width*4,im.height*4),Image.BICUBIC)
    o=Image.fromarray(y,'RGB'); o.putalpha(A); o.save(out)
for p in sys.argv[1:]:
    t=time.time(); n=os.path.basename(p); up(p,'/tmp/esr/up/'+n); print(n,round(time.time()-t,1),flush=True)
