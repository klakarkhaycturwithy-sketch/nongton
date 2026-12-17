import math
import bpy
from .primitives import (
    ensure_collection,
    make_material,
    add_box,
    add_cyl,
    add_gable_prism,
    add_fence_run,
    add_picnic_table,
    add_beanbag
)


def build_recreation_cottage(mats, anim_col):
    col = ensure_collection("Zone_Lounge")
    lx, ly = 8.2, -1.2
    add_box(col, "Lng_DeckBase", (lx, ly - 0.65, 0.34), (8.2, 7.6, 0.56), mats["wood_deck"])
    add_box(col, "Lng_Steps", (lx - 1.5, ly - 4.75, 0.18), (2.2, 0.75, 0.32), mats["wood_mid"])
    add_fence_run(col, "Lng_DeckRailL", (lx - 3.95, ly - 4.35), (lx - 3.95, ly + 2.95), 0.62, mats, height=0.72)
    add_fence_run(col, "Lng_DeckRailF1", (lx - 3.95, ly - 4.35), (lx - 2.6, ly - 4.35), 0.62, mats, height=0.72)
    add_fence_run(col, "Lng_DeckRailF2", (lx - 0.35, ly - 4.35), (lx + 3.95, ly - 4.35), 0.62, mats, height=0.72)
    add_fence_run(col, "Lng_DeckRailR", (lx + 3.95, ly - 4.35), (lx + 3.95, ly + 2.95), 0.62, mats, height=0.72)
    add_box(col, "Lng_WallBack", (lx, ly + 2.92, 2.25), (7.8, 0.28, 3.25), mats["wood_dark"])
    add_box(col, "Lng_WallRightBack", (lx + 3.82, ly + 1.65, 2.25), (0.28, 2.6, 3.25), mats["wood_dark"])
    add_box(col, "Lng_PostFL", (lx - 3.78, ly - 2.1, 2.25), (0.24, 0.24, 3.25), mats["wood_dark"])
    add_box(col, "Lng_PostFR", (lx + 3.78, ly - 2.1, 2.25), (0.24, 0.24, 3.25), mats["wood_dark"])
    add_box(col, "Lng_RoofBack", (lx, ly + 1.65, 4.45), (8.4, 3.4, 0.22), mats["slate"], rot_euler=(0.42, 0.0, 0.0))
    add_box(col, "Lng_RoofBeamF", (lx, ly - 2.05, 3.82), (7.9, 0.20, 0.22), mats["wood_dark"])
    for idx in range(5):
        add_box(col, f"Lng_Rafter{idx}", (lx - 3.2 + idx * 1.6, ly - 0.1, 4.05), (0.14, 4.2, 0.14), mats["wood_mid"], rot_euler=(-0.12, 0.0, 0.0))
    add_box(col, "Lng_PoolBase", (lx - 0.1, ly + 0.1, 1.28), (2.45, 1.38, 0.22), mats["wood_mid"])
    add_box(col, "Lng_PoolFelt", (lx - 0.1, ly + 0.1, 1.41), (2.18, 1.12, 0.05), mats["pool_felt"], fit_unit=True)
    for idx, (bx, by, b_mat) in enumerate([(-0.4, 0.1, mats["plaster"]), (0.3, 0.0, mats["red_paint"]), (0.45, 0.14, mats["bean_yellow"]), (0.45, -0.14, mats["blue_paint"])]):
        add_box(col, f"Lng_PoolBall{idx}", (lx - 0.1 + bx, ly + 0.1 + by, 1.48), (0.10, 0.10, 0.10), b_mat)
    add_box(col, "Lng_PoolCue", (lx - 0.5, ly - 0.65, 1.48), (1.35, 0.04, 0.04), mats["wood_light"], rot_z=0.12)
    for tag, px, py in (("A", -1.05, -0.52), ("B", 1.05, -0.52), ("C", -1.05, 0.52), ("D", 1.05, 0.52)):
        add_box(col, f"Lng_PoolLeg{tag}", (lx - 0.1 + px, ly + 0.1 + py, 0.92), (0.14, 0.14, 0.62), mats["wood_dark"])
    for idx, (ax, cab_mat) in enumerate([(-2.85, mats["purple_paint"]), (-1.95, mats["blue_paint"]), (-1.05, mats["red_paint"])]):
        add_box(col, f"Lng_Arcade{idx}", (lx + ax, ly + 2.28, 1.56), (0.76, 0.72, 1.85), cab_mat)
        add_box(col, f"Lng_ArcScr{idx}", (lx + ax, ly + 1.91, 1.82), (0.58, 0.05, 0.52), mats["arcade_screen"], fit_unit=True)
    add_box(col, "Lng_Foosball", (lx - 2.35, ly - 1.35, 1.32), (1.32, 0.78, 0.26), mats["green_paint"])
    add_box(col, "Lng_FoosLegs", (lx - 2.35, ly - 1.35, 0.92), (1.15, 0.62, 0.58), mats["wood_dark"])
    add_box(col, "Lng_PingPong", (lx + 0.65, ly - 2.95, 1.34), (2.15, 1.28, 0.08), mats["pingpong_green"])
    add_box(col, "Lng_PPNet", (lx + 0.65, ly - 2.95, 1.48), (0.04, 1.28, 0.18), mats["plaster"])
    add_box(col, "Lng_PPLegs", (lx + 0.65, ly - 2.95, 0.96), (1.55, 0.92, 0.68), mats["iron"])
    add_box(col, "Lng_BarCounter", (lx + 2.55, ly + 0.2, 1.15), (1.85, 0.78, 1.02), mats["wood_mid"])
    add_box(col, "Lng_BarTop", (lx + 2.55, ly + 0.2, 1.68), (1.98, 0.88, 0.08), mats["wood_light"])
    add_box(col, "Lng_Espresso", (lx + 2.95, ly + 0.3, 1.96), (0.52, 0.42, 0.48), mats["metal_silver"])
    add_box(col, "Lng_BarMenu", (lx + 3.62, ly + 1.5, 2.55), (0.08, 1.85, 1.05), mats["cafe_menu"], fit_unit=True)
    for idx, sx in enumerate((1.95, 2.55, 3.15)):
        add_cyl(col, f"Lng_Stool{idx}", (lx + sx, ly - 0.55, 1.02), 0.20, 0.72, mats["wood_dark"], segments=8)
        add_cyl(col, f"Lng_StoolTop{idx}", (lx + sx, ly - 0.55, 1.40), 0.24, 0.08, mats["sofa_terracotta"], segments=8)
    add_box(col, "Lng_Hammock", (lx - 3.35, ly - 0.65, 1.48), (0.75, 1.95, 0.18), mats["sofa_terracotta"], rot_euler=(0.0, 0.18, 0.2))
    for idx, bx in enumerate((-2.2, 0.0, 2.2)):
        add_box(anim_col, f"V_FairyBulb_Lng{idx}", (lx + bx, ly + 0.5, 3.45), (0.20, 0.20, 0.20), mats["bulb_warm"])
    return col


