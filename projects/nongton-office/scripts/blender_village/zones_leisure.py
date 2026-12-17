import math
import bpy
from .primitives import (
    ensure_collection,
    make_material,
    add_box,
    add_cyl,
    add_fence_run,
    add_picnic_table,
    add_beanbag
)


def build_recreation_cottage(mats, anim_col):
    col = ensure_collection("Zone_Lounge")
    lx, ly = 12.6, -1.6
    add_box(col, "Lng_DeckBase", (lx, ly - 0.5, 0.34), (10.6, 9.2, 0.56), mats["wood_deck"])
    add_box(col, "Lng_Steps", (lx - 2.0, ly - 5.45, 0.18), (2.8, 0.92, 0.34), mats["wood_mid"])
    add_fence_run(col, "Lng_DeckRailL", (lx - 5.15, ly - 4.95), (lx - 5.15, ly + 3.95), 0.62, mats, height=0.78)
    add_fence_run(col, "Lng_DeckRailF1", (lx - 5.15, ly - 4.95), (lx - 3.45, ly - 4.95), 0.62, mats, height=0.78)
    add_fence_run(col, "Lng_DeckRailF2", (lx - 0.55, ly - 4.95), (lx + 5.15, ly - 4.95), 0.62, mats, height=0.78)
    add_fence_run(col, "Lng_DeckRailR", (lx + 5.15, ly - 4.95), (lx + 5.15, ly + 3.95), 0.62, mats, height=0.78)
    add_box(col, "Lng_WallBack", (lx, ly + 3.88, 2.42), (10.2, 0.32, 3.6), mats["wood_dark"])
    add_box(col, "Lng_WallRightBack", (lx + 5.02, ly + 2.25, 2.42), (0.32, 3.3, 3.6), mats["wood_dark"])
    add_box(col, "Lng_PostFL", (lx - 4.98, ly - 2.6, 2.42), (0.28, 0.28, 3.6), mats["wood_dark"])
    add_box(col, "Lng_PostFR", (lx + 4.98, ly - 2.6, 2.42), (0.28, 0.28, 3.6), mats["wood_dark"])
    add_box(col, "Lng_RoofBack", (lx, ly + 2.2, 4.9), (11.0, 4.2, 0.24), mats["slate"], rot_euler=(0.40, 0.0, 0.0))
    add_box(col, "Lng_RoofBeamF", (lx, ly - 2.55, 4.18), (10.4, 0.22, 0.24), mats["wood_dark"])
    for idx in range(6):
        add_box(col, f"Lng_Rafter{idx}", (lx - 4.2 + idx * 1.68, ly - 0.1, 4.45), (0.16, 5.2, 0.16), mats["wood_mid"], rot_euler=(-0.12, 0.0, 0.0))
    add_box(col, "Lng_PoolBase", (lx - 0.4, ly + 1.4, 1.30), (2.75, 1.52, 0.24), mats["wood_mid"])
    add_box(col, "Lng_PoolFelt", (lx - 0.4, ly + 1.4, 1.44), (2.45, 1.24, 0.05), mats["pool_felt"], fit_unit=True)
    for idx, (bx, by, b_mat) in enumerate([(-0.5, 0.1, mats["plaster"]), (0.35, 0.0, mats["red_paint"]), (0.52, 0.16, mats["bean_yellow"]), (0.52, -0.16, mats["blue_paint"])]):
        add_box(col, f"Lng_PoolBall{idx}", (lx - 0.4 + bx, ly + 1.4 + by, 1.52), (0.11, 0.11, 0.11), b_mat)
    for tag, px, py in (("A", -1.18, -0.58), ("B", 1.18, -0.58), ("C", -1.18, 0.58), ("D", 1.18, 0.58)):
        add_box(col, f"Lng_PoolLeg{tag}", (lx - 0.4 + px, ly + 1.4 + py, 0.94), (0.16, 0.16, 0.64), mats["wood_dark"])
    for idx, (ax, cab_mat) in enumerate([(-3.4, mats["purple_paint"]), (-2.3, mats["blue_paint"]), (-1.2, mats["red_paint"])]):
        add_box(col, f"Lng_Arcade{idx}", (lx + ax, ly + 3.1, 1.62), (0.86, 0.78, 2.02), cab_mat)
        add_box(col, f"Lng_ArcScr{idx}", (lx + ax, ly + 2.70, 1.92), (0.64, 0.05, 0.58), mats["arcade_screen"], fit_unit=True)
    add_box(col, "Lng_Foosball", (lx - 3.1, ly - 0.6, 1.34), (1.48, 0.86, 0.28), mats["green_paint"])
    add_box(col, "Lng_FoosLegs", (lx - 3.1, ly - 0.6, 0.94), (1.28, 0.68, 0.60), mats["wood_dark"])
    add_box(col, "Lng_PingPong", (lx + 0.6, ly - 2.8, 1.36), (2.45, 1.42, 0.09), mats["pingpong_green"])
    add_box(col, "Lng_PPNet", (lx + 0.6, ly - 2.8, 1.52), (0.05, 1.42, 0.20), mats["plaster"])
    add_box(col, "Lng_PPLegs", (lx + 0.6, ly - 2.8, 0.96), (1.78, 1.04, 0.70), mats["iron"])
    add_box(col, "Lng_BarCounter", (lx + 3.2, ly + 1.3, 1.18), (2.45, 0.88, 1.08), mats["wood_mid"])
    add_box(col, "Lng_BarTop", (lx + 3.2, ly + 1.3, 1.74), (2.60, 0.98, 0.09), mats["wood_light"])
    add_box(col, "Lng_Espresso", (lx + 3.7, ly + 1.4, 2.04), (0.58, 0.46, 0.54), mats["metal_silver"])
    add_box(col, "Lng_BarMenu", (lx + 4.78, ly + 2.2, 2.82), (0.09, 2.15, 1.18), mats["cafe_menu"], fit_unit=True)
    for idx, sx in enumerate((2.4, 3.2, 4.0)):
        add_cyl(col, f"Lng_Stool{idx}", (lx + sx, ly + 0.35, 1.04), 0.22, 0.76, mats["wood_dark"], segments=8)
        add_cyl(col, f"Lng_StoolTop{idx}", (lx + sx, ly + 0.35, 1.44), 0.26, 0.09, mats["sofa_terracotta"], segments=8)
    add_box(col, "Lng_Hammock", (lx - 4.3, ly + 0.8, 1.56), (0.85, 2.25, 0.20), mats["sofa_terracotta"], rot_euler=(0.0, 0.18, 0.2))
    for idx, bx in enumerate((-3.0, 0.0, 3.0)):
        add_box(anim_col, f"V_FairyBulb_Lng{idx}", (lx + bx, ly + 0.8, 3.85), (0.22, 0.22, 0.22), mats["bulb_warm"])
    return col


