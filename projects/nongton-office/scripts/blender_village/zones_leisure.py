from .primitives import (
    ensure_collection,
    add_box,
    add_cyl,
    add_fence_run,
    add_picnic_table,
    add_beanbag,
    add_hinged_door,
    add_rooftop_sign
)


def build_recreation_cottage(mats, anim_col):
    col = ensure_collection("Zone_Lounge")
    lx, ly = 12.6, -12.6
    add_box(col, "Lng_DeckBase", (lx, ly - 0.5, 0.34), (10.6, 9.2, 0.56), mats["wood_deck"])
    add_box(col, "Lng_Steps", (lx - 2.0, ly - 5.45, 0.18), (2.8, 0.92, 0.34), mats["wood_mid"])
    add_fence_run(col, "Lng_DeckRailL", (lx - 5.15, ly - 4.95), (lx - 5.15, ly + 3.95), 0.62, mats, height=0.78)
    add_fence_run(col, "Lng_DeckRailF1", (lx - 5.15, ly - 4.95), (lx - 2.75, ly - 4.95), 0.62, mats, height=0.78)
    add_fence_run(col, "Lng_DeckRailF2", (lx - 1.25, ly - 4.95), (lx + 5.15, ly - 4.95), 0.62, mats, height=0.78)
    add_hinged_door(col, "Door_lounge_Pivot", (10.6, -17.55, 0.62), 1.35, 1.05, mats, is_glass=False)
    add_fence_run(col, "Lng_DeckRailR", (lx + 5.15, ly - 4.95), (lx + 5.15, ly + 3.95), 0.62, mats, height=0.78)
    add_box(col, "Lng_WallBack", (lx, ly + 3.88, 2.42), (10.2, 0.32, 3.6), mats["wood_dark"])
    add_box(col, "Lng_WallRightBack", (lx + 5.02, ly + 2.25, 2.42), (0.32, 3.3, 3.6), mats["wood_dark"])
    add_box(col, "Lng_PostFL", (lx - 4.98, ly - 2.6, 2.42), (0.28, 0.28, 3.6), mats["wood_dark"])
    add_box(col, "Lng_PostFR", (lx + 4.98, ly - 2.6, 2.42), (0.28, 0.28, 3.6), mats["wood_dark"])
    add_box(col, "Lng_RoofBack", (lx, ly + 2.2, 4.9), (11.0, 4.2, 0.24), mats["slate"], rot_euler=(0.40, 0.0, 0.0))
    add_box(col, "Lng_RoofBeamF", (lx, ly - 2.55, 4.18), (10.4, 0.22, 0.24), mats["wood_dark"])
    add_rooftop_sign(col, "Sign_Lounge", (lx, ly - 2.55, 4.30), 2.4, mats["sign_lounge"], mats)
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
    add_box(col, "Lng_BarCounter", (lx + 3.2, ly + 1.3, 1.02), (2.45, 0.84, 0.78), mats["wood_mid"])
    add_box(col, "Lng_BarTop", (lx + 3.2, ly + 1.3, 1.44), (2.60, 0.96, 0.08), mats["wood_light"])
    add_box(col, "Lng_Espresso", (lx + 3.7, ly + 1.4, 1.72), (0.58, 0.46, 0.52), mats["metal_silver"])
    add_box(col, "Lng_BarMenu", (lx + 4.78, ly + 2.2, 2.75), (0.09, 2.15, 1.18), mats["cafe_menu"], fit_unit=True)
    for idx, sx in enumerate((2.4, 3.2, 4.0)):
        add_cyl(col, f"Lng_Stool{idx}", (lx + sx, ly + 0.35, 0.84), 0.12, 0.42, mats["wood_dark"], segments=8)
        add_cyl(col, f"Lng_StoolTop{idx}", (lx + sx, ly + 0.35, 1.07), 0.26, 0.08, mats["sofa_terracotta"], segments=8)
    add_box(col, "Lng_Hammock", (lx - 4.3, ly + 0.8, 1.56), (0.85, 2.25, 0.20), mats["sofa_terracotta"], rot_euler=(0.0, 0.18, 0.2))
    for idx, bx in enumerate((-3.0, 0.0, 3.0)):
        add_box(anim_col, f"V_FairyBulb_Lng{idx}", (lx + bx, ly + 0.8, 3.85), (0.22, 0.22, 0.22), mats["bulb_warm"])
    return col


