"""Build the Field–01 enclosure in Blender and print its control positions.

Run from the repository root with Blender 5.3 in background mode.
    blender -b --factory-startup --python examples/maren-audio-src/instrument.py

The result is field.webp in the current directory. Append -- proof for a
half-scale field-preview.webp. For matching panel lettering, set FIELD_FONTS
to a local directory with Arial.ttf, Arial Bold.ttf and Courier New Bold.ttf.
"""

import math
import os
import sys
from math import cos, pi, sin
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Run as a background job to keep the current scene intact.")

proof = "proof" in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6 if proof else 28
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 2280
scene.render.resolution_y = 1700
scene.render.resolution_percentage = 50 if proof else 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 96
scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = str(Path('field-preview.webp' if proof else 'field.webp').resolve())
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Booth')
scene.world.color = (0.55, 0.55, 0.55)


def mat(name, rgb, rough=0.35, metal=0, grain=0):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    nd = m.node_tree.nodes
    p = nd.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if grain:
        tex = nd.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = grain
        bumps = nd.new('ShaderNodeBump')
        bumps.inputs['Strength'].default_value = 0.22
        bumps.inputs['Distance'].default_value = 0.001
        m.node_tree.links.new(tex.outputs['Fac'], bumps.inputs['Height'])
        m.node_tree.links.new(bumps.outputs['Normal'], p.inputs['Normal'])
    return m


main = mat('powder coat', (0.024, 0.025, 0.026), 0.41, 0.68, 480)
base = mat('anodized', (0.016, 0.017, 0.018), 0.3, 0.74, 580)
edge = mat('rolled', (0.06, 0.064, 0.065), 0.3, 0.87)
rubber = mat('rubber', (0.007, 0.007, 0.008), 0.6)
steel = mat('steel', (0.62, 0.64, 0.65), 0.23, 0.94)
dial = mat('dial', (0.037, 0.038, 0.039), 0.38, 0.66, 155)
label = mat('ink', (0.82, 0.81, 0.76), 0.6, 0.02)
tick = mat('ticks', (0.36, 0.36, 0.33), 0.52)
orange = mat('tangerine', (1, 0.043, 0.001), 0.36, 0.1, 95)
glass = mat('black', (0.003, 0.003, 0.003), 0.5, 0.9)
key = mat('keycap', (0.095, 0.094, 0.091), 0.44, 0, 75)


def finish(o, m, r=0, n=4):
    o.data.materials.append(m)
    if r:
        bev = o.modifiers.new('R', 'BEVEL')
        bev.segments = n
        bev.width = r
        bev.harden_normals = True
        o.modifiers.new('Normals', 'WEIGHTED_NORMAL')
    return o


def mesh(name, verts, faces, m, r=0):
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(verts, [], faces)
    geo.update()
    o = bpy.data.objects.new(name, geo)
    scene.collection.objects.link(o)
    return finish(o, m, r)


def extrude(name, pts, depth, material, bevel):
    n = len(pts)
    vertices = [(u, v, k) for k in (-depth / 2, depth / 2) for u, v in pts]
    faces = [list(reversed(range(n))), list(range(n, n * 2))]
    faces.extend(((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)))
    return mesh(name, vertices, faces, material, bevel)


def slab(x, y, z, w, h, d, m, r=0, angle=0, rounding=0):
    if rounding:
        pts = []
        for i in range(4):
            a = pi * 0.5 * i
            cx = math.copysign(w * 0.5 - rounding, cos(a + 0.5))
            cy = math.copysign(h * 0.5 - rounding, sin(a + 0.5))
            for j in range(10):
                arc = a + pi * 0.5 * j / 9
                pts.append((cx + rounding * cos(arc), cy + rounding * sin(arc)))
    else:
        pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    o = extrude('body', pts, d, m, r)
    o.location = (x, y, z)
    o.rotation_euler.z = angle
    return o


def disc(x, y, z, r, h, m, e=0, num=100, flute=0):
    pts = []
    for i in range(num):
        a = i * pi * 2 / num
        rr = r - i % 2 * flute
        pts.append((rr * cos(a), rr * sin(a)))
    o = extrude('dial', pts, h, m, e)
    o.location = (x, y, z)
    return o


