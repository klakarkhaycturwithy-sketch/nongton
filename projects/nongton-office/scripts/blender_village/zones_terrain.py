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
    make_material
)


def build_island_base(col, mats):
    add_box(col, "Island_CliffCore", (0.0, 0.0, -1.35), (50.4, 44.4, 2.25), mats["cliff"], uv_scale=0.22)
    add_box(col, "Island_SoilRim", (0.0, 0.0, -0.24), (50.8, 44.8, 0.48), mats["soil"], uv_scale=0.25)
    add_box(col, "Island_GrassLawn", (0.0, 0.0, 0.02), (50.0, 44.0, 0.08), mats["grass"], uv_scale=0.20)
    boulders = [
        (-24.6, -21.2, -0.8, 1.8), (-21.4, -22.0, -0.9, 1.5), (-13.8, -22.2, -1.0, 1.6),
        (24.5, -21.0, -0.9, 1.9), (24.6, 21.4, -0.8, 1.7), (-24.6, 21.0, -0.9, 1.8),
        (1.0, -22.3, -1.0, 1.5), (17.5, -22.2, -0.9, 1.6), (-25.1, -4.0, -0.9, 1.7)
    ]
    for idx, (bx, by, bz, bs) in enumerate(boulders):
        add_box(col, f"Cliff_Rock{idx}", (bx, by, bz), (bs, bs * 0.85, bs * 0.72), mats["cliff"], rot_z=idx * 0.45)


def build_winding_creek(col, anim_col, mats):
    creek_pts = [
        (-24.2, 16.8), (-19.2, 13.8), (-14.2, 10.2), (-9.6, 6.4),
        (-7.8, 2.4), (-7.4, -1.8), (-8.0, -6.4), (-10.2, -10.8),
        (-13.2, -14.8), (-16.0, -18.4), (-17.8, -21.6)
    ]
    for idx in range(len(creek_pts) - 1):
        x1, y1 = creek_pts[idx]
        x2, y2 = creek_pts[idx + 1]
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        seg_len = math.hypot(x2 - x1, y2 - y1) + 0.75
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"Creek_Bed{idx}", (mx, my, 0.05), (seg_len, 3.6, 0.08), mats["stone_trim"], rot_z=angle)
        add_box(col, f"Creek_Water{idx}", (mx, my, 0.11), (seg_len, 3.1, 0.07), mats["water"], rot_z=angle)
        for side, off_y in (("L", -1.72), ("R", 1.72)):
            rx = mx - off_y * math.sin(angle)
            ry = my + off_y * math.cos(angle)
            add_box(col, f"Creek_Bank{idx}{side}", (rx, ry, 0.18), (0.85, 0.55, 0.28), mats["cliff"], rot_z=angle + 0.22)
    add_box(col, "Waterfall_Lip", (-17.8, -22.2, -0.02), (3.1, 0.62, 0.16), mats["water"], rot_z=0.1)
    add_box(anim_col, "V_WaterfallSheet", (-17.8, -22.42, -1.25), (2.75, 0.24, 2.5), mats["water"])
    for idx, fx in enumerate((-18.7, -17.8, -16.9)):
        add_box(anim_col, f"V_WaterfallFoam_{idx}", (fx, -22.62, -2.30), (0.72, 0.56, 0.42), mats["foam"])


def build_bridges_and_paths(col, mats):
    add_arch_bridge(col, "Bridge_Entrance", (-10.5, -11.4, 0.18), 4.5, 2.3, -0.62, mats)
    add_arch_bridge(col, "Bridge_Dev", (-7.8, -3.5, 0.18), 4.4, 2.25, 0.10, mats)
    add_arch_bridge(col, "Bridge_Creative", (-7.6, 2.0, 0.24), 4.4, 2.35, -0.32, mats)
    add_cyl(col, "Plaza_Disc", (1.8, -6.4, 0.07), 5.6, 0.08, mats["cobble"], segments=28)
    path_strips = [
        ((-5.2, -16.8), (-1.4, -10.5), 2.3),
        ((1.8, -6.4), (-5.2, -3.5), 2.1),
        ((-10.2, -3.5), (-14.2, -4.8), 2.0),
        ((1.8, -6.4), (8.2, -5.6), 2.2),
        ((1.8, -6.4), (-1.8, 12.0), 2.3),
        ((-1.8, 11.4), (9.8, 6.2), 2.1),
        ((1.8, -6.4), (12.4, -13.4), 1.9),
        ((-11.8, -11.2), (-15.8, -7.2), 1.9)
    ]
    for idx, ((x1, y1), (x2, y2), p_width) in enumerate(path_strips):
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        length = math.hypot(x2 - x1, y2 - y1)
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"Path_Cobble{idx}", (mx, my, 0.06), (length, p_width, 0.07), mats["cobble"], rot_z=angle)


