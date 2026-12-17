import json
import math
import os
import sys
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from blender_village.primitives import build_material_palette
from blender_village.zones_terrain import build_terrain_and_commons
from blender_village.zones_work import build_entrance_zone, build_dev_cottage, build_creative_hub, build_town_hall
from blender_village.zones_leisure import build_recreation_cottage, build_sky_garden_zone
from blender_village.characters import build_all_characters


def reset_empty_scene():
    bpy.ops.wm.read_homefile(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    return scene


def setup_preview_camera_and_lights(scene):
    world = bpy.data.worlds.new("VillageWorld")
    bg_node = world.node_tree.nodes.get("Background")
    if bg_node:
        bg_node.inputs[0].default_value = (0.87, 0.83, 0.75, 1.0)
        bg_node.inputs[1].default_value = 0.85
    scene.world = world

    sun_data = bpy.data.lights.new("Sun_Main", type="SUN")
    sun_data.energy = 3.2
    sun_data.color = (1.0, 0.95, 0.86)
    sun_obj = bpy.data.objects.new("Sun_Main", sun_data)
    sun_obj.rotation_euler = (math.radians(52), math.radians(12), math.radians(-38))
    scene.collection.objects.link(sun_obj)

    cam_data = bpy.data.cameras.new("IsoCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 62.0
    cam_obj = bpy.data.objects.new("IsoCam", cam_data)
    cam_obj.location = (52.0, -52.0, 44.0)
    direction = cam_obj.location * -1.0
    direction.z += 3.5
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    return cam_obj


def render_preview(scene, output_path):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 760
    scene.render.filepath = output_path
    bpy.ops.render.render(write_still=True)


def export_village_assets(blend_path, glb_path):
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_materials="EXPORT",
        export_yup=True,
        export_cameras=False,
        export_lights=False
    )


def main():
    scene = reset_empty_scene()
    tex_dir = os.path.join(PROJECT_ROOT, "assets", "models", "textures")
    roster_path = os.path.join(PROJECT_ROOT, "config", "team-roster.json")
    layout_path = os.path.join(PROJECT_ROOT, "config", "village-layout.json")
    with open(roster_path, "r", encoding="utf-8") as roster_file:
        roster = json.load(roster_file)
    with open(layout_path, "r", encoding="utf-8") as layout_file:
        layout = json.load(layout_file)

    mats = build_material_palette(tex_dir)
    build_terrain_and_commons(mats)
    build_entrance_zone(mats)
    crew_furniture = layout.get("crewFurniture", [])
    build_dev_cottage(layout["desks"], mats, crew_furniture)
    build_creative_hub(layout["desks"], mats, bpy.data.collections.get("Village_Animated"), crew_furniture)
    build_town_hall(layout["desks"], mats, bpy.data.collections.get("Village_Animated"), crew_furniture)
    build_recreation_cottage(mats, bpy.data.collections.get("Village_Animated"))
    build_sky_garden_zone(mats, bpy.data.collections.get("Village_Animated"))
    build_all_characters(roster, layout, mats)

    setup_preview_camera_and_lights(scene)
    print(f"VILLAGE_V09_OBJECTS={len(bpy.data.objects)}")

    blend_path = os.path.join(PROJECT_ROOT, "assets", "models", "nongton-village.blend")
    glb_path = os.path.join(PROJECT_ROOT, "assets", "models", "nongton-village.glb")
    export_village_assets(blend_path, glb_path)

    if "--preview" in sys.argv:
        idx = sys.argv.index("--preview")
        if idx + 1 < len(sys.argv):
            render_preview(scene, sys.argv[idx + 1])


if __name__ == "__main__":
    main()
