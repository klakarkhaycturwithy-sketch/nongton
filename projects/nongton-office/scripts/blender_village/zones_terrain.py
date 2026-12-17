import math
from .primitives import (
    ensure_collection,
    add_box,
    add_cyl,
    add_tree,
    add_bush,
    add_lamppost,
    add_fence_run,
    add_picnic_table,
    add_beanbag,
    add_arch_bridge,
    add_creek_rowboat,
    add_flower_planter,
    make_material
)


def add_cobble_road(col, road_name, points, width, mats):
    for idx, (px, py) in enumerate(points):
        add_cyl(col, f"{road_name}_Cap{idx}", (px, py, 0.062), width * 0.52, 0.075, mats["cobble"], segments=14)
    for idx in range(len(points) - 1):
        x1, y1 = points[idx]
        x2, y2 = points[idx + 1]
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        seg_len = math.hypot(x2 - x1, y2 - y1)
        if seg_len < 0.15:
            continue
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"{road_name}_Seg{idx}", (mx, my, 0.062), (seg_len, width, 0.075), mats["cobble"], rot_z=angle)
        for side, off_y in (("L", -width * 0.54), ("R", width * 0.54)):
            cx = mx - off_y * math.sin(angle)
            cy = my + off_y * math.cos(angle)
            add_box(col, f"{road_name}_Curb{idx}{side}", (cx, cy, 0.075), (seg_len, 0.16, 0.09), mats["stone_trim"], rot_z=angle)


def build_island_base(col, mats):
    add_box(col, "Island_CliffCore", (0.0, 0.0, -1.35), (58.4, 52.4, 2.25), mats["cliff"], uv_scale=0.22)
    add_box(col, "Island_SoilRim", (0.0, 0.0, -0.24), (58.8, 52.8, 0.48), mats["soil"], uv_scale=0.25)
    add_box(col, "Island_GrassLawn", (0.0, 0.0, 0.02), (58.0, 52.0, 0.08), mats["grass"], uv_scale=0.20)
    boulders = [
        (-28.4, -25.0, -0.8, 1.9), (-22.0, -25.8, -0.9, 1.6), (-11.0, -26.0, -1.0, 1.7),
        (28.4, -24.8, -0.9, 2.0), (28.5, 25.2, -0.8, 1.8), (-28.4, 24.8, -0.9, 1.9),
        (2.0, -26.0, -1.0, 1.6), (19.0, -25.9, -0.9, 1.7), (-28.8, -3.5, -0.9, 1.8)
    ]
    for idx, (bx, by, bz, bs) in enumerate(boulders):
        add_box(col, f"Cliff_Rock{idx}", (bx, by, bz), (bs, bs * 0.85, bs * 0.72), mats["cliff"], rot_z=idx * 0.45)


def build_winding_creek(col, anim_col, mats):
    creek_pts = [
        (-20.5, 25.6), (-18.0, 20.4), (-15.5, 15.2), (-13.6, 10.2),
        (-12.6, 5.2), (-12.4, 0.0), (-12.6, -5.2), (-13.2, -10.4),
        (-14.2, -15.6), (-15.6, -20.8), (-17.2, -25.6)
    ]
    for idx in range(len(creek_pts) - 1):
        x1, y1 = creek_pts[idx]
        x2, y2 = creek_pts[idx + 1]
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        seg_len = math.hypot(x2 - x1, y2 - y1) + 0.85
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"Creek_Bed{idx}", (mx, my, 0.05), (seg_len, 3.4, 0.08), mats["stone_trim"], rot_z=angle)
        add_box(col, f"Creek_Water{idx}", (mx, my, 0.11), (seg_len, 2.9, 0.07), mats["water"], rot_z=angle)
        for side, off_y in (("L", -1.65), ("R", 1.65)):
            rx = mx - off_y * math.sin(angle)
            ry = my + off_y * math.cos(angle)
            add_box(col, f"Creek_Bank{idx}{side}", (rx, ry, 0.18), (0.85, 0.52, 0.26), mats["cliff"], rot_z=angle + 0.2)
    add_box(col, "Waterfall_Lip", (-17.2, -26.2, -0.02), (3.0, 0.62, 0.16), mats["water"], rot_z=0.1)
    add_box(anim_col, "V_WaterfallSheet", (-17.2, -26.42, -1.25), (2.7, 0.24, 2.5), mats["water"])
    for idx, fx in enumerate((-18.1, -17.2, -16.3)):
        add_box(anim_col, f"V_WaterfallFoam_{idx}", (fx, -26.62, -2.30), (0.72, 0.56, 0.42), mats["foam"])


