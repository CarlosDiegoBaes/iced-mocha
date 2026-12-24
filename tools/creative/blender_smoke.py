"""A real rendered geometry test, not a substitute for production photography."""
import sys
from pathlib import Path

import bpy

output = Path(sys.argv[-1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1)
sphere = bpy.context.object
material = bpy.data.materials.new("Test blue glaze")
material.diffuse_color = (0.08, 0.3, 0.65, 1)
sphere.data.materials.append(material)
bpy.ops.object.shade_smooth()
bpy.ops.object.camera_add(location=(4, -5, 3))
camera = bpy.context.object
camera.rotation_euler = (-camera.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = camera
bpy.ops.object.light_add(type="AREA", location=(2, -3, 5))
light = bpy.context.object
light.data.energy = 700
light.data.shape = "DISK"
light.data.size = 4
light.rotation_euler = (-light.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"
scene.cycles.samples = 8
scene.cycles.use_denoising = False
scene.render.resolution_x = scene.render.resolution_y = 128
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)
