"""Emu Tamir markası. Çalıştır: python3 brand/logo.py (Pillow, numpy, opencv gerekir)."""
import sys,math,numpy as np,cv2
import kabartma as K
from PIL import Image,ImageDraw,ImageFont
FONT=K.R+'/public/fonts/Figtree-800.ttf'
GOLD=(246,184,64); CREAM=(255,240,214)
emu,arc=K.emu,K.arc
r=np.random.default_rng(3)
def rust(im):
    a=np.array(im).astype(np.float32);h,w=a.shape[:2]
    n=sum(cv2.resize(r.random((s,s)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*k for s,k in((14,.4),(50,.35),(220,.25)))
    n=np.clip((n-.3)/.4,0,1)[...,None]
    lum=a[...,:3].mean(2,keepdims=True)/255
    c=np.array([92,48,34])*(1-n)+np.array([176,98,56])*n
    a[...,:3]=np.clip(c*(.35+.85*lum),0,255); return Image.fromarray(a.astype(np.uint8),'RGBA')
remu,rarc=rust(emu),rust(arc)
def shadow(im,b,op,dy):
    a=cv2.GaussianBlur(np.array(im)[...,3].astype(np.float32)*op,(0,0),b); o=np.zeros((*a.shape,4),np.uint8);o[...,:3]=(52,10,6);o[...,3]=np.clip(a,0,255)
    return Image.fromarray(np.roll(o,dy,0),'RGBA')
def lockup(px,wipe=1.0,word=True):
    size=(px,int(px*1794/1800));L=Image.new('RGBA',size)
    x=np.tile(np.arange(px)/px,(size[1],1))+np.arange(size[1])[:,None]/size[1]*.22
    m=Image.fromarray((np.clip((wipe*1.25-x)/.03,0,1)*255).astype(np.uint8))
    for c,d in((emu,remu),(arc,rarc)):
        i=Image.composite(c.resize(size,3),d.resize(size,3),m)
        L.alpha_composite(shadow(i,px*.012,.6,int(px*.014)));L.alpha_composite(i)
    if word:
        d=ImageDraw.Draw(L);s=int(px*.115);f=ImageFont.truetype(FONT,s);t='TAMİR';sp=px*.045
        W=[f.getlength(c) for c in t];tot=sum(W)+sp*4;x0=px/2-tot/2;b=px*.968
        for c,w in zip(t,W): d.text((x0,b),c,font=f,fill=CREAM,anchor='ls');x0+=w+sp
        y=b-s*.35
        for q in(-1,1):
            u=sorted((px/2+q*(tot/2+s*.4),px/2+q*(tot/2+s*.4+px*.085)));d.rounded_rectangle((u[0],y-s*.045,u[1],y+s*.045),radius=4,fill=GOLD)
    return L
def bg(w,h,cy=.4):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);g=np.clip(np.hypot((x-w/2),(y-h*cy))/(max(w,h)*.72),0,1)[...,None]
    c=np.array([190,66,40])*(1-g)+np.array([112,28,22])*g
    return Image.fromarray(np.clip(c+r.normal(0,1.6,(h,w,1)),0,255).astype(np.uint8)).convert('RGBA')
def gear(cx,cy,R,n,d=.13,ph=0):
    p=[]
    for i in range(n):
        for f,q in((-.30,1-d),(-.19,1),(.19,1),(.30,1-d)):
            a=(i+f)/n*math.tau+ph;p.append((cx+R*q*math.cos(a),cy+R*q*math.sin(a)))
    return p
def icon():
    S=2048;im=bg(S,S);o=Image.new('RGBA',(S,S));d=ImageDraw.Draw(o)
    for cx,cy,R,n,c,ph in((330,2010,560,14,(128,34,25,255),.1),(1500,2180,800,20,(98,24,20,255),0)):
        d.polygon(gear(cx,cy,R,n,ph=ph),fill=c);d.ellipse((cx-R*.62,cy-R*.62,cx+R*.62,cy+R*.62),fill=tuple(int(v*1.14) for v in c[:3])+(255,))
    im.alpha_composite(o);L=lockup(int(S*.74));im.alpha_composite(L,((S-L.width)//2,int(S*.085)))
    return im.convert('RGB').resize((1024,1024),3)
def tool(k,s):
    o=Image.new('RGBA',(s,s));d=ImageDraw.Draw(o);c=GOLD+(190,);w=max(3,s//22);u=lambda *v:[q*s for q in v]
    P=lambda pts:d.line([(a*s,b*s) for a,b in pts+pts[:1]],fill=c,width=w,joint='curve')
    if k==0: P([(.2,.2),(.8,.2),(.8,.4),(.56,.4),(.56,.9),(.44,.9),(.44,.4),(.2,.4)])
    if k==1: P([(.38,.08),(.62,.08),(.62,.45),(.53,.5),(.53,.82),(.57,.92),(.43,.92),(.47,.82),(.47,.5),(.38,.45)])
    if k==2: P(gear(.5,.5,.4,8,.24));d.ellipse(u(.36,.36,.64,.64),outline=c,width=w)
    if k==3:
        P([(.42,.08),(.58,.08),(.58,.42),(.72,.5),(.72,.62),(.28,.62),(.28,.5),(.42,.42)])
        for q in(.34,.45,.56,.67): d.line(u(q,.64,q,.9),fill=c,width=w)
    if k==4: P([(.4,.92),(.4,.45),(.24,.34),(.24,.1),(.4,.1),(.4,.27),(.6,.27),(.6,.1),(.76,.1),(.76,.34),(.6,.45),(.6,.92)])
    if k==5:
        d.ellipse(u(.27,.06,.73,.3),outline=c,width=w);P([(.4,.3),(.6,.3),(.6,.76),(.5,.93),(.4,.76)])
        for q in(.42,.54,.66): d.line(u(.38,q+.05,.62,q-.03),fill=c,width=w)
    return o
def splash(w=860,h=1864,wipe=1.,bar=1.,word=True,ring=1):
    im=Image.new('RGBA',(w,h),(134,38,26,255));cx,cy=w/2,h*.475
    if ring:
        o=Image.new('RGBA',(w*2,h*2));d=ImageDraw.Draw(o);X,Y=cx*2,cy*2;G=GOLD+(110,)
        g=gear(X,Y,w*.97,40,.045);d.line(g+g[:1],fill=G,width=3,joint='curve')
        for q in(.89,.72): d.ellipse((X-w*q,Y-w*q,X+w*q,Y+w*q),outline=G,width=3)
        for i in range(12):
            a=i/12*math.tau+.26;b=a+math.tau/24
            d.line((X+w*.72*math.cos(b),Y+w*.72*math.sin(b),X+w*.89*math.cos(b),Y+w*.89*math.sin(b)),fill=G,width=3)
            t=tool(i%6,120).rotate(-math.degrees(a)-90,resample=3);o.alpha_composite(t,(int(X+w*.805*math.cos(a)-60),int(Y+w*.805*math.sin(a)-60)))
        im.alpha_composite(o.resize((w,h),3))
    L=lockup(int(w*.52),wipe,word);im.alpha_composite(L,(int(cx-L.width/2),int(cy-L.height*.56)))
    if bar:
        d=ImageDraw.Draw(im);y=cy+L.height*.60;b=w*.16;d.rounded_rectangle((cx-b,y,cx+b,y+6),3,fill=(170,70,48));d.rounded_rectangle((cx-b,y,cx-b+2*b*bar,y+6),3,fill=GOLD)
    return im.convert('RGB')
def ring(S=1720):
    """Splash'te yavaş dönen alet çarkı (saydam)."""
    global GOLD
    o=Image.new('RGBA',(S,S));d=ImageDraw.Draw(o);c=S/2;w=S/1.98;G=GOLD+(110,)
    g=gear(c,c,w*.97,40,.045);d.line(g+g[:1],fill=G,width=3,joint='curve')
    for q in(.89,.72): d.ellipse((c-w*q,c-w*q,c+w*q,c+w*q),outline=G,width=3)
    for i in range(12):
        a=i/12*math.tau+.26;b=a+math.tau/24
        d.line((c+w*.72*math.cos(b),c+w*.72*math.sin(b),c+w*.89*math.cos(b),c+w*.89*math.sin(b)),fill=G,width=3)
        t=tool(i%6,120).rotate(-math.degrees(a)-90,resample=3);o.alpha_composite(t,(int(c+w*.805*math.cos(a)-60),int(c+w*.805*math.sin(a)-60)))
    return o
if __name__=='__main__':
    P=K.R+'/public/brand/'
    for n,i in(('layer_emu',emu),('layer_arc',arc),('layer_emu_pas',remu),('layer_arc_pas',rarc)): i.resize((900,897),3).save(P+n+'.png')
    ring().save(P+'cark.png'); lockup(1200).save(P+'logo.png')
    icon().save(K.R+'/brand/ikon_1024.png')
    Image.new('RGB',(2732,2732),(134,38,26)).save(K.R+'/brand/splash_2732.png')
    splash().save(K.R+'/brand/splash_ornek.png')