def build_sky_garden_zone(mats, anim_col):
    col = ensure_collection("Zone_SkyGarden")
    gx, gy, gz = 21.4, 4.2, 2.4
    add_box(col, "Sky_CliffWall", (gx, gy, gz * 0.5), (12.8, 9.8, gz), mats["cliff"])
    add_box(col, "Sky_PatioFloor", (gx, gy, gz + 0.06), (12.4, 9.4, 0.12), mats["concrete"])
    add_fence_run(col, "Sky_RailS", (gx - 4.2, gy - 4.65), (gx + 6.1, gy - 4.65), gz + 0.12, mats, height=0.86)
    add_rooftop_sign(col, "Sign_Garden", (gx + 1.0, gy - 4.65, gz + 0.98), 2.4, mats["sign_garden"], mats)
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
    add_bbq_station(col, mats)
    add_beanbag(col, "Sky_Bean", (19.4, -6.2, 0.06), mats["bean_blue"])
    return col


def add_bbq_station(col, mats):
    bx, by = 22.4, -4.2
    for tag, lx, ly in (("FL", -0.58, -0.32), ("FR", 0.58, -0.32), ("BL", -0.58, 0.32), ("BR", 0.58, 0.32)):
        add_box(col, f"BBQ_Leg{tag}", (bx + lx, by + ly, 0.42), (0.09, 0.09, 0.76), mats["iron"])
    add_box(col, "BBQ_Shelf", (bx, by, 0.32), (1.18, 0.64, 0.06), mats["wood_mid"])
    add_box(col, "BBQ_Firebox", (bx, by, 0.90), (1.36, 0.78, 0.34), mats["iron"])
    add_box(col, "BBQ_Embers", (bx, by, 1.06), (1.16, 0.58, 0.06), mats["red_paint"])
    for idx in range(6):
        add_box(col, f"BBQ_Grate{idx}", (bx - 0.50 + idx * 0.20, by, 1.11), (0.04, 0.60, 0.03), mats["metal_silver"])
    add_box(col, "BBQ_Steak1", (bx - 0.22, by - 0.08, 1.15), (0.24, 0.16, 0.06), mats["wood_dark"])
    add_box(col, "BBQ_Steak2", (bx + 0.22, by + 0.08, 1.15), (0.22, 0.15, 0.06), mats["sofa_terracotta"])
    add_box(col, "BBQ_Hood", (bx + 0.44, by, 1.38), (0.16, 0.78, 0.62), mats["iron"], rot_euler=(0.0, 0.42, 0.0))
    add_box(col, "BBQ_HoodHandle", (bx + 0.26, by, 1.66), (0.08, 0.38, 0.06), mats["metal_silver"])
    px, py = 24.0, -5.4
    add_box(col, "BBQ_PrepTop", (px, py, 0.82), (1.02, 1.48, 0.08), mats["wood_light"])
    for tag, lx, ly in (("FL", -0.42, -0.62), ("FR", 0.42, -0.62), ("BL", -0.42, 0.62), ("BR", 0.42, 0.62)):
        add_box(col, f"BBQ_PrepLeg{tag}", (px + lx, py + ly, 0.42), (0.09, 0.09, 0.76), mats["wood_dark"])
    add_cyl(col, "BBQ_Plate1", (px - 0.12, py - 0.25, 0.88), 0.18, 0.04, mats["plaster"], segments=10)
    add_cyl(col, "BBQ_Plate2", (px - 0.10, py + 0.28, 0.88), 0.18, 0.04, mats["plaster"], segments=10)
    add_cyl(col, "BBQ_SauceRed", (px + 0.24, py - 0.15, 0.96), 0.05, 0.20, mats["red_paint"], segments=8)
    add_cyl(col, "BBQ_SauceYel", (px + 0.24, py + 0.06, 0.96), 0.05, 0.20, mats["bean_yellow"], segments=8)
