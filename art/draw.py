"""Pixel art original de Ventanilla 03. Ejecutar con Python y Pillow."""
from PIL import Image, ImageDraw
from pathlib import Path
import random, math

out = Path(__file__).resolve().parents[1] / 'dist' / 'assets'
rng = random.Random(30)
pick, rand = rng.choice, rng.randint

def start(w,h,c=None):
    global im,d
    im=Image.new('RGBA',(w,h),'#'+c if c else None)
    d=ImageDraw.Draw(im)

def save(name):
    im.save(out/(name+'.png'),optimize=True)

def r(x,y,w,h,c):
    d.rectangle((x,y,x+w-1,y+h-1),'#'+c)

def p(c,*points):
    d.polygon(points,'#'+c)

def l(c,*points,w=1):
    d.line(points,'#'+c,width=w)

def e(x,y,a,b,c):
    d.ellipse((x-a,y-b,x+a,y+b),'#'+c)

def box(x,y,w,h,c,k=2):
    r(x+k,y,w-2*k,h,c)
    r(x,y+k,w,h-2*k,c)

ink='172032'
start(512,144,'799791')
r(0,0,512,13,'587476')
r(0,13,512,5,'6e8987')
r(0,73,512,47,'395965')
r(0,73,512,2,'253c4b')
r(0,76,512,1,'658186')
for x in range(0,512,29):
    r(x,78,1,43,'2f505b')
    r(x+1,78,1,43,'426470')
for _ in range(600):
    r(rand(0,512),rand(18,72),rand(1,4),1,pick(['75908d','809b92','71908b']))
