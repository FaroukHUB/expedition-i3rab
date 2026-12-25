import zipfile, pickle, numpy as np, onnx
from onnx import helper, TensorProto, numpy_helper
z=zipfile.ZipFile('/tmp/esr/anime.pth'); pre='archive/'
class St:  # storage placeholder
    def __init__(s,key,dtype): s.key=key; s.dtype=dtype
class Unp(pickle.Unpickler):
    def find_class(s,mod,name):
        if name=='_rebuild_tensor_v2':
            def rb(st,off,size,stride,*a):
                buf=np.frombuffer(z.read(pre+'data/'+st.key),dtype=st.dtype)
                n=int(np.prod(size)) if size else 1
                return np.lib.stride_tricks.as_strided(buf[off:],shape=size,strides=[x*buf.itemsize for x in stride]).copy() if size else buf[off:off+1].copy()
            return rb
        if name=='FloatStorage': return np.float32
        if mod=='collections' and name=='OrderedDict':
            import collections; return collections.OrderedDict
        return super().find_class(mod,name)
    def persistent_load(s,pid):
        _,typ,key,loc,n=pid; return St(key,np.float32)
sd=Unp(z.open(pre+'data.pkl')).load()
sd=sd.get('params_ema',sd.get('params',sd))
print(len(sd), list(sd)[:3])
nodes=[];inits=[];cnt=[0]
def nm(p): cnt[0]+=1; return f'{p}_{cnt[0]}'
def conv(x,key):
    w=sd[key+'.weight'];b=sd[key+'.bias']
    inits.append(numpy_helper.from_array(w.astype(np.float32),key+'.w')); inits.append(numpy_helper.from_array(b.astype(np.float32),key+'.b'))
    o=nm('c'); nodes.append(helper.make_node('Conv',[x,key+'.w',key+'.b'],[o],pads=[1,1,1,1],kernel_shape=[3,3])); return o
def lrelu(x): o=nm('l'); nodes.append(helper.make_node('LeakyRelu',[x],[o],alpha=0.2)); return o
def cat(xs): o=nm('cat'); nodes.append(helper.make_node('Concat',xs,[o],axis=1)); return o
inits.append(numpy_helper.from_array(np.array(0.2,np.float32),'k02'))
def scaleadd(a,b): m=nm('m'); nodes.append(helper.make_node('Mul',[a,'k02'],[m])); o=nm('a'); nodes.append(helper.make_node('Add',[m,b],[o])); return o
def add(a,b): o=nm('a'); nodes.append(helper.make_node('Add',[a,b],[o])); return o
def rdb(x,p):
    x1=lrelu(conv(x,p+'.conv1')); x2=lrelu(conv(cat([x,x1]),p+'.conv2')); x3=lrelu(conv(cat([x,x1,x2]),p+'.conv3'))
    x4=lrelu(conv(cat([x,x1,x2,x3]),p+'.conv4')); x5=conv(cat([x,x1,x2,x3,x4]),p+'.conv5'); return scaleadd(x5,x)
nb=len({k.split('.')[1] for k in sd if k.startswith('body.')}); print('blocks',nb)
f=conv('input','conv_first'); h=f
for i in range(nb):
    r=h
    for j in (1,2,3): r=rdb(r,f'body.{i}.rdb{j}')
    h=scaleadd(r,h)
f=add(f,conv(h,'conv_body'))
inits.append(numpy_helper.from_array(np.array([1,1,2,2],np.float32),'sc2'))
def up(x): o=nm('u'); nodes.append(helper.make_node('Resize',[x,'','sc2'],[o],mode='nearest')); return o
f=lrelu(conv(up(f),'conv_up1')); f=lrelu(conv(up(f),'conv_up2'))
out=conv(lrelu(conv(f,'conv_hr')),'conv_last')
nodes.append(helper.make_node('Identity',[out],['output']))
g=helper.make_graph(nodes,'rrdb',[helper.make_tensor_value_info('input',TensorProto.FLOAT,[1,3,None,None])],[helper.make_tensor_value_info('output',TensorProto.FLOAT,[1,3,None,None])],inits)
m=helper.make_model(g,opset_imports=[helper.make_opsetid('',13)],ir_version=8); onnx.checker.check_model(m); onnx.save(m,'/tmp/esr/anime.onnx'); print('ok')
