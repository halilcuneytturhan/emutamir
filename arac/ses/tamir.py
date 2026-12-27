"""Emu Tamir sesleri: gerçek kayıtlar. python3 arac/ses/tamir.py <paketlerin klasörü> (numpy, scipy, ffmpeg, fluidsynth)"""
import sys,random
from lab import *
O=(sys.argv[2] if len(sys.argv)>2 else 'public/ses')+'/'
def ui(n,x,d,p=.7,b=.08):save(O+n+'.mp3',fade(peak(pad(x,d),p),.001,b),32000,6)
def vur(x):e=np.abs(x);return x[max(0,int(np.argmax(e>e.max()*.35))-90):]
def dongu(n,x,r):save(O+n+'.mp3',rms(wrap(x),r),32000,6)
# Fırça döngüleri: ses parmak hızıyla açılır. Kazıma ve bez buradan ham çıkar, sonra turet.py işler.
saw=src('e:saw-wood');rust=[hp(src(f'interface-sounds/scratch_00{i}'),500) for i in (1,2,3,4,5)]
dongu('../../arac/ses/kaynak/kazima',grains([src('opengameart/dig-1'),hp(saw[:int(.5*SR)],900)]+rust,4,9,(.4,1),(.75,1.05),2),.13)
dongu('kopuk',grains([src('e:hands-rub')[:int(.9*SR)],lp(src('opengameart/squish-3'),3000),lp(src('opengameart/squish-1'),3000)],4,6,(.3,.8),(.8,1.2),3)+grains([src('e:drip-tiny'),src('e:bubble-rise')],4,5,(.05,.16),(1,1.7),4),.12)
dongu('yikama',loop(even(src('e:hose-spray')),4,.7),.13)
dongu('boya',grains([src('e:swipe-velvet'),src('e:slide-sweep'),src('e:swipe-cloth')],4,6,(.4,1),(.7,1),5),.12)
dongu('../../arac/ses/kaynak/parlatma',grains([src('e:cloth-rustle')[:int(.8*SR)],src('e:swipe-hand'),src('rpg-audio/cloth2')],4,6,(.4,1),(.95,1.3),6),.11)
# Parçalar
for i,n in enumerate(['opengameart/twig_snap-1','opengameart/twig_snap-2','e:tick-wood'],1):ui(f'cit{i}',vur(src(n)),.14,.7,.05)
ui('dustu',vur(src('e:nail-drop')),.3,.4,.15);ui('damla',src('e:water-drop'),.35,.5,.15)
ui('tak',src('impact-sounds/impactWood_light_002'),.18,.7);ui('tok',src('impact-sounds/impactWood_heavy_001'),.35,.8,.15)
ui('cekic1',src('impact-sounds/impactTin_medium_001'),.35,.8,.15);ui('cekic2',vur(src('e:anvil-strike')),1.1,.7,.6)
ui('catir',vur(src('e:break-rock')),.4,.6,.2);ui('kop',src('e:twigs-snap'),.5,.65,.2)
ui('sok',src('e:tape-peel'),.16,.5,.05);ui('koptu',vur(src('e:cork-pop')),.35,.6,.12);ui('hisirti',src('rpg-audio/cloth1'),.4,.5,.15)
ui('dis',vur(src('e:tick-metal')),.08,.6,.03);ui('vida',lay((src('impact-sounds/impactMetal_light_001'),0,1),(src('impact-sounds/impactWood_medium_001'),0,.8)),.4,.75,.2)
ui('tuttu',vur(src('rpg-audio/metalClick')),.2,.5);ui('oturdu',lay((src('e:lock-latch'),0,1),(src('impact-sounds/impactWood_heavy_002'),.04,.7)),.45,.8,.15)
ui('zil',src('e:bell-desk'),1.6,.55,.8)
for i,k in enumerate([67,69,72,74],1):ui(f'bitti{i}',calgi([(0,108,k,96,.4),(.11,108,k+7,104,.7),(.11,45,k,70,.4)],1.1),1.1,.6,.5)
ui('tamam',calgi([(0,24,55,88,.9),(.1,24,59,90,.9),(.2,24,62,94,.9),(.3,24,67,104,1.2),(.3,108,79,96,.9),(.3,32,43,96,1)],1.9),1.9,.65,.8)
ui('emu',rs(src('e:frame_drum-deep'),1.15),.5,.8,.25)
# Eşyaların kendi sesi
rad=lambda x:hp(lp(x,3000),450) # küçük hoparlör
ez=lambda p,ks,d:calgi([(i*d,p,k,96,d*1.3) for i,k in enumerate(ks)],len(ks)*d+.5)
ui('i_tok',src('e:knock-wood'),.6,.8,.2);ui('i_zil',src('e:bell-bike'),1.6,.6,.6)
ui('i_telefon',src('opengameart/phone_ring-1'),2.2,.5,.4)
ui('i_radyo',lay((rad(src('e:crackle-vinyl')),0,.25),(rad(ez(56,[64,67,69,67,71],.2)),.3,1)),1.8,.6,.4)
ui('i_tiktak',src('e:clock-ticktock'),2.2,.6,.2)
ui('i_daktilo',lay((src('opengameart/typewriter-1'),0,1),(src('opengameart/typewriter-3'),.45,1),(src('e:bell-desk'),1.05,.5)),2.0,.6,.6)
ui('i_deklansor',lay((src('e:shutter-film'),0,1)),1.2,.7,.3);ui('i_cark',src('e:bicycle-freewheel'),1.4,.55,.4)
ui('i_gong',src('e:note-church_bell'),2.6,.6,1.3);ui('i_duduk',src('e:train-horn'),2.4,.5,.6)
ui('i_buhar',src('opengameart/hiss-1'),.85,.5,.3)
ui('i_plak',lay((src('e:crackle-vinyl'),0,.3),(rad(ez(71,[67,71,74,76,74],.24)),.3,1)),2.0,.6,.5)
ui('i_dalga',lay((src('e:waves-rocks'),0,1),(src('e:note-church_bell'),.5,.4)),2.8,.6,1.0)
ui('i_kasa',src('e:cash_register-open'),1.6,.65,.5);ui('i_motor',src('opengameart/car_start-1'),2.8,.55,.7)
ui('i_kaynar',src('e:kettle-boil'),1.8,.6,.6)
# Müzik: çok hafif, seyrek naylon gitar ve kontrbas (La minör beşli). Notalar burada yazılı.
r=random.Random(11);b=.36;dizi=[0,2,3,5,7,8,10,12,14,15];kok=[0,0,5,3,-2,0,5,7]*2;N=[];son=5
for m,k in enumerate(kok):
    t=m*8*b;N.append((t,24,45+k,72,2.4));N.append((t,32,33+k,56,2.2))
    if m%2:N.append((t+4*b,24,52+k,52,1.6))
    for v in range(8):
        if r.random()<[.55,.12,.4,.3,.45,.12,.42,.2][v]:
            son=max(0,min(9,son+r.choice([-2,-1,-1,1,1,2])));N.append((t+v*b+r.uniform(0,.02),24,57+dizi[son],r.randint(50,70),1.5))
L=len(kok)*8*b;x=calgi(N,L+2.5,60);n=int(L*SR);y=x[:n].copy();k=min(len(x)-n,n);y[:k]+=x[n:n+k]
save(O+'muzik.mp3',rms(wrap(y),.1),32000,6)
print(sorted(used))
