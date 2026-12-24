"""Render a user-approved local blend file with autoexec disabled."""
import sys
from pathlib import Path

import bpy

scene_path, output = map(lambda p: Path(p).resolve(), sys.argv[-2:])
bpy.ops.wm.open_mainfile(filepath=str(scene_path), use_scripts=False)
scene = bpy.context.scene
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)