def build_bridges_and_paths(col, mats):
    add_arch_bridge(col, "Bridge_Dev", (-12.6, -5.8, 0.18), 4.6, 2.35, 0.0, mats)
    add_arch_bridge(col, "Bridge_Creative", (-12.7, 4.8, 0.20), 4.6, 2.25, 0.14, mats)
    add_arch_bridge(col, "Bridge_South", (-14.2, -15.6, 0.18), 4.6, 2.20, -0.22, mats)
    abuts = (
        ("D1", -10.3, -5.8), ("D2", -14.9, -5.8),
        ("C1", -10.4, 5.1), ("C2", -15.0, 4.5),
        ("S1", -12.0, -16.1), ("S2", -16.4, -15.1)
    )
    for tag, bx, by in abuts:
        add_box(col, f"Bridge_Abut{tag}", (bx, by, 0.12), (0.75, 2.55, 0.22), mats["stone_trim"])

    add_cyl(col, "Plaza_Disc", (0.0, -5.0, 0.072), 5.65, 0.085, mats["cobble"], segments=32)
    add_cyl(col, "Plaza_RingOuter", (0.0, -5.0, 0.055), 5.95, 0.07, mats["stone_trim"], segments=32)

    add_cobble_road(col, "Road_Entrance", [(-6.6, -22.5), (-6.6, -18.5), (-3.2, -12.0), (0.0, -5.0)], 2.35, mats)
    add_cobble_road(col, "Road_Creative", [(0.0, -5.0), (-2.0, 1.5), (-3.4, 6.2), (-3.4, 7.6)], 2.25, mats)
    add_cobble_road(col, "Road_TownHall", [(0.0, -5.0), (3.4, 1.8), (6.6, 8.6), (6.6, 12.2)], 2.35, mats)
    add_cobble_road(col, "Road_SkyGarden", [(3.4, 1.8), (10.5, 0.2), (16.0, -4.6)], 2.15, mats)
    add_cobble_road(col, "Road_BBQ", [(16.0, -4.6), (21.2, -4.2)], 1.85, mats)
    add_cobble_road(col, "Road_Lounge", [(0.0, -5.0), (6.5, -12.0), (10.6, -18.2)], 2.25, mats)
    add_cobble_road(col, "Road_WestMain", [(0.0, -5.0), (-6.0, -5.8), (-10.3, -5.8)], 2.25, mats)
    add_cobble_road(col, "Road_WestDev", [(-14.9, -5.8), (-16.6, -7.2)], 2.15, mats)
    add_cobble_road(col, "Road_WestLoop", [(-16.6, -7.2), (-16.6, -14.8)], 2.05, mats)
    add_cobble_road(col, "Road_WestNorth", [(-15.0, 4.5), (-10.4, 5.1)], 1.95, mats)
    add_cobble_road(col, "Road_CreBridge", [(-10.4, 5.1), (-3.4, 6.2)], 2.05, mats)
    add_cobble_road(col, "Road_SouthBridge", [(-6.6, -18.5), (-12.0, -16.1)], 2.05, mats)
    add_cobble_road(col, "Road_Picnic", [(10.6, -18.2), (16.5, -19.5), (21.5, -17.5)], 1.95, mats)

    aprons = [
        ("Apron_Dev", -16.6, -7.2, 3.6, 2.4),
        ("Apron_Creative", -3.4, 6.4, 3.6, 2.2),
        ("Apron_TownHall", 6.6, 11.4, 4.2, 2.8),
        ("Apron_Lounge", 10.6, -18.4, 3.4, 2.2),
        ("Apron_BBQ", 22.4, -4.6, 4.8, 3.6)
    ]
    for name, ax, ay, aw, ad in aprons:
        add_box(col, name, (ax, ay, 0.068), (aw, ad, 0.08), mats["cobble"])


