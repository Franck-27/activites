#!/usr/bin/env python3
"""Génère le blockout 3D de l'héroïne Mine Code (GLB).
Dépendances : trimesh, numpy. Exécution : python build_heroine_cartoon3d_v02.py
"""
import trimesh, numpy as np, math
S=trimesh.Scene()
C={'skin':[245,177,139,255],'skin2':[222,139,109,255],'hair':[145,54,34,255],'hair2':[185,77,43,255],'blue':[65,105,137,255],'blue2':[40,73,102,255],'white':[225,229,222,255],'brown':[119,75,47,255],'brown2':[83,53,38,255],'yellow':[232,166,35,255],'yellow2':[255,208,74,255],'gold':[181,112,25,255],'black':[45,39,35,255],'eye':[69,43,36,255],'boot':[79,54,43,255],'sole':[45,35,31,255]}
def add(m,n,c):
 c=C[c] if isinstance(c,str) else c
 m.visual.vertex_colors=np.tile(np.array(c,dtype=np.uint8),(len(m.vertices),1)); S.add_geometry(m,geom_name=n)
def uv(n,p,s,c,sub=2):
 m=trimesh.creation.icosphere(subdivisions=sub); m.apply_scale(s); m.apply_translation(p); add(m,n,c)
def box(n,p,s,c):
 m=trimesh.creation.box(extents=s); m.apply_translation(p); add(m,n,c)
def cyl(n,a,b,r,c,sections=24):
 a=np.array(a,float); b=np.array(b,float); v=b-a; L=np.linalg.norm(v)
 m=trimesh.creation.cylinder(radius=r,height=L,sections=sections); z=np.array([0,0,1.]); ax=v/L; cr=np.cross(z,ax); dt=np.dot(z,ax)
 if np.linalg.norm(cr)>1e-8: m.apply_transform(trimesh.transformations.rotation_matrix(math.acos(np.clip(dt,-1,1)),cr/np.linalg.norm(cr)))
 elif dt<0: m.apply_transform(trimesh.transformations.rotation_matrix(math.pi,[1,0,0]))
 m.apply_translation((a+b)/2); add(m,n,c)
def capsule(n,a,b,r,c):
 a=np.array(a,float); b=np.array(b,float); d=b-a; L=np.linalg.norm(d)
 m=trimesh.creation.capsule(height=L,radius=r,count=[12,12]); z=np.array([0,0,1.]); ax=d/L; cr=np.cross(z,ax); dt=np.dot(z,ax)
 if np.linalg.norm(cr)>1e-8: m.apply_transform(trimesh.transformations.rotation_matrix(math.acos(np.clip(dt,-1,1)),cr/np.linalg.norm(cr)))
 elif dt<0: m.apply_transform(trimesh.transformations.rotation_matrix(math.pi,[1,0,0]))
 m.apply_translation((a+b)/2); add(m,n,c)
for side,x in [('L',-.22),('R',.22)]:
 box('boot_'+side,(x,-.055,.18),(.30,.54,.30),'boot'); box('sole_'+side,(x,-.055,.045),(.32,.56,.09),'sole')
 uv('boot_toe_'+side,(x,-.27,.20),(.16,.18,.12),'brown')
 for j in range(4):
  z=.22+j*.045; uv('eyelet_'+side+str(j),(x+(-.075 if j%2==0 else .075),-.342,z),(.018,.012,.018),'yellow2'); box('lace_'+side+str(j),(x,-.35,z+.01),(.13,.018,.018),'brown2')
 capsule('sock_'+side,(x,0,.32),(x,0,.53),.09,'skin2'); capsule('leg_'+side,(x,0,.45),(x+(.035 if side=='L' else -.025),.01,.98),.095,'skin')
 uv('knee_'+side,(x+(.02 if side=='L' else -.015),-.008,.91),(.105,.10,.11),'skin')
N=40; ang=np.linspace(0,2*np.pi,N,endpoint=False); verts=[]
for z,rad in [(1.075,.49),(1.625,.29)]:
 for a in ang: verts.append([rad*np.cos(a),rad*np.sin(a),z])
faces=[]
for i in range(N):
 j=(i+1)%N; faces.extend([[i,j,N+j],[i,N+j,N+i]])
