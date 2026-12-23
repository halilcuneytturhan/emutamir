"""Ortak EMU kabartma malzemesi: harfler ve yay. logo.py kullanır."""
import cv2, numpy as np, os, math
from PIL import Image, ImageDraw, ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=2
def mask(p, keep=None):
    a=np.array(Image.open(f'{R}/brand/{p}').convert('RGBA'))[...,3].astype(np.float32)
    a=cv2.resize(a,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
    a=cv2.GaussianBlur(a,(0,0),4)
    m=(a>150).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(m)
    for i in range(1,n):
        if st[i,4]<4000: m[l==i]=0
    return cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1), m
def emboss(p, top, bot, hi):
    a,m=mask(p)
    d=cv2.distanceTransform(m,cv2.DIST_L2,5)
    r=np.percentile(d[m>0],98)
    h=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r
    h=cv2.GaussianBlur(h,(0,0),3.5)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
    n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    L=np.array([-.35,-.75,.62]);L/=np.linalg.norm(L)
    dif=np.clip((n*L).sum(2),0,1); H=L+np.array([0,0,1]);H/=np.linalg.norm(H)
    sp=np.clip((n*H).sum(2),0,1)**28
    ys=np.where(m.any(1))[0]; t=np.clip((np.arange(m.shape[0])-ys[0])/(ys[-1]-ys[0]),0,1)[:,None,None]
    base=np.array(top)*(1-t)+np.array(bot)*t
    col=base*(.60+.52*dif)[...,None]+np.array(hi)*(sp*.42)[...,None]
    out=np.dstack([np.clip(col,0,255),np.clip(a,0,1)*255]).astype(np.uint8)
    return Image.fromarray(out,'RGBA')
CREAM=((255,250,236),(247,232,206)); GOLD=((255,205,84),(236,160,44))
emu=emboss('kaynak_emu.png',*CREAM,(255,255,255)); arc=emboss('kaynak_yay.png',*GOLD,(255,250,220))
emu.resize((900,897),Image.LANCZOS).save(f'{R}/public/brand/layer_emu.png'); arc.resize((900,897),Image.LANCZOS).save(f'{R}/public/brand/layer_arc.png')