def build_sky_garden_zone(mats, anim_col):
    col = ensure_collection("Zone_SkyGarden")
    gx, gy, gz = 10.4, 9.4, 2.2
    add_box(col, "Sky_CliffWall", (gx, gy, gz * 0.5), (9.8, 7.6, gz), mats["cliff"])
    add_box(col, "Sky_PatioFloor", (gx, gy, gz + 0.06), (9.5, 7.3, 0.12), mats["concrete"])
    add_fence_run(col, "Sky_RailS", (gx - 3.3, gy - 3.6), (gx + 4.7, gy - 3.6), gz + 0.12, mats, height=0.82)
    add_fence_run(col, "Sky_RailW", (gx - 4.7, gy - 1.8), (gx - 4.7, gy + 3.6), gz + 0.12, mats, height=0.82)
    add_fence_run(col, "Sky_RailN", (gx - 4.7, gy + 3.6), (gx + 4.7, gy + 3.6), gz + 0.12, mats, height=0.82)
    add_fence_run(col, "Sky_RailE", (gx + 4.7, gy - 3.6), (gx + 4.7, gy + 3.6), gz + 0.12, mats, height=0.82)
    for step in range(6):
        sz = 0.22 + step * 0.35
        sy = gy - 3.35 - (5 - step) * 0.34
        add_box(col, f"Sky_Stair{step}", (gx - 4.15, sy, sz), (1.35, 0.42, 0.36), mats["stone_trim"])
    px, py = gx - 1.9, gy + 0.9
    for tag, ox, oy in (("FL", -1.9, -1.6), ("FR", 1.9, -1.6), ("BL", -1.9, 1.6), ("BR", 1.9, 1.6)):
        add_box(col, f"Sky_PergPost{tag}", (px + ox, py + oy, gz + 1.48), (0.18, 0.18, 2.75), mats["wood_dark"])
    for idx in range(7):
        add_box(col, f"Sky_PergBeam{idx}", (px - 1.95 + idx * 0.65, py, gz + 2.86), (0.14, 3.6, 0.16), mats["wood_mid"])
    for idx in range(6):
        add_box(anim_col, f"V_FairyBulb_Sky{idx}", (px - 1.7 + idx * 0.68, py - 1.55, gz + 2.66), (0.14, 0.14, 0.14), mats["bulb_warm"])
    add_box(col, "Sky_SofaBack", (px, py + 0.95, gz + 0.56), (2.75, 0.78, 0.72), mats["sofa_cream"])
    add_box(col, "Sky_SofaSide", (px - 1.1, py - 0.1, gz + 0.56), (0.78, 1.65, 0.72), mats["sofa_cream"])
    add_box(col, "Sky_CoffeeTbl", (px + 0.25, py - 0.25, gz + 0.42), (1.15, 0.75, 0.34), mats["wood_mid"])
    add_picnic_table(col, "Sky_Picnic1", (gx - 2.0, gy - 2.1, gz + 0.12), 0.0, mats, with_umbrella=False)
    vx, vy = gx + 2.6, gy - 0.4
    for tag, ox, oy in (("FL", -1.5, -1.7), ("FR", 1.5, -1.7), ("BL", -1.5, 1.7), ("BR", 1.5, 1.7)):
        add_box(col, f"Sky_PavPost{tag}", (vx + ox, vy + oy, gz + 1.42), (0.16, 0.16, 2.65), mats["wood_dark"])
    add_box(col, "Sky_PavRoof", (vx, vy, gz + 2.85), (3.6, 3.9, 0.18), mats["slate"], rot_euler=(0.0, 0.18, 0.0))
    add_box(col, "Sky_PavSolar1", (vx - 0.1, vy - 0.85, gz + 3.04), (2.6, 1.45, 0.09), mats["solar"], rot_euler=(0.0, 0.18, 0.0))
    add_box(col, "Sky_PavSolar2", (vx - 0.1, vy + 0.85, gz + 3.04), (2.6, 1.45, 0.09), mats["solar"], rot_euler=(0.0, 0.18, 0.0))
    add_picnic_table(col, "Sky_Picnic2", (vx, vy - 0.2, gz + 0.12), math.pi * 0.5, mats, with_umbrella=False)
    add_box(col, "BBQ_GrillBody", (13.4, 3.4, 0.88), (1.28, 0.72, 0.46), mats["iron"])
    add_box(col, "BBQ_GrillLegs", (13.4, 3.4, 0.38), (1.12, 0.56, 0.62), mats["iron"])
    add_box(col, "BBQ_Embers", (13.4, 3.4, 1.13), (1.05, 0.52, 0.06), mats["red_paint"])
    add_box(col, "BBQ_PrepTable", (14.6, 2.4, 0.52), (0.88, 1.25, 0.82), mats["wood_mid"])
    add_beanbag(col, "Sky_Bean", (12.8, 1.8, 0.06), mats["bean_blue"])
    return col


