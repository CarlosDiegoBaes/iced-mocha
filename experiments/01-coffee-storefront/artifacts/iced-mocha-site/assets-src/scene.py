# Original Loudspoon renders. Run: python scene.py <job> <out.png> [size] [samples] [arg]
import bpy, math, sys, random
from mathutils import Vector
job, out = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 400
spp = int(sys.argv[4]) if len(sys.argv) > 4 else 48
arg = sys.argv[5] if len(sys.argv) > 5 else ''
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = spp
S.cycles.use_denoising = True; S.render.film_transparent = True
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Standard'
S.render.resolution_x = S.render.resolution_y = size

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c) + (1,)
def mat(name, color, rough=.4, metal=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    return m
def noise_bump(m, scale, strength, dist=.02):
    t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = 6
    b = t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    t.links.new(n.outputs[0], b.inputs['Height']); t.links.new(b.outputs[0], t.nodes['Principled BSDF'].inputs['Normal'])
def lathe(name, pts, m, seg=96, smooth=True):
    v, f = [], []
    for r, z in pts:
        for i in range(seg):
            a = 2*math.pi*i/seg; v.append((r*math.cos(a), r*math.sin(a), z))
    for j in range(len(pts)-1):
        for i in range(seg):
            k = (i+1) % seg; f.append((j*seg+i, j*seg+k, (j+1)*seg+k, (j+1)*seg+i))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o
def area(loc, energy, sz, target=(0, 0, 0), color=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = energy; l.size = sz; l.color = color
    o = bpy.data.objects.new('a', l); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
def camera(loc, target, ortho=None, lens=70):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = loc
    d = Vector(target)-Vector(loc)
    o.rotation_euler = (0, 0, 0) if abs(d.x)+abs(d.y) < 1e-6 else d.to_track_quat('-Z', 'Y').to_euler()
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    else: c.lens = lens
    S.collection.objects.link(o); S.camera = o
def catcher(z=0):
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, z)); bpy.context.object.is_shadow_catcher = True
def world(s, col='#dfe9ff'):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = lin(col); w.node_tree.nodes['Background'].inputs[1].default_value = s

def studio():
    # striped soft-box surroundings so bare steel has something to reflect
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; t = w.node_tree
    g = t.nodes.new('ShaderNodeTexCoord'); x = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); m = t.nodes.new('ShaderNodeMath')
    m.operation = 'MULTIPLY_ADD'; m.inputs[1].default_value = .5; m.inputs[2].default_value = .5
    t.links.new(g.outputs['Generated'], x.inputs[0]); t.links.new(x.outputs[0], m.inputs[0]); t.links.new(m.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], t.nodes['Background'].inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.9, .93, 1, 1); e[1].position = 1; e[1].color = (.75, .8, .95, 1)
    for p, c in ((.30, .95), (.42, .22), (.5, .62), (.56, 1.0), (.66, .5), (.75, .12)): k = e.new(p); k.color = (c*.92, c*.95, c, 1)
    t.nodes['Background'].inputs[1].default_value = .8

def bean(loc, rot, m, s=1.0, seed=0):
    # half ellipsoid, flat face carries the crease
    rnd = random.Random(seed); v, f = [], []; U, V = 40, 48
    for i in range(U+1):
        th = math.pi*i/U
        for j in range(V):
            ph = 2*math.pi*j/V
            x = math.cos(th); y = math.sin(th)*math.cos(ph)*.70; z = math.sin(th)*math.sin(ph)
            if z > 0: z = .20*z*(1-(y/.7)**2*.35)
            else: z = .52*z
            if math.sin(ph) > 0:
                c = y - .07*math.sin(x*3.0)
                z -= .30*math.exp(-(c/.065)**2)*(1-x**4)
            v.append((x*s, y*s, z*s))
    for i in range(U):
        for j in range(V):
            k = (j+1) % V; f.append((i*V+j, i*V+k, (i+1)*V+k, (i+1)*V+j))
    me = bpy.data.meshes.new('bean'); me.from_pydata(v, [], f); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('bean', me); o.location = loc; o.rotation_euler = rot
    o.scale = (1+rnd.uniform(-.06, .06), 1+rnd.uniform(-.06, .06), 1); S.collection.objects.link(o); return o

