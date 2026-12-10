# blender/props.py — Blender adapter for the code-built props.
#
# The default render path is Node + three.js (engine/render.mjs);
# Blender is an OPTIONAL path only (stills, beveled meshes), never
# the default for a text-only model. This file adapts the prop
# specs from assets/props.mjs into Blender Python (bpy) snippets
# so the same props can be rebuilt in Blender by hand — same
# sizes, same colours, same places. Nothing here runs Blender
# itself, and no code is copied from any other repo: the numbers
# are paraphrased from our own props module.
#
# Usage:
#     python3 blender/props.py            # list the props
#     python3 blender/props.py bench      # print the bpy snippet
# Run the printed snippet in Blender's scripting workspace.
"""Props available to the Blender path, in metres, ground y = 0."""

PROPS = {
    # name: (kind, size, colour) — kind is the bpy primitive.
    # Full part lists live in assets/props.mjs; this table is the
    # quick reference the Blender user reads first.
    "red-button-pole": ("hero prop: pole 1.3 m + red dome button on top, total 1.6 m",
                        "button red #d21f2b, pole grey #8a8f98"),
    "bench": ("bench: 1.7 m wide wooden seat + backrest, iron legs",
              "wood #8a5a2e, iron #3a3a3a"),
    "clock-tower": ("tower: 2.4 m square, 9 m tall, clock face at 7.2 m, red pyramid roof",
                    "brick #b06a4a, cream #f0e6d2, roof #a83a2e"),
    "fountain": ("fountain: 3.4 m wide stone basin, centre column, top bowl",
                 "stone #b8b8b0, water #5aa8d8"),
    "house": ("house: 4 m square, 3 m walls, gable roof, door + windows",
              "walls vary, roofs #a83a2e / #3a5a8a / #4a7a4a"),
    "tree": ("tree: trunk + 4 foliage spheres, about 3.2 m tall",
             "trunk #6e4520, leaves #3a7a3a"),
    "sign": ("sign: two posts + 1.5 m board reading 'Stay 3 steps back.'",
             "wood #c8a86a, board white #f8f4e8, text #1a1a1a"),
    "street-lamp": ("lamp: 2.8 m post, glowing sphere at 2.9 m",
                    "post #2a2a2a, glow #ffe9a8"),
}

SNIPPETS = {
    "red-button-pole": '''import bpy
# Red button on a pole — hero prop. Same size, same red, same place in every shot.
bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=1.3, location=(0, 0, 0.85))
pole = bpy.context.active_object; pole.name = "Pole"
bpy.ops.mesh.primitive_cylinder_add(radius=0.32, depth=0.12, location=(0, 0, 1.50))
housing = bpy.context.active_object; housing.name = "ButtonHousing"
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.28, location=(0, 0, 1.58))
button = bpy.context.active_object; button.name = "RedButton"
button.scale = (1, 1, 0.55)  # squashed dome
# Colour the button #d21f2b (the button's red — use for the button only).
''',
    "bench": '''import bpy
# Bench — 1.7 m wide, seat at 0.45 m. Mia sits here every afternoon.
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.45))
seat = bpy.context.active_object; seat.name = "BenchSeat"
seat.scale = (1.7, 0.5, 0.08)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.26, 0.72))
back = bpy.context.active_object; back.name = "BenchBack"
back.scale = (1.7, 0.05, 0.10)
''',
}


def blender_script_for(name):
    """Return the bpy snippet for a prop, or a stub naming the parts."""
    if name in SNIPPETS:
        return SNIPPETS[name]
    if name not in PROPS:
        raise ValueError(f"Unknown prop: {name}. Known: {', '.join(PROPS)}")
    desc, colours = PROPS[name]
    return (f"# {name} — {desc}\n# Colours: {colours}\n"
            f"# Full part list: assets/props.mjs build{''.join(w.capitalize() for w in name.split('-'))}()\n")


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        print(blender_script_for(sys.argv[1]))
    else:
        for name, (desc, colours) in PROPS.items():
            print(f"{name:18} {desc} [{colours}]")