def build_human_character(col, member, spawn_pos):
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

    add_box(col, f"{member_id}_Torso", (0.0, 0.0, 0.92), (0.48, 0.28, 0.52), shirt_m, parent=root)
    leg_l = bpy.data.objects.new(f"{member_id}_Leg_L", None)
    leg_l.location = (-0.13, 0.0, 0.66)
    col.objects.link(leg_l)
    leg_l.parent = root
    add_box(col, f"{member_id}_LegLMesh", (0.0, 0.0, -0.24), (0.18, 0.20, 0.46), pants_m, parent=leg_l)
    add_box(col, f"{member_id}_ShoeL", (0.0, -0.04, -0.52), (0.19, 0.26, 0.14), shoes_m, parent=leg_l)

    leg_r = bpy.data.objects.new(f"{member_id}_Leg_R", None)
    leg_r.location = (0.13, 0.0, 0.66)
    col.objects.link(leg_r)
    leg_r.parent = root
    add_box(col, f"{member_id}_LegRMesh", (0.0, 0.0, -0.24), (0.18, 0.20, 0.46), pants_m, parent=leg_r)
    add_box(col, f"{member_id}_ShoeR", (0.0, -0.04, -0.52), (0.19, 0.26, 0.14), shoes_m, parent=leg_r)

    arm_l = bpy.data.objects.new(f"{member_id}_Arm_L", None)
    arm_l.location = (-0.32, 0.0, 1.10)
    col.objects.link(arm_l)
    arm_l.parent = root
    add_box(col, f"{member_id}_ArmLMesh", (0.0, 0.0, -0.20), (0.15, 0.16, 0.44), shirt_m, parent=arm_l)
    add_box(col, f"{member_id}_HandL", (0.0, 0.0, -0.44), (0.13, 0.13, 0.12), skin_m, parent=arm_l)

    arm_r = bpy.data.objects.new(f"{member_id}_Arm_R", None)
    arm_r.location = (0.32, 0.0, 1.10)
    col.objects.link(arm_r)
    arm_r.parent = root
    add_box(col, f"{member_id}_ArmRMesh", (0.0, 0.0, -0.20), (0.15, 0.16, 0.44), shirt_m, parent=arm_r)
    add_box(col, f"{member_id}_HandR", (0.0, 0.0, -0.44), (0.13, 0.13, 0.12), skin_m, parent=arm_r)

    head = bpy.data.objects.new(f"{member_id}_Head", None)
    head.location = (0.0, 0.0, 1.38)
    col.objects.link(head)
    head.parent = root
    add_box(col, f"{member_id}_Skull", (0.0, 0.0, 0.05), (0.42, 0.40, 0.42), skin_m, parent=head)
    add_box(col, f"{member_id}_HairTop", (0.0, 0.03, 0.24), (0.46, 0.45, 0.18), hair_m, parent=head)
    add_box(col, f"{member_id}_HairBack", (0.0, 0.19, 0.02), (0.45, 0.14, 0.44), hair_m, parent=head)
    add_box(col, f"{member_id}_EyeL", (-0.10, -0.21, 0.05), (0.06, 0.03, 0.07), eye_m, parent=head)
    add_box(col, f"{member_id}_EyeR", (0.10, -0.21, 0.05), (0.06, 0.03, 0.07), eye_m, parent=head)
    return root