def lettering(name):
    folder = Path(os.environ.get('FIELD_FONTS', '/System/Library/Fonts/Supplemental'))
    font = folder / name
    if font.is_file():
        return bpy.data.fonts.load(str(font))
    return None


normal = lettering('Arial.ttf')
bold = lettering('Arial Bold.ttf')
mono = lettering('Courier New Bold.ttf')


def text(x, y, z, msg, size, m=label, font=normal, align='CENTER', spacing=1.0):
    t = bpy.data.curves.new('Print', 'FONT')
    t.body = msg
    if font is not None:
        t.font = font
    t.size = size
    t.align_x = align
    t.align_y = 'CENTER'
    t.space_character = spacing
    o = bpy.data.objects.new(msg, t)
    scene.collection.objects.link(o)
    o.location = (x, y, z)
    return finish(o, m)


# Milled enclosure
slab(0, 0, 0.142, 2.48, 1.42, 0.235, base, 0.024, 0, 0.061)
slab(0, 0, 0.232, 2.486, 1.425, 0.081, main, 0.009, 0, 0.058)
slab(0, 0, 0.276, 2.472, 1.412, 0.012, rubber, 0.004, 0, 0.053)
slab(0, 0, 0.287, 2.485, 1.425, 0.026, main, 0.007, 0, 0.057)
for x in [-1.17, 1.17]:
    for y in [-0.646, 0.646]:
        disc(x, y, 0.3004, 0.025, 0.002, rubber, 0.0006, 36)
        disc(x, y, 0.302, 0.02, 0.004, edge, 0.001, 36)
        disc(x, y, 0.304, 0.009, 0.001, rubber, 0, 6)
        disc(x, y, 0.02, 0.046, 0.039, rubber, 0.006, 24)
for i in range(43):
    slab(-1.06 + i * 0.022, -0.7106, 0.139, 0.009, 0.004, 0.094, rubber, 0.0015)
for i in range(39):
    slab(1.2404, -0.511 + i * 0.027, 0.145, 0.003, 0.012, 0.09, rubber, 0.001)
for i in range(3):
    x = 0.74 + i * 0.153
    for radius, dep, mt in [
        (0.056, -0.713, rubber),
        (0.047, -0.719, edge),
        (0.036, -0.721, steel),
        (0.03, -0.724, rubber),
    ]:
        o = disc(x, dep, 0.124, radius, 0.012, mt, 0.0015, 48)
        o.rotation_euler.x = pi / 2
for i in range(7):
    slab(-1.05 + i * 0.016, 0.596, 0.301, 0.009, 0.075 - 0.015 * abs(i - 3), 0.002, orange, 0.0004)
text(-0.928, 0.594, 0.302, 'Maren Audio', 0.074, label, bold, 'LEFT', 0.94)
text(1.06, 0.6, 0.302, 'FIELD–01', 0.093, label, bold, 'RIGHT', 0.955)
text(0.115, 0.6, 0.302, 'RESONANCE INSTRUMENT', 0.033, label, mono, 'LEFT', 1.1)
slab(0.0, 0.511, 0.301, 2.145, 0.002, 0.001, tick)

# resonant membrane
x = -0.569
y = -0.046
for z, r, h, m, e in [
    (0.301, 0.517, 0.002, rubber, 0.0005),
    (0.308, 0.505, 0.014, edge, 0.004),
    (0.312, 0.495, 0.009, base, 0.003),
    (0.316, 0.482, 0.01, steel, 0.002),
    (0.317, 0.48, 0.012, edge, 0.003),
    (0.321, 0.468, 0.008, glass, 0.001),
]:
    disc(x, y, z, r, h, m, e, 256)
for i in range(108):
    a = 2 * pi * i / 108
    major = i % 9 == 0
    slab(x + 0.532 * cos(a), y + 0.532 * sin(a), 0.301,
         0.018 if major else 0.008, 0.003, 0.001, label if major else tick, 0, a)
