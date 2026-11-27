import cv2, glob, numpy as np, json, sys
D=sys.argv[2]+'/'
caps={'지능':'0ef65ede','냉정':'919a3988','테크 능력':'8f8cf8ca','반사 신경':'181ad5c1','신체':'3d42b388'}
shots={'신체':'40xy11','반사 신경':'hcbsze','테크 능력':'5ctfvv','냉정':'rmsbjk'}
def fit(shot,cap):
    s=cv2.imread(shot,0); c=cv2.imread(cap,0)
    best=None
    # template: node region of screenshot (exclude cursor area at right top)
    tpl=s[140:600,340:1230]
    for sc in np.arange(1.56,1.70,0.005):
        t=cv2.resize(tpl,None,fx=sc,fy=sc)
        if t.shape[0]>c.shape[0] or t.shape[1]>c.shape[1]: continue
        r=cv2.matchTemplate(c,t,cv2.TM_CCOEFF_NORMED); _,mv,_,ml=cv2.minMaxLoc(r)
        if not best or mv>best[0]: best=(mv,sc,ml)
    mv,sc,(ox,oy)=best
    return dict(score=round(mv,3),s=round(sc,4),ox=round(ox-340*sc,1),oy=round(oy-140*sc,1))
out={}
for k,v in caps.items():
    cap=glob.glob(sys.argv[1]+'/%s-image.png'%v)[0]
    if k in shots:
        out[k]=fit(glob.glob(D+'*%s*'%shots[k])[0],cap)
    else:
        # try all full screenshots
        cands=[]
        for f in glob.glob(D+'*.jpg'):
            im=cv2.imread(f,0)
            if im is None or im.shape!=(661,1568): continue
            cands.append((fit(f,cap),f))
        cands.sort(key=lambda x:-x[0]['score']); out[k]=cands[0][0]; out[k]['src']=cands[0][1][-30:]
    print(k,out[k])
json.dump(out,open(__import__('os').path.join(__import__('os').path.dirname(__file__),'ingame','fit.json'),'w'),ensure_ascii=False)