def build_sky_garden_zone(mats, anim_col):
    col = ensure_collection("Zone_SkyGarden")
    gx, gy, gz = 15.6, 14.2, 2.4
    add_box(col, "Sky_CliffWall", (gx, gy, gz * 0.5), (12.8, 9.8, gz), mats["cliff"])
    add_box(col, "Sky_PatioFloor", (gx, gy, gz + 0.06), (12.4, 9.4, 0.12), mats["concrete"])
    add_fence_run(col, "Sky_RailS", (gx - 4.2, gy - 4.65), (gx + 6.1, gy - 4.65), gz + 0.12, mats, height=0.86)
    add_fence_run(col, "Sky_RailW", (gx - 6.1, gy - 2.6), (gx - 6.1, gy + 4.65), gz + 0.12, mats, height=0.86)
    add_fence_run(col, "Sky_RailN", (gx - 6.1, gy + 4.65), (gx + 6.1, gy + 4.65), gz + 0.12, mats, height=0.86)
    add_fence_run(col, "Sky_RailE", (gx + 6.1, gy - 4.65), (gx + 6.1, gy + 4.65), gz + 0.12, mats, height=0.86)
    for step in range(7):
        sz = 0.22 + step * 0.34
        sy = gy - 4.4 - (6 - step) * 0.44
        add_box(col, f"Sky_Stair{step}", (gx - 5.4, sy, sz), (1.75, 0.48, 0.36), mats["stone_trim"])
    px, py = gx - 2.6, gy + 1.4
    for tag, ox, oy in (("FL", -2.3, -1.9), ("FR", 2.3, -1.9), ("BL", -2.3, 1.9), ("BR", 2.3, 1.9)):
        add_box(col, f"Sky_PergPost{tag}", (px + ox, py + oy, gz + 1.62), (0.20, 0.20, 3.05), mats["wood_dark"])
    for idx in range(8):
        add_box(col, f"Sky_PergBeam{idx}", (px - 2.45 + idx * 0.70, py, gz + 3.16), (0.15, 4.3, 0.18), mats["wood_mid"])
    for idx in range(7):
        add_box(anim_col, f"V_FairyBulb_Sky{idx}", (px - 2.1 + idx * 0.70, py - 1.85, gz + 2.94), (0.16, 0.16, 0.16), mats["bulb_warm"])
    add_box(col, "Sky_SofaBack", (px, py + 1.15, gz + 0.58), (3.25, 0.88, 0.78), mats["sofa_cream"])
    add_box(col, "Sky_SofaSide", (px - 1.35, py - 0.1, gz + 0.58), (0.88, 1.95, 0.78), mats["sofa_cream"])
    add_box(col, "Sky_CoffeeTbl", (px + 0.3, py - 0.3, gz + 0.44), (1.35, 0.85, 0.38), mats["wood_mid"])
    add_picnic_table(col, "Sky_Picnic1", (gx - 2.6, gy - 2.6, gz + 0.12), 0.0, mats, with_umbrella=False)
    vx, vy = gx + 3.2, gy - 0.4
    for tag, ox, oy in (("FL", -1.8, -2.1), ("FR", 1.8, -2.1), ("BL", -1.8, 2.1), ("BR", 1.8, 2.1)):
        add_box(col, f"Sky_PavPost{tag}", (vx + ox, vy + oy, gz + 1.56), (0.18, 0.18, 2.95), mats["wood_dark"])
    add_box(col, "Sky_PavRoof", (vx, vy, gz + 3.12), (4.4, 4.7, 0.20), mats["slate"], rot_euler=(0.0, 0.18, 0.0))
    add_box(col, "Sky_PavSolar1", (vx - 0.1, vy - 1.05, gz + 3.34), (3.2, 1.75, 0.10), mats["solar"], rot_euler=(0.0, 0.18, 0.0))
    add_box(col, "Sky_PavSolar2", (vx - 0.1, vy + 1.05, gz + 3.34), (3.2, 1.75, 0.10), mats["solar"], rot_euler=(0.0, 0.18, 0.0))
    add_picnic_table(col, "Sky_Picnic2", (vx, vy - 0.3, gz + 0.12), 0.0, mats, with_umbrella=False)
    add_box(col, "BBQ_GrillBody", (19.6, 5.2, 0.92), (1.42, 0.82, 0.50), mats["iron"])
    add_box(col, "BBQ_GrillLegs", (19.6, 5.2, 0.40), (1.24, 0.64, 0.66), mats["iron"])
    add_box(col, "BBQ_Embers", (19.6, 5.2, 1.19), (1.16, 0.58, 0.06), mats["red_paint"])
    add_box(col, "BBQ_PrepTable", (21.2, 4.0, 0.54), (1.0, 1.45, 0.86), mats["wood_mid"])
    add_beanbag(col, "Sky_Bean", (18.8, 2.8, 0.06), mats["bean_blue"])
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


def build_all_characters(roster, layout):
    col = ensure_collection("Village_Characters")
    assign_map = layout["initialRelaxAssignment"]
    relax_list = layout["relaxSpots"]
    for member in roster["members"]:
        spot = relax_list[assign_map.get(member["id"], 0)]
        build_human_character(col, member, (spot["bx"], spot["by"], spot["bz"]))
    corgi_home = layout["corgiSpots"][0]
    build_corgi_mascot(col, (corgi_home["bx"], corgi_home["by"], corgi_home["bz"]))
    return col