text(x, -0.627, 0.301, 'P L A T E   /   E X C I T E', 0.032, label, mono)
slab(0.028, -0.057, 0.301, 0.002, 1.086, 0.001, tick)

# six encoders and their silk screens
for i, txt in enumerate(['MASS', 'DAMPING', 'OUTPUT', 'DRIVE', 'FOLD', 'MIX']):
    x = 0.234 + 0.34 * (i % 3)
    y = 0.309 - 0.41 * (i // 3)
    for k in range(29):
        a = (-0.75 + 1.5 * k / 28) * pi
        major = k % 7 == 0
        slab(x + 0.153 * sin(a), y + 0.153 * cos(a), 0.301,
             0.004, 0.021 if major else 0.009, 0.001, label if major else tick, 0, -a)
    disc(x, y, 0.304, 0.135, 0.008, rubber, 0.003)
    disc(x, y, 0.311, 0.126, 0.012, edge, 0.002)
    disc(x, y, 0.388, 0.118, 0.145, orange if i == 2 else base, 0.001, 160, 0.006)
    disc(x, y, 0.46, 0.115, 0.014, orange if i == 2 else edge, 0.004)
    disc(x, y, 0.468, 0.107, 0.005, orange if i == 2 else dial, 0.0015)
    text(x, y - 0.176, 0.302, txt, 0.032, label, bold, 'CENTER', 1.14)
slab(0.568, -0.471, 0.302, 1.019, 0.194, 0.008, rubber, 0.003, 0, 0.023)
for i, txt in enumerate(['IRON', 'GLASS', 'BRASS', 'TAPE']):
    x = 0.199 + 0.246 * i
    slab(x, -0.471, 0.338, 0.224, 0.165, 0.075, key, 0.012, 0, 0.021)
    slab(x, -0.471, 0.374, 0.21, 0.151, 0.006, key, 0.002, 0, 0.019)
    text(x, -0.47, 0.378, '0' + str(i + 1), 0.065, label, normal)
    text(x, -0.616, 0.302, txt, 0.029, label, bold, 'CENTER', 1.12)
    disc(x, -0.346, 0.304, 0.011, 0.006, glass, 0.001, 32)

# contact shadow
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
ground = bpy.context.object
ground.visible_camera = False
finish(ground, mat('paper', (0.68, 0.676, 0.655), 0.7))


def light(x, y, z, w, h, power, col=(1, 1, 1)):
    bpy.ops.object.light_add(type='AREA', location=(x, y, z))
    o = bpy.context.object
    o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    o.data.shape = 'RECTANGLE'
    o.data.size = w
    o.data.size_y = h
    o.data.energy = power
    o.data.color = col


light(-3, 1, 5, 3.8, 3.5, 440, (1, 0.97, 0.935))
light(-2, 3, 1.4, 4, 0.9, 200)
light(1.3, -4, 1.6, 4, 0.25, 82)
light(4, 1, 1, 0.28, 2.5, 130)

# Orthographic camera shared by the projection and the render
bpy.ops.object.camera_add(location=(2.05, -5.7, 10.6))
cam = bpy.context.object
cam.rotation_euler = (Vector((0, 0, 0.165)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 3.12
scene.camera = cam
bpy.context.view_layer.update()


def proj(x, y, z):
    """Return left and top percentages for the HTML controls."""
    p = world_to_camera_view(scene, cam, Vector((x, y, z)))
    return (round(100 * p[0], 4), round(100 * (1 - p[1]), 4))


for x, y in [(-0.569, -0.046), (-0.106, -0.046), (-0.569, 0.417)]:
    print('DISPLAY', proj(x, y, 0.325))
for i in range(4):
    print('KEY', proj(0.199 + 0.246 * i, -0.471, 0.378), proj(0.199 + 0.246 * i, -0.346, 0.305))
for i in range(6):
    print('DIAL', proj(0.234 + 0.34 * (i % 3), 0.309 - 0.41 * (i // 3), 0.471), flush=True)
bpy.ops.render.render(write_still=True)