def build_fountain_and_plaza(col, anim_col, mats):
    fx, fy = 0.0, -5.0
    add_cyl(col, "Fountain_Rim", (fx, fy, 0.36), 1.62, 0.56, mats["stone_trim"], segments=18)
    add_cyl(col, "Fountain_Water", (fx, fy, 0.48), 1.38, 0.36, mats["water"], segments=18)
    add_cyl(col, "Fountain_Stem", (fx, fy, 0.96), 0.30, 1.08, mats["stone_trim"], segments=10)
    add_cyl(col, "Fountain_Bowl", (fx, fy, 1.46), 0.74, 0.24, mats["stone_trim"], segments=12)
    add_cyl(col, "Fountain_Finial", (fx, fy, 1.80), 0.16, 0.48, mats["stone_trim"], segments=8)
    for idx in range(4):
        ang = idx * math.pi * 0.5 + math.pi * 0.25
        add_box(anim_col, f"V_FountainJet_{idx}", (fx + math.cos(ang) * 0.52, fy + math.sin(ang) * 0.52, 1.72), (0.14, 0.14, 0.54), mats["foam"], rot_z=ang)
        bx = fx + math.cos(ang) * 3.25
        by = fy + math.sin(ang) * 3.25
        add_box(col, f"Plaza_Bench{idx}", (bx, by, 0.38), (1.65, 0.52, 0.16), mats["stone_trim"], rot_z=ang + math.pi * 0.5)
        add_box(col, f"Plaza_BenchLeg{idx}", (bx, by, 0.19), (1.28, 0.34, 0.30), mats["cliff"], rot_z=ang + math.pi * 0.5)


def build_market_carts(col, mats):
    cx, cy = -5.2, -9.2
    add_box(col, "CartRed_Body", (cx, cy, 0.62), (1.58, 0.88, 0.74), mats["wood_mid"], rot_z=0.32)
    add_box(col, "CartRed_Counter", (cx, cy, 1.04), (1.68, 0.96, 0.08), mats["wood_light"], rot_z=0.32)
    add_box(col, "CartRed_Awning", (cx, cy, 1.98), (1.82, 1.12, 0.18), mats["red_awning"], rot_euler=(0.12, 0.0, 0.32))
    for tag, px, py in (("A", -0.68, -0.36), ("B", 0.68, -0.36), ("C", -0.68, 0.36), ("D", 0.68, 0.36)):
        add_cyl(col, f"CartRed_Pole{tag}", (cx + px, cy + py, 1.50), 0.04, 0.92, mats["wood_dark"], segments=6)
    for tag, wx in (("L", -0.48), ("R", 0.48)):
        add_cyl(col, f"CartRed_W{tag}", (cx + wx, cy - 0.48, 0.26), 0.26, 0.09, mats["wood_dark"], segments=10, rot_euler=(math.pi * 0.5, 0.0, 0.32))
    sx, sy = 4.2, -1.8
    add_box(col, "CartCream_Body", (sx, sy, 0.60), (1.68, 0.90, 0.80), mats["wood_light"], rot_z=-0.22)
    add_box(col, "CartCream_Awning", (sx, sy, 1.96), (1.85, 1.16, 0.16), mats["cream_awning"], rot_euler=(0.1, 0.0, -0.22))
    for tag, px, py in (("A", -0.72, -0.38), ("B", 0.72, -0.38), ("C", -0.72, 0.38), ("D", 0.72, 0.38)):
        add_cyl(col, f"CartCream_Pole{tag}", (sx + px, sy + py, 1.48), 0.04, 0.92, mats["wood_dark"], segments=6)


