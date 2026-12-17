import math
import bpy
from .primitives import ensure_collection, make_material, add_box, add_cyl


def attach_hand_props(col, member_id, forearm_r, mats):
    coffee_root = bpy.data.objects.new(f"{member_id}_Prop_Coffee", None)
    coffee_root.location = (0.0, 0.0, -0.25)
    coffee_root.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    col.objects.link(coffee_root)
    coffee_root.parent = forearm_r
    add_cyl(col, f"{member_id}_CupBody", (0.0, 0.0, 0.0), 0.072, 0.15, mats["plaster"], segments=8, parent=coffee_root)
    add_cyl(col, f"{member_id}_CupBrew", (0.0, 0.0, 0.068), 0.058, 0.025, mats["wood_dark"], segments=8, parent=coffee_root)

    cue_root = bpy.data.objects.new(f"{member_id}_Prop_PoolCue", None)
    cue_root.location = (0.0, 0.0, -0.24)
    col.objects.link(cue_root)
    cue_root.parent = forearm_r
    add_cyl(col, f"{member_id}_CueStick", (0.0, 0.0, -0.48), 0.024, 1.32, mats["wood_light"], segments=6, parent=cue_root)

    paddle_root = bpy.data.objects.new(f"{member_id}_Prop_Paddle", None)
    paddle_root.location = (0.0, 0.0, -0.24)
    col.objects.link(paddle_root)
    paddle_root.parent = forearm_r
    add_box(col, f"{member_id}_PadHandle", (0.0, 0.0, -0.07), (0.04, 0.04, 0.14), mats["wood_mid"], parent=paddle_root)
    add_box(col, f"{member_id}_PadFace", (0.0, 0.0, -0.22), (0.18, 0.03, 0.20), mats["red_paint"], parent=paddle_root)

    clip_root = bpy.data.objects.new(f"{member_id}_Prop_Clipboard", None)
    clip_root.location = (0.0, 0.0, -0.24)
    col.objects.link(clip_root)
    clip_root.parent = forearm_r
    add_box(col, f"{member_id}_ClipBoard", (0.0, 0.03, -0.10), (0.24, 0.03, 0.28), mats["wood_mid"], rot_euler=(-0.35, 0.0, 0.0), parent=clip_root)
    add_box(col, f"{member_id}_ClipPaper", (0.0, 0.05, -0.10), (0.20, 0.02, 0.23), mats["plaster"], rot_euler=(-0.35, 0.0, 0.0), parent=clip_root)

    spat_root = bpy.data.objects.new(f"{member_id}_Prop_Spatula", None)
    spat_root.location = (0.0, 0.0, -0.24)
    col.objects.link(spat_root)
    spat_root.parent = forearm_r
    add_box(col, f"{member_id}_SpatStem", (0.0, 0.0, -0.20), (0.035, 0.03, 0.34), mats["wood_dark"], parent=spat_root)
    add_box(col, f"{member_id}_SpatBlade", (0.0, 0.0, -0.42), (0.13, 0.02, 0.16), mats["metal_silver"], parent=spat_root)


def attach_head_accessory(col, member_id, accessory, head, mats):
    if accessory == "glasses":
        add_box(col, f"{member_id}_GlassL", (-0.10, -0.22, 0.05), (0.13, 0.03, 0.11), mats["iron"], parent=head)
        add_box(col, f"{member_id}_GlassR", (0.10, -0.22, 0.05), (0.13, 0.03, 0.11), mats["iron"], parent=head)
        add_box(col, f"{member_id}_GlassBr", (0.0, -0.22, 0.06), (0.08, 0.03, 0.03), mats["iron"], parent=head)
    elif accessory == "headphones":
        add_box(col, f"{member_id}_HpBand", (0.0, 0.0, 0.34), (0.48, 0.08, 0.05), mats["iron"], parent=head)
        add_box(col, f"{member_id}_HpEarL", (-0.24, 0.0, 0.08), (0.07, 0.16, 0.18), mats["blue_paint"], parent=head)
        add_box(col, f"{member_id}_HpEarR", (0.24, 0.0, 0.08), (0.07, 0.16, 0.18), mats["blue_paint"], parent=head)


