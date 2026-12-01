"""Quick preview video of rendered frames (no interpolation) using Blender's video editor.

blender -b --factory-startup -P preview_mp4.py -- <png_dir> <out.mp4> [fps]
"""
import sys
from pathlib import Path

import bpy

a = sys.argv[sys.argv.index("--") + 1:]
src, out = Path(a[0]), Path(a[1])
fps = int(a[2]) if len(a) > 2 else 8
files = sorted(p for p in src.glob("*.png") if p.stem.isdigit())

sc = bpy.context.scene
sc.sequence_editor_create()
ed = sc.sequence_editor
strips = ed.strips if hasattr(ed, "strips") else ed.sequences
st = strips.new_image("walk", str(files[0]), channel=1, frame_start=1)
for p in files[1:]:
    st.elements.append(p.name)
st.frame_final_duration = len(files)
sc.frame_start, sc.frame_end = 1, len(files)
sc.render.fps = fps
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1280, 720, 100
if hasattr(sc.render.image_settings, "media_type"):   # Blender 5: video output is a media type
    sc.render.image_settings.media_type = "VIDEO"
sc.render.image_settings.file_format = "FFMPEG"
sc.render.ffmpeg.format = "MPEG4"
sc.render.ffmpeg.codec = "H264"
sc.render.ffmpeg.constant_rate_factor = "HIGH"
sc.render.filepath = str(out)
sc.render.use_file_extension = False
bpy.ops.render.render(animation=True)
print("preview:", out, len(files), "frames")