def build_vegetable_gardens_and_commons(col, anim_col, mats):
    beds = [
        (0.2, -16.8, 2.7, 1.65, "#D64937"),
        (3.6, -16.4, 2.7, 1.65, "#E39B4B"),
        (0.6, -19.6, 2.7, 1.65, "#74B84A"),
        (4.0, -19.2, 2.7, 1.65, "#E8C547")
    ]
    for idx, (gx, gy, gw, gd, crop_hex) in enumerate(beds):
        add_box(col, f"Garden_Box{idx}", (gx, gy, 0.24), (gw, gd, 0.40), mats["wood_mid"])
        add_box(col, f"Garden_Soil{idx}", (gx, gy, 0.40), (gw - 0.20, gd - 0.20, 0.14), mats["garden_soil"])
        crop_mat = make_material(f"Crop_{idx}", color_hex=crop_hex, roughness=0.82)
        for row in range(2):
            for col_i in range(4):
                px = gx - gw * 0.32 + col_i * (gw * 0.21)
                py = gy - gd * 0.22 + row * (gd * 0.44)
                add_box(col, f"Garden_Leaf{idx}_{row}_{col_i}", (px, py, 0.58), (0.32, 0.32, 0.28), mats["leaf_mid"])
                add_box(col, f"Garden_Crop{idx}_{row}_{col_i}", (px + 0.04, py, 0.72), (0.15, 0.15, 0.15), crop_mat)
    add_fence_run(col, "Garden_FenceS", (-1.8, -21.2), (6.0, -21.2), 0.05, mats)
    add_fence_run(col, "Garden_FenceW", (-1.8, -21.2), (-1.8, -15.2), 0.05, mats)
    add_picnic_table(col, "Commons_Picnic1", (21.4, -17.4, 0.06), 0.20, mats, with_umbrella=True)
    add_picnic_table(col, "Commons_Picnic2", (23.2, -13.2, 0.06), -0.18, mats, with_umbrella=True)
    add_beanbag(col, "Plaza_Bean1", (6.2, -7.8, 0.06), mats["bean_orange"])
    add_beanbag(col, "Plaza_Bean2", (7.8, -6.2, 0.06), mats["bean_blue"])
    add_beanbag(col, "LoungeYard_Bean1", (20.2, -10.8, 0.06), mats["bean_yellow"])
    add_beanbag(col, "LoungeYard_Bean2", (22.0, -9.4, 0.06), mats["bean_orange"])
    lamps = [
        (4.6, -1.2), (-3.6, -13.8), (8.2, -18.8), (-18.4, -8.8),
        (-0.8, 5.8), (9.6, 10.6), (13.4, -3.2), (-4.4, -19.8)
    ]
    for idx, (lx, ly) in enumerate(lamps):
        add_lamppost(col, f"VLamp_{idx}", (lx, ly, 0.06), mats, anim_col)


def build_village_foliage(col, anim_col, mats):
    trees = [
        (-26.8, -12.5, 0.06, 1.25), (-26.8, 6.5, 0.06, 1.32), (-26.2, 16.5, 0.06, 1.28),
        (-11.2, 22.8, 0.06, 1.22), (2.4, 22.8, 0.06, 1.26), (18.8, 22.2, 0.06, 1.28),
        (26.6, 14.5, 0.06, 1.30), (26.6, -8.8, 0.06, 1.22), (26.2, -21.5, 0.06, 1.18),
        (10.2, -23.4, 0.06, 1.10), (-1.2, -23.4, 0.06, 1.08), (-25.8, -21.2, 0.06, 1.18)
    ]
    for idx, (tx, ty, tz, sc) in enumerate(trees):
        add_tree(col, f"VTree{idx}", (tx, ty, tz), sc, mats, anim_col)
    bushes = [
        (-13.8, -23.2, 0.06, 1.05, "#F59E0B"), (-3.0, -23.2, 0.06, 1.10, "#F472B6"),
        (6.4, -22.8, 0.06, 1.02, "#38BDF8"), (19.5, -22.0, 0.06, 1.08, "#F59E0B"),
        (26.4, -2.5, 0.06, 1.12, "#F472B6"), (-26.6, -7.8, 0.06, 1.06, "#F59E0B"),
        (-11.4, -1.6, 0.06, 0.96, "#38BDF8"), (2.6, 14.8, 0.06, 0.98, "#F472B6"),
        (17.5, 13.8, 0.06, 1.05, "#F59E0B"), (-22.6, 4.6, 0.06, 1.02, "#38BDF8")
    ]
    for idx, (bx, by, bz, sc, fl) in enumerate(bushes):
        add_bush(col, f"VBush{idx}", (bx, by, bz), sc, mats, flower_hex=fl)
    add_creek_rowboat(col, (-13.1, 8.2, 0.16), 0.28, mats)
    planters = [
        ("PlazaFl_NW", (-4.8, -1.2, 0.06), "#F472B6"),
        ("PlazaFl_NE", (4.8, -8.8, 0.06), "#F59E0B"),
        ("PlazaFl_SW", (-4.8, -11.4, 0.06), "#38BDF8"),
        ("PlazaFl_SE", (5.2, -0.4, 0.06), "#FB7185")
    ]
    for p_name, p_pos, p_hex in planters:
        add_flower_planter(col, p_name, p_pos, p_hex, mats)


def build_terrain_and_commons(mats):
    col = ensure_collection("Zone_Terrain")
    anim_col = ensure_collection("Village_Animated")
    build_island_base(col, mats)
    build_winding_creek(col, anim_col, mats)
    build_bridges_and_paths(col, mats)
    build_fountain_and_plaza(col, anim_col, mats)
    build_market_carts(col, mats)
    build_vegetable_gardens_and_commons(col, anim_col, mats)
    build_village_foliage(col, anim_col, mats)
    return col, anim_col