def build_articulated_leg(col, member_id, side_tag, x_off, body_pivot, pants_m, shoes_m):
    thigh = bpy.data.objects.new(f"{member_id}_Leg_{side_tag}", None)
    thigh.location = (x_off, 0.0, 0.66)
    col.objects.link(thigh)
    thigh.parent = body_pivot
    add_box(col, f"{member_id}_Thigh{side_tag}", (0.0, 0.0, -0.14), (0.18, 0.20, 0.28), pants_m, parent=thigh)

    shin = bpy.data.objects.new(f"{member_id}_Shin_{side_tag}", None)
    shin.location = (0.0, 0.0, -0.28)
    col.objects.link(shin)
    shin.parent = thigh
    add_box(col, f"{member_id}_Calf{side_tag}", (0.0, 0.0, -0.13), (0.16, 0.18, 0.26), pants_m, parent=shin)
    add_box(col, f"{member_id}_Shoe{side_tag}", (0.0, -0.04, -0.29), (0.19, 0.26, 0.13), shoes_m, parent=shin)


def build_articulated_arm(col, member_id, side_tag, x_off, body_pivot, shirt_m, skin_m, mats):
    upper = bpy.data.objects.new(f"{member_id}_Arm_{side_tag}", None)
    upper.location = (x_off, 0.0, 1.12)
    col.objects.link(upper)
    upper.parent = body_pivot
    add_box(col, f"{member_id}_UpperArm{side_tag}", (0.0, 0.0, -0.12), (0.15, 0.16, 0.24), shirt_m, parent=upper)

    forearm = bpy.data.objects.new(f"{member_id}_Forearm_{side_tag}", None)
    forearm.location = (0.0, 0.0, -0.24)
    col.objects.link(forearm)
    forearm.parent = upper
    add_box(col, f"{member_id}_ForearmMesh{side_tag}", (0.0, 0.0, -0.11), (0.13, 0.14, 0.22), shirt_m, parent=forearm)
    add_box(col, f"{member_id}_Hand{side_tag}", (0.0, 0.0, -0.24), (0.12, 0.12, 0.11), skin_m, parent=forearm)
    if side_tag == "R":
        attach_hand_props(col, member_id, forearm, mats)


def build_human_character(col, member, spawn_pos, mats):
    member_id = member["id"]
    look = member["look"]
    skin_m = make_material(f"CharSkin_{member_id}", color_hex=look["skin"], roughness=0.72)
    hair_m = make_material(f"CharHair_{member_id}", color_hex=look["hair"], roughness=0.8)
    shirt_m = make_material(f"CharShirt_{member_id}", color_hex=look["shirt"], roughness=0.78)
    pants_m = make_material(f"CharPants_{member_id}", color_hex=look["pants"], roughness=0.82)
    shoes_m = make_material(f"CharShoes_{member_id}", color_hex=look["shoes"], roughness=0.75)
    eye_m = make_material("CharEyeDark", color_hex="#18181B", roughness=0.4)

    root = bpy.data.objects.new(f"Char_{member_id}", None)
    root.location = spawn_pos
    col.objects.link(root)

    body_pivot = bpy.data.objects.new(f"{member_id}_BodyPivot", None)
    body_pivot.location = (0.0, 0.0, 0.0)
    col.objects.link(body_pivot)
    body_pivot.parent = root

    add_box(col, f"{member_id}_Torso", (0.0, 0.0, 0.92), (0.48, 0.28, 0.52), shirt_m, parent=body_pivot)
    build_articulated_leg(col, member_id, "L", -0.13, body_pivot, pants_m, shoes_m)
    build_articulated_leg(col, member_id, "R", 0.13, body_pivot, pants_m, shoes_m)
    build_articulated_arm(col, member_id, "L", -0.32, body_pivot, shirt_m, skin_m, mats)
    build_articulated_arm(col, member_id, "R", 0.32, body_pivot, shirt_m, skin_m, mats)

    head = bpy.data.objects.new(f"{member_id}_Head", None)
    head.location = (0.0, 0.0, 1.38)
    col.objects.link(head)
    head.parent = body_pivot
    add_box(col, f"{member_id}_Skull", (0.0, 0.0, 0.05), (0.42, 0.40, 0.42), skin_m, parent=head)
    add_box(col, f"{member_id}_HairTop", (0.0, 0.03, 0.24), (0.46, 0.45, 0.18), hair_m, parent=head)
    add_box(col, f"{member_id}_HairBack", (0.0, 0.19, 0.02), (0.45, 0.14, 0.44), hair_m, parent=head)
    add_box(col, f"{member_id}_EyeL", (-0.10, -0.21, 0.05), (0.06, 0.03, 0.07), eye_m, parent=head)
    add_box(col, f"{member_id}_EyeR", (0.10, -0.21, 0.05), (0.06, 0.03, 0.07), eye_m, parent=head)
    attach_head_accessory(col, member_id, look.get("accessory", "none"), head, mats)
    return root