add(trimesh.Trimesh(vertices=np.array(verts),faces=np.array(faces),process=False),'skirt','brown')
cyl('skirt_hem',(0,0,1.075),(0,0,1.12),.475,'brown2',40); cyl('belt',(0,0,1.60),(0,0,1.69),.30,'brown2',40)
box('belt_buckle',(0,-.305,1.645),(.105,.035,.075),'yellow2')
uv('torso',(0,0,1.99),(.38,.245,.48),'blue'); uv('collar_L',(-.12,-.205,2.34),(.13,.045,.15),'white'); uv('collar_R',(.12,-.205,2.34),(.13,.045,.15),'white')
box('shirt_placket',(0,-.245,2.02),(.045,.018,.48),'blue2')
for z in [1.86,2.00,2.14,2.27]: uv('button'+str(z),(0,-.266,z),(.018,.012,.018),'white',1)
for z in [1.78,1.91,2.04,2.17,2.29]: box('plaid_h'+str(z),(0,-.249,z),(.62,.012,.025),'white')
for x in [-.24,-.12,.12,.24]: box('plaid_v'+str(x),(x,-.252,2.04),(.022,.014,.58),'white')
for side,x in [('L',-.36),('R',.36)]:
 shoulder=(x*.90,0,2.27); elbow=(x*1.35,-.015,1.90); wrist=(x*1.42,-.08,1.68)
 capsule('sleeve_upper_'+side,shoulder,elbow,.12,'blue'); capsule('sleeve_lower_'+side,elbow,wrist,.105,'blue'); uv('cuff_'+side,wrist,(.12,.12,.07),'blue2')
 capsule('forearm_'+side,(wrist[0],wrist[1],wrist[2]-.03),(wrist[0],wrist[1],1.49),.075,'skin')
 uv('glove_'+side,(wrist[0],-.09,1.43),(.12,.10,.15),'yellow'); uv('thumb_'+side,(wrist[0]+(.10 if side=='R' else -.10),-.12,1.45),(.055,.065,.09),'yellow2')
cyl('neck',(0,0,2.31),(0,0,2.52),.12,'skin',24); uv('head',(0,-.015,2.75),(.34,.30,.40),'skin')
for x in [-.335,.335]: uv('ear'+str(x),(x,-.01,2.73),(.075,.08,.105),'skin2')
uv('hair_back',(0,.10,2.84),(.36,.29,.39),'hair'); uv('hair_cap',(0,.02,3.02),(.35,.29,.22),'hair')
for x in [-.30,.30]: capsule('side_lock'+str(x),(x,.0,2.95),(x*.95,-.01,2.60),.075,'hair2')
for x,z in [(-.20,2.99),(-.08,3.02),(.07,3.00),(.20,2.96)]: uv('fringe'+str(x),(x,-.265,z),(.12,.07,.12),'hair2')
capsule('ponytail_root',(-.22,.19,2.83),(-.40,.31,2.60),.12,'hair'); capsule('ponytail_mid',(-.40,.31,2.60),(-.48,.34,2.40),.105,'hair2'); uv('ponytail_tip',(-.47,.34,2.38),(.12,.12,.14),'hair')
for x in [-.13,.13]:
 uv('eye_white'+str(x),(x,-.292,2.79),(.067,.025,.082),'white'); uv('iris'+str(x),(x,-.319,2.79),(.035,.018,.05),'eye'); uv('eye_glint'+str(x),(x-.012,-.338,2.815),(.012,.009,.014),'white',1); box('brow'+str(x),(x,-.306,2.90),(.12,.025,.025),'hair')
uv('nose',(0,-.333,2.72),(.045,.04,.055),'skin2')
for i in range(5):
 x=(i-2)*.025; z=2.655-0.018*(1-(x/.05)**2); uv('smile'+str(i),(x,-.329,z),(.018,.012,.012),'hair2',1)
uv('helmet_crown',(0,0,3.22),(.40,.34,.23),'yellow'); cyl('helmet_brim',(0,0,3.11),(0,0,3.16),.43,'yellow2',40)
box('helmet_band',(0,-.328,3.16),(.60,.025,.075),'brown2'); cyl('lamp_mount',(0,-.37,3.20),(0,-.43,3.20),.105,'black',24)
uv('lamp_lens',(0,-.455,3.20),(.085,.035,.085),'yellow2'); uv('lamp_glow',(0,-.484,3.20),(.045,.012,.045),'white')
for x in [-.29,.29]: uv('helmet_rivet'+str(x),(x,-.20,3.22),(.025,.025,.025),'gold',1)
uv('helmet_badge',(-.19,-.30,3.27),(.055,.018,.055),'yellow2',1)
S.export('heroine_blockout_v02.glb')
print('GLB généré :',len(S.geometry),'éléments, hauteur',round(float(S.bounds[1,2]-S.bounds[0,2]),2))