def build_corgi_mascot(col, spawn_pos):
    orange_m = make_material("Corgi_Orange", color_hex="#E39B4B", roughness=0.8)
    cream_m = make_material("Corgi_Cream", color_hex="#FAF4E8", roughness=0.82)
    nose_m = make_material("Corgi_Nose", color_hex="#1E1B18", roughness=0.45)

    root = bpy.data.objects.new("Char_mascot", None)
    root.location = spawn_pos
    col.objects.link(root)

    add_box(col, "mascot_Body", (0.0, 0.0, 0.28), (0.34, 0.62, 0.28), orange_m, parent=root)
    add_box(col, "mascot_Belly", (0.0, -0.05, 0.20), (0.28, 0.50, 0.14), cream_m, parent=root)
    for tag, lx, ly in (("FL", -0.11, -0.18), ("FR", 0.11, -0.18), ("BL", -0.11, 0.18), ("BR", 0.11, 0.18)):
        add_box(col, f"mascot_Leg{tag}", (lx, ly, 0.10), (0.09, 0.09, 0.18), cream_m, parent=root)

    head = bpy.data.objects.new("mascot_Head", None)
    head.location = (0.0, -0.32, 0.42)
    col.objects.link(head)
    head.parent = root
    add_box(col, "mascot_Skull", (0.0, 0.0, 0.04), (0.32, 0.30, 0.28), orange_m, parent=head)
    add_box(col, "mascot_Snout", (0.0, -0.16, -0.02), (0.18, 0.14, 0.14), cream_m, parent=head)
    add_box(col, "mascot_Nose", (0.0, -0.24, 0.01), (0.07, 0.05, 0.05), nose_m, parent=head)
    add_box(col, "mascot_EarL", (-0.11, 0.02, 0.22), (0.08, 0.06, 0.16), orange_m, parent=head)
    add_box(col, "mascot_EarR", (0.11, 0.02, 0.22), (0.08, 0.06, 0.16), orange_m, parent=head)

    tail = bpy.data.objects.new("mascot_Tail", None)
    tail.location = (0.0, 0.32, 0.34)
    col.objects.link(tail)
    tail.parent = root
    add_box(col, "mascot_TailMesh", (0.0, 0.08, 0.04), (0.12, 0.18, 0.12), cream_m, parent=tail)
    return root


def build_all_characters(roster):
    col = ensure_collection("Village_Characters")
    for idx, member in enumerate(roster["members"]):
        build_human_character(col, member, (-2.0 + idx * 0.8, -5.0, 0.10))
    build_corgi_mascot(col, (-3.8, -12.55, 0.10))
    return col