r(0,107,512,37,'253a49')
r(0,111,512,33,'63777a')
for x in range(-20,520,40):
    l('465966',x,111,x+(x-220)//4,143)
for y in (115,123,136):r(0,y,512,1,'465966')

# Ventanales, edificios, persianas y sol de la mañana
for x,width in [(121,170),(367,100),(-56,88)]:
    r(x-5,0,width+10,86,'3a555d')
    r(x-2,0,width+6,84,'213a46')
    r(x+1,0,width,79,'a2c7bf')
    r(x+1,28,width,51,'ffdc99')
    for i in range(x+1,x+width-9,11):
        y=rand(31,60)
        r(i,y,11,79-y,'b7ba9e')
        for j in range(y+2,74,5):
            for ix in [i+1,i+5]:r(ix,j,2,3,pick(['e7d394','8aa7a1']))
    for i in range(x+1,x+width-20,19):
        y=rand(45,68)
        r(i,y,19,79-y,'82a49c')
        r(i+4,y-3,6,3,'82a49c')
        for j in range(y+2,75,6):
            r(i+2,j,12,3,'6b918f')
            r(i+6,j,2,3,'c5bf93')
    for i in range(x,x+width,32):
        r(i,0,4,80,'37525a')
        r(i+3,0,1,80,'ecc987')
    r(x,61,width,3,'49626a')
    r(x,61,width,1,'f6d78c')
    for y in range(0,38 if x==121 else 49,6):
        r(x,y,width,4,'547677')
        r(x,y+3,width,1,'324f5b')
        r(x,y+4,width,1,'ffd995')
    for i in range(x+7,x+width,48):r(i,0,1,42,'4b6468')
    r(x-6,79,width+12,3,'d7b97c')
    r(x-6,82,width+12,3,'40535a')

# Panel de anuncios
r(299,18,56,48,'506766')
r(297,15,57,49,'3c3e43')
r(299,17,53,45,'b68056')
r(301,19,49,41,'936449')
for x,y,c in [(304,21,'ead6a1'),(325,22,'b3d3be'),(312,35,'edc080'),(333,34,'e5dfb0')]:
    r(x+1,y+1,15,19,'684e45')
    r(x,y,15,19,c)
    for j in range(5,16,3):r(x+2,y+j,rand(5,11),1,'897564')
    r(x+6,y+1,2,2,'b1453a')
# Cartel azul
r(40,19,73,29,'516766')
r(38,16,73,29,'193847')
r(39,17,71,27,'73b9bd')
r(40,18,69,25,'18668a')
r(40,41,69,2,'115375')
for x in (41,106):
    for y in (19,39):r(x,y,2,2,'94b8b3')
# Reloj analógico
for radius,c in [(13,'506662'),(12,'253643'),(10,'bbc4ac'),(9,'f3e1b5')]:e(90,60,radius,radius,c)
for i in range(12):
    a=i*math.pi/6
    r(90+round(math.cos(a)*8),60+round(math.sin(a)*8),1,1,'655c51')
l('39404a',86,63,90,60,90,53,w=2)
r(90,60,2,2,'aa5544')

# Asientos al fondo
for x in list(range(46,189,24))+list(range(256,413,24)):
    for i in (x+2,x+20):r(i,100,2,14,'273742')
    r(x,102,25,4,'273742')
    box(x,85,23,15,'213541')
    box(x+1,85,21,13,'3b666f')
    r(x+2,85,19,1,'84a79b')
    r(x+2,96,19,2,'30525e')
    r(x,100,23,2,'66918c')
    r(x,102,23,1,'345661')

def waiting(x,y,shirt,hair,skin,style):
    # personas esperando su turno
    e(x,y+2,8,10,hair)
    box(x-6,y,13,13,skin,3)
    r(x-3,y+10,7,6,skin)
    if style==0:
        e(x-4,y-4,6,5,hair)
        r(x-8,y,5,17,hair)
        l(hair,x-4,y+4,x+2,y-2,x+6,y,w=3)
    elif style==1:
        e(x,y-3,8,5,hair)
        r(x-8,y,3,6,hair)
        r(x+3,y+3,5,1,'35434a')
    else:
        r(x-7,y-4,14,6,skin)
        r(x-5,y-6,10,6,skin)
        r(x-5,y+9,11,4,hair)
    r(x+4,y+5,1,2,'2f3642')
    r(x+6,y+7,2,2,skin)
    p('253949',x-11,y+29,x+9,y+29,x+13,102,x+12,114,x+5,114,x+4,106,x-6,106,x-7,114,x-12,114)
    p(shirt,x-12,100,x-11,y+18,x-5,y+13,x+5,y+13,x+10,y+18,x+12,99)
    l('304550',x-6,y+21,x-6,97,x+4,97,w=2)
    r(x-2,95,7,3,skin)
    p('c3baa0',x+3,97,x+7,88,x+15,88,x+11,97)
    r(x-14,113,10,3,'233240')
    r(x+6,113,10,3,'233240')
for a in [(59,66,'566c71','acb2a0','bf9076',2),(86,73,'955b4a','3b3842','e0a478',0),(136,69,'526669','423c40','b98163',1),(282,73,'886056','6b473e','b98366',0),(330,69,'3b575e','333744','c7926f',1),(357,72,'86684c','604746','d39a6b',0),(397,66,'495264','b6ae98','c58a68',2)]:waiting(*a)
# haces de luz
light=Image.new('RGBA',im.size)
for x,w in [(0,17),(121,37),(171,11),(214,36),(379,32),(420,9)]:
    ImageDraw.Draw(light).polygon([(x,27),(x+w,27),(x+w-66,121),(x-66,121)],(255,214,123,38))
im=Image.alpha_composite(im,light)
d=ImageDraw.Draw(im)
for _ in range(75):
    r(rand(45,460),rand(4,112),1,1,'daced4' if rand(0,3)==0 else 'f4d897')
# Barandas de la fila
for x in (32,287,379):
    p('57343b',x,95,x+47,99,x+88,95,x+88,99,x+47,104,x,99)
    l('b76446',x,95,x+47,99,x+88,95)
for x in (32,120,287,376,467):
    r(x-3,95,6,26,'243342')
    r(x-2,96,2,24,'809290')
    e(x,93,4,4,'233040')
    e(x-1,92,2,2,'96a79a')
    r(x-2,91,2,1,'e4cb8d')
# estructura de la ventanilla
for x in (150,418):
    r(x-3,0,16,122,'1b2d3a')
    r(x-1,0,11,120,'35515c')
    r(x,0,2,120,'5e7e7e')
    r(x+7,0,2,120,'273e4b')
    r(x+11,0,1,120,'a9ab8d')
    r(x-4,110,18,11,'233443')
    r(x-3,110,16,2,'4f6870')
for x in (0,476):
    r(x,0,36,122,'263c4c')
    for j in range(0,36,8):r(x+j,0,2,122,'1f3343')
    r(x+3,0,1,121,'637477')
# tubos de luz
for x in (47,260):
    for i in [12,95]:r(x+i,0,2,7,'243844')
    r(x-2,6,112,5,'253745')
    r(x,7,108,2,'80928b')
    r(x+3,11,102,2,'fbe6a2')
    r(x+6,11,96,1,'fffbd1')

def plant(x,y,s):
    for j in range(22):
        dx,dy=rand(-34,34)*s//10,rand(15,58)*s//10
        c=pick(['305848','2e6352','4a7953','69934e'])
        m=x+dx//2
        l('254841',x,y,m,y-dy//2,w=2)
        p('193f39',m-4,y-dy//2,m-4,y-dy+9,x+dx,y-dy,m+5,y-dy+13,m+3,y-dy//2,x,y)
        p(c,x,y,m-3,y-dy//2,m-3,y-dy+10,x+dx,y-dy,m+4,y-dy+14,m+2,y-dy//2)
        l('88a554',x+dx,y-dy,m-3,y-dy+10,m-2,y-dy//2)
    p('562f30',x-15,y,x+15,y,x+11,y+24,x-11,y+24)
    p('b45738',x-13,y,x+11,y,x+7,y+22,x-9,y+22)
    r(x-16,y-1,32,6,'713533')
    r(x-15,y-1,27,4,'d07842')
    r(x-15,y-1,26,1,'f1a455')
    r(x-9,y+6,3,14,'da7e45')
plant(17,95,11)
plant(489,91,9)
# turnero
for x in (432,467):r(x,0,3,17,ink)
r(422,16,58,34,ink)
r(423,17,56,31,'53636a')
r(424,18,54,29,'273140')
r(426,20,50,25,'151c28')
r(426,28,50,1,'513039')
for x in (424,476):
    for y in (18,45):r(x,y,1,1,'afb5a0')
save('sala')
# Mostrador
start(512,24,'3e2330')
for y,h,c in [(1,3,'85503c'),(4,5,'aa6842'),(9,1,'d69759'),(11,2,'6a382e'),(14,7,'43232a'),(16,3,'512d2b'),(21,3,'231c29')]:
    r(0,y,512,h,c)
for _ in range(120):r(rand(0,511),rand(1,8),rand(1,16),1,pick(['804434','945239','b1734a']))
save('barra')
start(512,212,'87452f')
for y in range(0,212,35):
    r(0,y,512,34,pick(['915036','935337','8f4b32']))
    r(0,y,512,1,'60302b')
    r(0,y+1,512,1,'bc7146')
    for _ in range(210):
        x,a=rand(-32,512),rand(y+3,y+33)
        b=rand(4,48)
        c=pick(['995638','a35e3c','84432e','88472e','8c4930'])
        r(x,a,b,1,c)
        if rand(0,5)==0:r(x+b,a-1,rand(4,18),1,c)
    for _ in range(5):
        x,a=rand(0,511),rand(y+6,y+27)
        for i in [3,2,1]:e(x,a,i*5,i,'84432f' if i%2 else 'a05936')
for i,c in enumerate(['44232a','5c2a29','773727']):r(0,i*2,512,2,c)
save('mesa')
# Pilas de expedientes
start(84,52)
for i in range(5):
    x,y=rand(0,9)-5,43-i*8
    r(x,y,73,9,ink)
    r(x,y,69,6,'b49b72')
    for j in (1,3,4):r(x,y+j,rand(58,70),1,pick(['8a745e','e6c487','cdb081']))
    r(x,y-2,72,2,'f0d49c')
    r(x,y-3,73,2,['b65a30','387180','b97b3e','a64e31','cb8941'][i])
    r(x,y+5,72,1,'694239')
    r(x+rand(37,52),y-4,15,2,'edaf54')
    if i%2:r(x+21,y-2,7,9,'5d4040')
save('archivos')
# Termo y mate
start(76,86)
e(41,80,34,5,'492629')
box(45,21,27,47,ink,4)
box(47,23,23,42,'527275',3)
box(49,26,18,36,'1d313a',2)
box(29,8,35,74,ink,4)
box(34,1,25,10,ink)
r(36,3,21,6,'3c4a53')
r(38,3,13,1,'97afaa')
r(32,10,29,9,'6b8887')
r(35,10,6,9,'cdd5b7')
r(42,10,12,9,'9ab4aa')
r(57,10,4,9,'455563')
r(31,20,31,56,'204153')
r(33,20,25,56,'2f6268')
r(35,20,5,56,'4d8580')
r(36,21,2,52,'79a99a')
r(31,23,30,1,'183746')
r(31,25,30,1,'76a39b')
r(31,75,31,4,'53676c')
r(34,75,8,4,'aebfb0')
r(44,35,16,12,'243a51')
for j,c in enumerate(['69badd','fff1cc','69badd']):r(45,36+j*3,14,3,c)
r(51,39,3,3,'edaa41')
l(ink,21,59,12,35,6,28,w=5)
l('8d9995',21,59,12,35,6,28,w=3)
l('fbe7b4',20,58,11,35,5,28)
e(21,68,16,16,ink)
e(21,68,14,14,'713b2c')
e(18,67,11,13,'aa5830')
e(16,66,6,9,'c67539')
r(10,55,23,8,'452932')
e(21,57,13,5,'212736')
e(21,57,12,4,'e7cf96')
e(21,56,10,3,'53472a')
for _ in range(39):r(rand(13,28),rand(54,57),2,1,pick(['5e6d30','909335','b8b34b']))
r(10,62,23,2,'d6b77b')
r(10,61,12,1,'fff2bd')
l('efb75e',10,70,14,74,18,70,22,74,26,70,30,74,34,70)
r(12,80,19,3,'363541')
r(13,80,11,1,'e7cb8e')
save('mate')

# Retratos. Unidades de un píxel a escala de juego.
skin=[('ffc482','ed9966','be624a','8d433c'),('eaa066','c67550','9a4c3d','68323a'),('ffda9c','f3ad7a','d47a58','954841'),('c78253','aa5b42','803e38','5c2e38')]
hair=[('40202a','672c28','a84428','dc6a2a','ffab48'),('211c29','332432','53313a','83443b','b36848'),('3c3541','645466','98878b','d6b8a3','ffe0ac'),('51302a','864428','ba6d2e','ed9945','ffca67')]
clothes=[('263342','334f59','477573','659687','a4b282'),('39273b','692b40','9d3f41','c35c48','ee9061'),('252437','2f3753','445881','558bac','86bbae'),('462333','793632','bc602e','e89b39','ffd16a'),('312538','543450','804463','a56876','df9a84')]
def person(n,face,h,style,glasses,coat,scarf):
    start(108,120)
    hi,mid,shade,dark=skin[face]
    edge,base,main,shine,glint=hair[h]
    a,b,c,v,g=clothes[coat]
    black='231b29'
    bun=style=='bun'
    long=style in ['bun','bob','waves']
    if bun:
        for k,col in [(0,black),(2,base),(5,main)]:
            box(26+k,1+k,36-2*k,29-2*k,col,8-k)
        e(40,11,12,7,main)
        l(shine,31,13,34,7,40,4,48,4,w=2)
        l(glint,32,10,35,6,38,6)
        r(31,17,27,6,'25424b')
        r(32,17,13,2,'518477')
    if long:
        box(20,27,68,70,black,12)
        box(22,27,64,68,base,10)
        for x in (24,30,72,81):
            l(main,x,42,x-3,67,x+2,82,w=3)
    # Silueta, orejas y cuello
    p(black,39,67,69,67,70,86,98,96,103,103,107,119,0,119,5,101,11,95,38,85)
    r(41,70,26,29,shade)
    p(mid,42,74,62,79,59,93,43,88)
    for x in [26,81]:
        e(x,58,6,9,black)
        e(x,58,4,7,shade)
        r(x-2,55,4,6,dark)
        if long:
            r(x-1,64,4,5,'6d3830')
            r(x,64,3,4,'ffb838')
            r(x,64,2,2,'fff499')
    def jaw(color,k):
        p(color,26+k,36,37,23,70,23,81-k,39,80-k,62,76-k,72,63,83-k,57,85-k,48,85-k,39,80-k,30+k,70,27+k,62)
    jaw(black,0)
    jaw(shade,2)
    p(mid,29,37,48,28,73,36,76,54,73,68,61,80,47,81,33,71,29,60)
    p(hi,30,42,44,31,64,35,71,44,68,55,62,63,58,60,56,67,62,70,58,77,46,77,37,70,31,60)
    r(35,60,8,3,mid)
    r(64,60,7,3,mid)
    # ojos, cejas, nariz
    for x in [40,65]:
        l(dark,x-6,48,x-3,46,x+4,46,x+6,48,w=2)
        l(base,x-6,47,x-2,45,x+4,45,x+6,46,w=2)
        r(x-5,52,11,5,'fce4b9')
        r(x-5,51,11,2,black)
        r(x-2,52,5,6,black)
        r(x-1,53,1,1,'fff1b9')
        r(x-3,58,7,1,shade)
    l(shade,53,54,53,59,50,63,54,65,57,63,w=2)
    r(51,61,3,2,hi)
    l(dark,46,69,49,70,58,70,61,68,w=2)
    r(50,72,7,1,shade)
    if style in ('beard','stache'):
        if style=='beard':
            p(base,28,54,36,66,42,71,50,74,58,74,70,68,78,55,77,71,65,83,59,87,47,87,35,78,30,71)
            for x in range(38,70,4):r(x,rand(75,79),2,4,main)
        p(edge,40,72,44,66,51,65,54,66,60,65,65,68,68,73,59,70,49,70)
        r(50,71,9,1,mid)
    if glasses:
        for x in (30,56):
            for o in range(2):
                d.rounded_rectangle((x+o,49+o,x+20-o,62-o),radius=5-o,outline='#'+black)
            l('fff6d0',x+2,54,x+4,51,x+7,51)
        r(50,52,7,2,black)
        r(25,50,6,2,black)
        r(76,50,6,2,black)
    if style in ('stache','short') and h==2:
        for x in (25,75):
            r(x,33,7,18,base)
            r(x,34,5,13,main)
            r(x,38,2,5,shine)
        l(shade,39,39,60,39)
    else:
        # Mechones escalonados
        for k,col in [(0,black),(2,base),(5,main)]:
            p(col,21+k,53,19+k,36,22+k,25,30+k,18,43,13+k,62,13+k,76-k,18+k,85-k,29,87-k,42,82-k,54,76-k,49,70,39-k,61,32-k,52,38-k,42,41-k,32,43-k,28+k,51)
        p(base,23,51,25,36,33,33,46,32,57,24,63,26,58,33,48,39,36,42,30,51)
        p(shine,24,36,26,27,34,20,46,17,56,17,43,21,34,29,45,24,56,22,47,29,34,32,29,39)
        l(glint,25,31,28,26,33,22,39,20,w=2)
        l(shine,65,19,75,24,80,34,w=2)
        l(main,27,42,38,36,46,35,57,27,w=2)
        if style=='bob':
            r(29,31,45,12,base)
            for x in range(30,72,6):r(x,29,4,rand(8,14),main)
        if style=='waves' or style=='curls':
            for x,y in [(23,31),(21,42),(29,22),(42,17),(55,16),(67,19),(77,26),(82,37)]:
                e(x,y,10,9,edge)
                e(x,y-2,8,7,main)
                e(x-2,y-5,5,2,shine)
    # Abrigo
    p(a,0,119,5,102,12,94,32,87,32,82,39,78,53,93,69,78,77,83,77,87,97,94,102,101,107,119)
    for side in (-1,1):
        def jacket(color,*coords):
            p(color,*(53+(x-53)*side if i%2==0 else x for i,x in enumerate(coords)))
        jacket(b,54,119,74,88,95,95,100,102,104,119)
        jacket(c,75,90,95,97,99,105,95,114,90,105,91,119,76,119)
        jacket(v,78,91,95,97,98,103,93,100,83,99,80,107,73,107)
        jacket(g,77,91,95,97,86,96,75,94)
        jacket(c,55,119,67,93,74,84,82,99,73,101,80,105,65,119)
        jacket(v,56,119,70,96,75,89,76,96,65,111)
    p('e3bf87',40,86,54,93,67,86,56,119,51,119)
    if scarf:
        u,f,t= ('bd5824','ee9133','ffd36a') if coat!=3 else ('833341','b84539','ff8651')
        p(black,29,87,35,79,50,85,62,85,72,79,79,87,78,99,69,108,74,119,47,119,44,110,31,104)
        p(u,31,88,36,81,49,87,61,87,71,82,77,87,76,98,66,106,72,119,49,119,45,108,33,102)
        p(f,32,87,36,82,50,89,69,88,62,95,44,98,36,95)
        p(t,32,87,36,82,42,86,37,86,41,94,35,92)
        p(f,35,99,60,96,76,87,74,96,60,103,42,105)
        p(t,38,99,60,97,53,100,41,102)
        p(f,52,107,62,104,67,119,55,119)
        r(56,111,2,9,t)
    save('persona'+str(n))
for n,args in enumerate([
    (0,0,'bun',True,0,True),(1,1,'beard',False,2,False),(2,2,'bob',True,4,True),
    (3,1,'curls',False,3,False),(0,2,'stache',True,0,False),(1,3,'waves',False,1,True),
    (2,1,'short',True,1,False),(3,1,'bun',False,4,True),(0,3,'stache',False,2,True),
    (2,0,'bob',False,3,True),(1,2,'short',True,2,False),(0,1,'waves',True,1,False)
]):person(n,*args)


# Íconos del HUD y sellos
start(22,22)
for i in range(16):
    a=math.pi*i/8
    for rad,col in [(10,'ffb73f'),(8,'ffde63')]:
        l(col,11,11,11+round(math.cos(a)*rad),11+round(math.sin(a)*rad),w=1 if i%2 else 2)
e(11,11,6,6,'c07128')
e(11,11,5,5,'ffcd42')
r(8,9,7,2,'ffe680')
for x in (9,13):r(x,10,1,2,'a65425')
r(10,13,3,1,'a65425')
save('sol')
start(16,16)
for k,col in [(0,'2c1526'),(1,'b33139'),(2,'f6504a')]:
    p(col,1+k,4+k,3+k,2+k,6,2+k,8,4+k,10,2+k,13-k,2+k,15-k,4+k,15-k,8,8,15-k,1+k,8)
r(4,5,2,2,'ffceb0')
save('vida')
cream='ffefc8'
start(16,16)
e(8,8,7,7,cream)
e(8,8,5,5,'324254')
l(cream,8,4,8,8,11,10,w=2)
save('hora')
start(16,16)
box(1,3,14,12,cream)
r(2,3,12,3,'ef8551')
for x in (4,10):
    r(x,1,2,4,cream)
for y in (8,11):
    for x in (4,7,10):r(x,y,2,2,'394051')
save('dia')
start(18,16)
for x,k,col in [(13,1,'90bad1'),(6,0,cream)]:
    e(x,5+k,3,3,col)
    box(x-5,10+k,10,5-k,col,1)
save('gente')
start(18,16)
p(cream,1,6,5,6,9,2,9,14,5,10,1,10)
for name in ['sonido','silencio']:
    r(10,0,8,16,'00000000')
    if name=='sonido':
        l(cream,11,6,12,7,12,9,11,10,w=2)
        l(cream,14,3,16,6,16,10,14,13,w=2)
    else:
        for k in (1,-1):l('ff926b',11,8-3*k,16,8+3*k,w=2)
    save(name)
start(16,16)
for x in (3,10):r(x,2,4,12,cream)
save('pausa')
start(18,18)
l('713326',2,16,2,12,12,2,14,2,16,4,16,6,6,16,2,16,w=2)
p('ffeda0',3,15,3,12,11,4,14,7,6,15)
l('a34526',4,13,12,5,w=2)
l('713326',3,14,4,15,w=2)
l('f1653a',12,3,15,6,w=2)
save('lapiz')
for st in ('ok','no'):
    start(18,18)
    for offset,col in [(1,'4f3841'),(0,'fff4d6')]:
        if st=='no':
            for sign in (-1,1):l(col,3,9+offset-6*sign,15,9+offset+6*sign,w=4)
        else:l(col,2,9+offset,7,14+offset,16,4+offset,w=4)
    save(st)
# Textura del papel
start(144,110)
for _ in range(760):r(rand(0,143),rand(0,109),rand(1,2),1,pick(['a1511e11','532d1610','fffff92a']))
save('papel')