def build_fountain_and_plaza(col, anim_col, mats):
    fx, fy = 1.8, -6.4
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
    cx, cy = -3.4, -8.8
    add_box(col, "CartRed_Body", (cx, cy, 0.62), (1.58, 0.88, 0.74), mats["wood_mid"], rot_z=0.32)
    add_box(col, "CartRed_Counter", (cx, cy, 1.04), (1.68, 0.96, 0.08), mats["wood_light"], rot_z=0.32)
    add_box(col, "CartRed_Awning", (cx, cy, 1.98), (1.82, 1.12, 0.18), mats["red_awning"], rot_euler=(0.12, 0.0, 0.32))
    for tag, px, py in (("A", -0.68, -0.36), ("B", 0.68, -0.36), ("C", -0.68, 0.36), ("D", 0.68, 0.36)):
        add_cyl(col, f"CartRed_Pole{tag}", (cx + px, cy + py, 1.50), 0.04, 0.92, mats["wood_dark"], segments=6)
    for tag, wx in (("L", -0.48), ("R", 0.48)):
        add_cyl(col, f"CartRed_W{tag}", (cx + wx, cy - 0.48, 0.26), 0.26, 0.09, mats["wood_dark"], segments=10, rot_euler=(math.pi * 0.5, 0.0, 0.32))
    sx, sy = -0.2, -2.0
    add_box(col, "CartCream_Body", (sx, sy, 0.60), (1.68, 0.90, 0.80), mats["wood_light"], rot_z=-0.22)
    add_box(col, "CartCream_Awning", (sx, sy, 1.96), (1.85, 1.16, 0.16), mats["cream_awning"], rot_euler=(0.1, 0.0, -0.22))
    for tag, px, py in (("A", -0.72, -0.38), ("B", 0.72, -0.38), ("C", -0.72, 0.38), ("D", 0.72, 0.38)):
        add_cyl(col, f"CartCream_Pole{tag}", (sx + px, sy + py, 1.48), 0.04, 0.92, mats["wood_dark"], segments=6)


def build_vegetable_gardens_and_commons(col, anim_col, mats):
    beds = [
        (3.2, -15.4, 2.8, 1.75, "#D64937"),
        (6.8, -15.0, 2.7, 1.75, "#E39B4B"),
        (4.4, -18.2, 2.9, 1.65, "#74B84A"),
        (8.2, -17.8, 2.8, 1.65, "#E8C547")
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
    add_fence_run(col, "Garden_FenceS", (1.2, -19.8), (10.4, -19.8), 0.05, mats)
    add_fence_run(col, "Garden_FenceW", (1.2, -19.8), (1.2, -13.6), 0.05, mats)
    add_picnic_table(col, "Commons_Picnic1", (13.2, -14.6, 0.06), 0.20, mats, with_umbrella=True)
    add_picnic_table(col, "Commons_Picnic2", (16.6, -11.8, 0.06), -0.18, mats, with_umbrella=True)
    add_beanbag(col, "Plaza_Bean1", (7.6, -9.2, 0.06), mats["bean_orange"])
    add_beanbag(col, "Plaza_Bean2", (9.2, -10.2, 0.06), mats["bean_blue"])
    add_beanbag(col, "LoungeYard_Bean1", (17.8, -7.8, 0.06), mats["bean_yellow"])
    add_beanbag(col, "LoungeYard_Bean2", (19.6, -6.5, 0.06), mats["bean_orange"])
    lamps = [
        (4.6, 1.8), (-1.2, -12.6), (9.4, -10.6), (-13.8, -8.8),
        (-6.2, 11.4), (17.2, 6.8), (-2.2, -17.4), (6.4, 7.2)
    ]
    for idx, (lx, ly) in enumerate(lamps):
        add_lamppost(col, f"VLamp_{idx}", (lx, ly, 0.06), mats, anim_col)


def build_village_foliage(col, anim_col, mats):
    trees = [
        (-22.8, -9.8, 0.06, 1.25), (-22.6, 6.4, 0.06, 1.32), (-16.2, 16.0, 0.06, 1.35),
        (-10.8, 19.6, 0.06, 1.22), (5.2, 19.6, 0.06, 1.28), (22.6, 1.8, 0.06, 1.30),
        (22.0, -9.6, 0.06, 1.22), (-22.4, -17.0, 0.06, 1.15), (22.6, 19.8, 2.52, 1.05),
        (-22.8, 19.2, 0.06, 1.20), (21.6, -18.2, 0.06, 1.18), (11.5, -19.4, 0.06, 1.08),
        (-18.2, 5.2, 0.06, 1.15), (5.6, 10.8, 0.06, 1.10)
    ]
    for idx, (tx, ty, tz, sc) in enumerate(trees):
        add_tree(col, f"VTree{idx}", (tx, ty, tz), sc, mats, anim_col)
    bushes = [
        (-14.6, -18.8, 0.06, 1.05, "#F59E0B"), (-0.6, -18.8, 0.06, 1.10, "#F472B6"),
        (11.6, -18.4, 0.06, 1.05, "#FACC15"), (20.4, -12.4, 0.06, 1.12, "#60A5FA"),
        (-20.8, 2.6, 0.06, 1.0, "#F472B6"), (5.6, 6.0, 0.06, 1.0, "#FACC15"),
        (9.6, -12.0, 0.06, 0.95, "#FB7185"), (-4.0, 9.6, 0.06, 0.95, "#A78BFA"),
        (10.0, 10.2, 2.52, 0.85, "#F472B6"), (21.0, 10.2, 2.52, 0.88, "#FACC15"),
        (10.2, 18.2, 2.52, 0.88, "#FB7185"), (-20.4, -13.2, 0.06, 1.0, "#FACC15"),
        (-13.8, -14.4, 0.06, 0.95, "#F472B6"), (18.8, -16.2, 0.06, 1.0, "#A78BFA")
    ]
    for idx, (bx, by, bz, sc, fl) in enumerate(bushes):
        add_bush(col, f"VBush{idx}", (bx, by, bz), sc, mats, flower_hex=fl)


def build_terrain_and_commons(mats):
    col = ensure_collection("Zone_Commons")
    anim_col = ensure_collection("Village_Animated")
    build_island_base(col, mats)
    build_winding_creek(col, anim_col, mats)
    build_bridges_and_paths(col, mats)
    build_fountain_and_plaza(col, anim_col, mats)
    build_market_carts(col, mats)
    build_vegetable_gardens_and_commons(col, anim_col, mats)
    build_village_foliage(col, anim_col, mats)
    return col, anim_col