if job == 'bowl':
    color = arg or '#2a0f08'
    cer = mat('cer', '#f6f4ef', .22, 0, .6)
    lathe('bowl', [(.0,.05),(.42,.05),(.46,0),(.52,0),(.55,.07),(.74,.25),(.89,.5),(.98,.74),(1.0,.80),(.985,.828),(.95,.82),(.915,.74),(.82,.5),(.66,.27),(.4,.14),(0,.12)], cer)
    cof = mat('cof', color, .06, 0, .3); b = cof.node_tree.nodes['Principled BSDF']
    t = cof.node_tree; g = t.nodes.new('ShaderNodeTexCoord'); ln = t.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .70; r.color_ramp.elements[0].color = lin(color)
    r.color_ramp.elements[1].position = .87; r.color_ramp.elements[1].color = lin('#4a200d')
    t.links.new(g.outputs['Object'], ln.inputs[0]); t.links.new(ln.outputs['Value'], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    lathe('coffee', [(0,.0),(.5,.0),(.80,.0),(.838,.006),(.862,.03)], cof).location = (0, 0, .58)
    # crema bubbles hugging the rim
    bub = mat('bub', '#b06a35', .15, 0, .8); rnd = random.Random(sum(map(ord, color)))
    for i in range(26):
        a = rnd.gauss(2.2, .55) if i < 18 else rnd.uniform(0, 6.28); q = rnd.uniform(.74, .835)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=rnd.uniform(.008, .026), location=(q*math.cos(a), q*math.sin(a), .583)); o = bpy.context.object
        o.data.materials.append(bub); bpy.ops.object.shade_smooth()
    catcher(); world(.46); area((-2.1, 2.4, 6), 440, 2.0); area((3, -2, 5), 30, 4)
    camera((.17, -.19, 10), (.17, -.19, 0), ortho=3.0)
elif job == 'spoon':
    st = mat('st', '#e8e8ea', .16, 1)
    # bowl of spoon
    v, f = [], []; U, V = 24, 64
    for layer, off in ((0, 0), (1, .035)):
        for i in range(U+1):
            r = i/U
            for j in range(V):
                a = 2*math.pi*j/V; v.append((.62*r*math.cos(a), .72*r*math.sin(a), -.26*(1-r*r)+off+.3))
    W = (U+1)*V
    for L in (0, 1):
        for i in range(U):
            for j in range(V):
                k = (j+1) % V; q = (L*W+i*V+j, L*W+i*V+k, L*W+(i+1)*V+k, L*W+(i+1)*V+j); f.append(q if L else q[::-1])
    for j in range(V):
        k = (j+1) % V; f.append((U*V+j, U*V+k, W+U*V+k, W+U*V+j))
    me = bpy.data.meshes.new('sp'); me.from_pydata(v, [], f); me.materials.append(st)
    for p in me.polygons: p.use_smooth = True
    S.collection.objects.link(bpy.data.objects.new('sp', me))
    # handle
    n = 90; v, f = [], []
    for i in range(n+1):
        t = i/n; y = -.66-3.0*t; w = (.075+.12*(1-t)**7+.085*t**1.6)*math.sqrt(max(0, 1-max(0, (t-.93)/.07)**2)+1e-4); z = .31+.16*math.sin(t*math.pi*.9); h = .035*(1 if t < .95 else .6)
        for a in range(16):
            q = 2*math.pi*a/16; v.append((w*math.cos(q), y, z+h*math.sin(q)))
    for i in range(n):
        for a in range(16):
            k = (a+1) % 16; f.append((i*16+a, i*16+k, (i+1)*16+k, (i+1)*16+a))
    f.append(tuple(range(n*16, n*16+16)))
    me = bpy.data.meshes.new('h'); me.from_pydata(v, [], f); me.materials.append(st)
    for p in me.polygons: p.use_smooth = True
    S.collection.objects.link(bpy.data.objects.new('h', me))
    for o in S.collection.objects: o.rotation_euler = (0, 0, math.radians(135))
    catcher(); studio(); area((-2.1, 2.4, 6), 420, 2.0)
    camera((1.12, .92, 10), (1.12, .92, 0), ortho=4.1)
