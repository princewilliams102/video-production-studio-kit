import bpy, sys, math, json, random
from pathlib import Path
from mathutils import Vector
D=Path(sys.argv[-1])
plan=json.loads((D/'plan.json').read_text())
assert plan['visualStyle']=='zackd-3d-explainer'
cuts=plan['cuts']
s=bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
s.render.engine='BLENDER_WORKBENCH'
s.display.render_aa='FXAA'
sh=s.display.shading
sh.light='STUDIO'
sh.color_type='OBJECT'
sh.show_cavity=True
sh.cavity_type='WORLD'
sh.show_specular_highlight=True
s.view_settings.view_transform='Standard'
s.render.film_transparent=True
s.render.resolution_x,s.render.resolution_y=540,960
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.compression=10
s.render.filepath=str(D/'frame')
s.render.fps=24
s.frame_start=1
s.frame_end=plan['durationSec']*24
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.lens=52
teal=(.015,.45,.48,1)
ink=(.014,.044,.08,1)
steel=(.62,.78,.89,1)
water=(.018,.35,1,1)
ice=(.58,.96,1,1)
hot=(1,.17,.025,1)
def ring(r,h,z,color,th=.07,half=False):
    n=80
    verts=[]
    faces=[]
    for i in range(n+1):
        a=(math.pi if half else math.tau)*i/n
        for R,Z in [(r,z-h/2),(r,z+h/2),(r-th,z+h/2),(r-th,z-h/2)]:
            verts.append((R*math.cos(a),R*math.sin(a),Z))
        if i:
            for j in range(4):
                b=i*4+j
                c=i*4+(j+1)%4
                faces.append((b-4,b,c,c-4))
    if half: faces.extend([(3,2,1,0),tuple(range(n*4,n*4+4))])
    m=bpy.data.meshes.new('wall')
    m.from_pydata(verts,[],faces)
    o=bpy.data.objects.new('wall',m)
    s.collection.objects.link(o)
    o.color=color
    mod=o.modifiers.new('edge','BEVEL')
    mod.width=.025
    mod.segments=3
    return o
outer=ring(1,3.9,0,teal)
back=ring(1,3.9,0,teal,half=True)
inside=ring(.76,3.66,.1,steel,half=True)
base=ring(1.01,.19,-1.96,ink,1)
lip=ring(1.01,.14,1.91,steel,.32)
cap=ring(1.035,.49,2.24,ink,1)
band=ring(1.045,.09,2.12,teal)
fluid=ring(.68,2.88,-.24,water,.679)
cubes=[]
for i in range(3):
    bpy.ops.mesh.primitive_cube_add(size=.63)
    o=bpy.context.object
    o.color=ice
    mod=o.modifiers.new('soft','BEVEL')
    mod.width=.105
    mod.segments=5
    cubes.append(o)
random.seed(21)
particles=[]
for i in range(30):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.068)
    o=bpy.context.object
    o.color=hot
    particles.append((o,random.uniform(-1.45,1.35),random.random()))
def pose(scene):
    t=(scene.frame_current-1)/24
    stage=sum(t>=x for x in cuts)-1
    u=t-cuts[stage]
    cross=(2.5<=t<cuts[3])
    outer.hide_render=cross
    back.hide_render=not cross
    inside.hide_render=stage==1 or not cross
    back.color=steel if stage==1 else teal
    lift=1.65 if cross else 0
    if stage==3: lift=max(0,1-u/3)*2.3
    cap.location.z=band.location.z=lift
    for i,o in enumerate(cubes):
        o.location=(.32*math.cos(i*2.1),.29*math.sin(i*2.1),1.21+.47*(i==2)+.065*math.sin(t*3+i))
        o.rotation_euler=(.23,.25*math.sin(t+i),t*.53+i)
        k=1-.90*u/15 if stage==1 else 1
        o.scale=(k,k,k)
    for i,(o,z,q) in enumerate(particles):
        o.hide_render=not cross or t>=42
        p=(t*.57+q)%1
        x=2.2-1.9*p if stage==1 else .88+1.45*abs(2*p-1)
        o.location=((-1 if i%2 else 1)*x,-.11,z+.08*math.sin(t*4+i))
    angle=.24*math.sin(t*.9) if cross else t*1.45
    d=14.5-1.3*math.sin(u*.55)
    target=Vector((0,0,.16))
    if t<2.5: d=17-t*2
    if 10<t<15 or 26<t<33:
        d=6.9+.6*math.cos(t)
        target.x=.76
    if 15<=t<21 or 38<t<44:
        d=6.8+.8*math.sin(t)
        target.z=1.25
    if 33<=t<38: angle=.65*math.sin(t*1.2)
    if t>=51: d=14.7-.9*math.sin(u*.64)
    cam.location=target+Vector((math.sin(angle)*d,-math.cos(angle)*d,d*(.19+.10*math.sin(t*.66))))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
bpy.app.handlers.frame_change_pre.append(pose)
pose(s)
bpy.ops.render.render(animation=True)