def build_corgi_mascot(col, spawn_pos):
    orange_m = make_material("Corgi_Orange", color_hex="#E39B4B", roughness=0.8)
    cream_m = make_material("Corgi_Cream", color_hex="#FAF4E8", roughness=0.82)
    nose_m = make_material("Corgi_Nose", color_hex="#1E1B18", roughness=0.45)

    root = bpy.data.objects.new("Char_mascot", None)
    root.location = spawn_pos
    col.objects.link(root)

    body_pivot = bpy.data.objects.new("mascot_BodyPivot", None)
    col.objects.link(body_pivot)
    body_pivot.parent = root

    add_box(col, "mascot_Body", (0.0, 0.0, 0.28), (0.34, 0.62, 0.28), orange_m, parent=body_pivot)
    add_box(col, "mascot_Belly", (0.0, -0.05, 0.20), (0.28, 0.50, 0.14), cream_m, parent=body_pivot)

    for tag, lx, ly in (("FL", -0.11, -0.18), ("FR", 0.11, -0.18), ("BL", -0.11, 0.18), ("BR", 0.11, 0.18)):
        leg_pivot = bpy.data.objects.new(f"mascot_Leg_{tag}", None)
        leg_pivot.location = (lx, ly, 0.19)
        col.objects.link(leg_pivot)
        leg_pivot.parent = body_pivot
        add_box(col, f"mascot_Paw{tag}", (0.0, 0.0, -0.09), (0.09, 0.09, 0.18), cream_m, parent=leg_pivot)

    head = bpy.data.objects.new("mascot_Head", None)
    head.location = (0.0, -0.32, 0.42)
    col.objects.link(head)
    head.parent = body_pivot
    add_box(col, "mascot_Skull", (0.0, 0.0, 0.04), (0.32, 0.30, 0.28), orange_m, parent=head)
    add_box(col, "mascot_Snout", (0.0, -0.16, -0.02), (0.18, 0.14, 0.14), cream_m, parent=head)
    add_box(col, "mascot_Nose", (0.0, -0.24, 0.01), (0.07, 0.05, 0.05), nose_m, parent=head)
    add_box(col, "mascot_EarL", (-0.11, 0.02, 0.22), (0.08, 0.06, 0.16), orange_m, parent=head)
    add_box(col, "mascot_EarR", (0.11, 0.02, 0.22), (0.08, 0.06, 0.16), orange_m, parent=head)

    tail = bpy.data.objects.new("mascot_Tail", None)
    tail.location = (0.0, 0.32, 0.34)
    col.objects.link(tail)
    tail.parent = body_pivot
    add_box(col, "mascot_TailMesh", (0.0, 0.08, 0.04), (0.12, 0.18, 0.12), cream_m, parent=tail)
    return root


def build_all_characters(roster, layout, mats):
    col = ensure_collection("Village_Characters")
    assign_map = layout["initialRelaxAssignment"]
    relax_list = layout["relaxSpots"]
    for member in roster["members"]:
        spot = relax_list[assign_map.get(member["id"], 0)]
        build_human_character(col, member, (spot["bx"], spot["by"], spot["bz"]), mats)
    corgi_home = layout["corgiSpots"][0]
    build_corgi_mascot(col, (corgi_home["bx"], corgi_home["by"], corgi_home["bz"]))
    return col