elif job == 'tin':
    # arg: "color|label.png"
    col, label = arg.split('|')
    paint = mat('p', col, .38, 0, .25); steel = mat('s', '#d9dce2', .22, 1)
    R, H = 1.0, 2.35
    body = lathe('body', [(0,0),(R-.04,0),(R,.03),(R,.10),(R-.015,.12),(R-.015,H-.02),(R-.02,H)], steel)
    seg, v, f, uv = 160, [], [], []
    for i in range(seg+1):
        a = -math.pi/2 + 2*math.pi*(i/seg-.5)
        for z in (.13, H-.03): v.append(((R-.008)*math.cos(a), (R-.008)*math.sin(a), z))
    for i in range(seg): f.append((2*i, 2*i+2, 2*i+3, 2*i+1))
    me = bpy.data.meshes.new('lab'); me.from_pydata(v, [], f); u = me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth = True
        for li, vi in zip(p.loop_indices, p.vertices): u.data[li].uv = ((vi//2)/seg, vi % 2)
    lm = mat('lab', col, .42, 0, .15); t = lm.node_tree; im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(label)
    t.links.new(im.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(lm)
    S.collection.objects.link(bpy.data.objects.new('lab', me))
    lathe('lid', [(R-.02,H-.02),(R+.02,H),(R+.025,H+.03),(R+.025,H+.27),(R+.01,H+.30),(R-.05,H+.315),(R-.09,H+.29),(R-.13,H+.285),(0,H+.285)], steel)
    catcher(); world(.55); area((-4, -3.5, 6), 430, 2.2, (0, 0, 1)); area((4.5, -3, 3), 90, 3, (0, 0, 1))
    S.render.resolution_y = int(size*1.2)
    camera((0, -11, 4.6), (.12, 0, 1.22), lens=92)
elif job == 'beans':
    # nine beans, green to dark, along a line
    cols = ['#8d9a6b', '#a5a064', '#bd9a50', '#b57a35', '#98582a', '#7a3f1f', '#5c2c18', '#411d12', '#2a120c']
    for i, c in enumerate(cols):
        m = mat(c, c, .62-.03*i, 0, .02*i); noise_bump(m, 26, .35-.02*i, .03); s = .78+.035*i
        bean(((i-4)*2.15, 0, .5*s), (0, 0, math.pi/2+random.Random(i+3).uniform(-.16, .16)), m, s, i)
    catcher(); world(.55); area((-8, 9, 12), 2600, 3.5); area((9, -5, 12), 500, 8)
    S.render.resolution_y = int(size*.16)
    camera((.1, -.05, 20), (.1, -.05, 0), ortho=20)
elif job == 'pile':
    # beans dropped with rigid-body physics; fills a wide frame
    m = [mat('a%d' % i, c, .42, 0, .12) for i, c in enumerate(['#4a2214', '#542817', '#3f1c11', '#5d2f1a'])]
    for x in m: noise_bump(x, 22, .25, .03)
    bpy.ops.rigidbody.world_add(); rnd = random.Random(4)
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.ops.rigidbody.object_add(type='PASSIVE'); bpy.context.object.is_shadow_catcher = True
    for i in range(300):
        a = rnd.gauss(0, 1); o = bean((rnd.uniform(-9, 9), rnd.gauss(0, 1.1), 1.2+i*.055), (rnd.uniform(0, 6.2), rnd.uniform(0, 6.2), rnd.uniform(0, 6.2)), m[i % 4], .62, i)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(); o.rigid_body.collision_shape = 'CONVEX_HULL'; o.rigid_body.friction = .8; o.rigid_body.linear_damping = .3; o.rigid_body.angular_damping = .5
    S.rigidbody_world.point_cache.frame_end = 200
    for fr in range(1, 190): S.frame_set(fr)
    world(.5); area((-8, 8, 12), 2600, 3); area((9, -6, 12), 400, 8)
    S.render.resolution_y = int(size*.42)
    camera((0, 0, 24), (0, 0, 0), ortho=20)
S.render.filepath = out; bpy.ops.render.render(write_still=True)
