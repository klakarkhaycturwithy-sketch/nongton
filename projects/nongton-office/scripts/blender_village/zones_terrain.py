import math
from .primitives import (
    ensure_collection,
    add_box,
    add_cyl,
    add_cone,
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
    add_box(col, "Island_CliffCore", (0.0, 0.0, -1.10), (33.2, 29.2, 1.85), mats["cliff"], uv_scale=0.25)
    add_box(col, "Island_SoilRim", (0.0, 0.0, -0.22), (33.5, 29.5, 0.44), mats["soil"], uv_scale=0.28)
    add_box(col, "Island_GrassLawn", (0.0, 0.0, 0.02), (33.0, 29.0, 0.08), mats["grass"], uv_scale=0.22)
    boulders = [
        (-16.1, -13.8, -0.7, 1.3), (-14.2, -14.3, -0.8, 1.1), (-9.2, -14.4, -0.9, 1.2),
        (16.0, -13.6, -0.8, 1.4), (16.3, 13.8, -0.7, 1.2), (-16.2, 13.5, -0.8, 1.3),
        (0.5, -14.6, -0.9, 1.1), (11.8, -14.5, -0.8, 1.2)
    ]
    for idx, (bx, by, bz, bs) in enumerate(boulders):
        add_box(col, f"Cliff_Rock{idx}", (bx, by, bz), (bs, bs * 0.85, bs * 0.72), mats["cliff"], rot_z=idx * 0.4)


def build_winding_creek(col, anim_col, mats):
    creek_pts = [
        (-15.8, 11.4), (-12.5, 9.2), (-9.4, 6.8), (-6.4, 4.2),
        (-5.2, 1.6), (-4.7, -1.2), (-5.2, -4.4), (-6.6, -7.2),
        (-8.6, -9.8), (-10.6, -12.2), (-11.6, -14.0)
    ]
    for idx in range(len(creek_pts) - 1):
        x1, y1 = creek_pts[idx]
        x2, y2 = creek_pts[idx + 1]
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        seg_len = math.hypot(x2 - x1, y2 - y1) + 0.55
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"Creek_Bed{idx}", (mx, my, 0.05), (seg_len, 2.55, 0.08), mats["stone_trim"], rot_z=angle)
        add_box(col, f"Creek_Water{idx}", (mx, my, 0.11), (seg_len, 2.15, 0.07), mats["water"], rot_z=angle)
        for side, off_y in (("L", -1.22), ("R", 1.22)):
            rx = mx - off_y * math.sin(angle)
            ry = my + off_y * math.cos(angle)
            add_box(col, f"Creek_Bank{idx}{side}", (rx, ry, 0.16), (0.65, 0.45, 0.24), mats["cliff"], rot_z=angle + 0.25)
    add_box(col, "Waterfall_Lip", (-11.7, -14.55, -0.02), (2.25, 0.52, 0.14), mats["water"], rot_z=0.12)
    add_box(anim_col, "V_WaterfallSheet", (-11.7, -14.72, -1.02), (1.95, 0.22, 2.05), mats["water"])
    for idx, fx in enumerate((-12.3, -11.7, -11.1)):
        add_box(anim_col, f"V_WaterfallFoam_{idx}", (fx, -14.88, -1.85), (0.58, 0.46, 0.34), mats["foam"])


def build_bridges_and_paths(col, mats):
    add_arch_bridge(col, "Bridge_Entrance", (-6.9, -7.5, 0.16), 3.3, 1.85, -0.58, mats)
    add_arch_bridge(col, "Bridge_Dev", (-5.1, -2.6, 0.16), 3.1, 1.75, 0.12, mats)
    add_arch_bridge(col, "Bridge_Creative", (-4.8, 1.3, 0.22), 3.2, 1.9, -0.35, mats)
    add_cyl(col, "Plaza_Disc", (1.2, -4.5, 0.07), 4.15, 0.08, mats["cobble"], segments=24)
    path_strips = [
        ((-3.8, -11.0), (-1.4, -7.2), 1.8),
        ((1.2, -4.5), (-3.0, -2.6), 1.6),
        ((1.2, -4.5), (5.0, -3.5), 1.7),
        ((1.2, -4.5), (-1.4, 7.6), 1.8),
        ((-1.4, 7.6), (4.6, 6.8), 1.6),
        ((1.2, -4.5), (7.6, -8.8), 1.45),
        ((-7.6, -7.2), (-10.4, -5.0), 1.5)
    ]
    for idx, ((x1, y1), (x2, y2), p_width) in enumerate(path_strips):
        mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
        length = math.hypot(x2 - x1, y2 - y1)
        angle = math.atan2(y2 - y1, x2 - x1)
        add_box(col, f"Path_Cobble{idx}", (mx, my, 0.06), (length, p_width, 0.07), mats["cobble"], rot_z=angle)


def build_fountain_and_plaza(col, anim_col, mats):
    fx, fy = 1.2, -4.5
    add_cyl(col, "Fountain_Rim", (fx, fy, 0.34), 1.32, 0.52, mats["stone_trim"], segments=16)
    add_cyl(col, "Fountain_Water", (fx, fy, 0.44), 1.12, 0.34, mats["water"], segments=16)
    add_cyl(col, "Fountain_Stem", (fx, fy, 0.88), 0.26, 0.96, mats["stone_trim"], segments=10)
    add_cyl(col, "Fountain_Bowl", (fx, fy, 1.32), 0.62, 0.22, mats["stone_trim"], segments=12)
    add_cyl(col, "Fountain_Finial", (fx, fy, 1.64), 0.14, 0.44, mats["stone_trim"], segments=8)
    for idx in range(4):
        ang = idx * math.pi * 0.5 + 0.35
        add_box(anim_col, f"V_FountainJet_{idx}", (fx + math.cos(ang) * 0.42, fy + math.sin(ang) * 0.42, 1.56), (0.12, 0.12, 0.48), mats["foam"], rot_z=ang)
        bx = fx + math.cos(ang) * 2.55
        by = fy + math.sin(ang) * 2.55
        add_box(col, f"Plaza_Bench{idx}", (bx, by, 0.36), (1.35, 0.46, 0.16), mats["stone_trim"], rot_z=ang + math.pi * 0.5)
        add_box(col, f"Plaza_BenchLeg{idx}", (bx, by, 0.18), (1.02, 0.32, 0.28), mats["cliff"], rot_z=ang + math.pi * 0.5)


def build_market_carts(col, mats):
    cx, cy = -2.35, -6.35
    add_box(col, "CartRed_Body", (cx, cy, 0.62), (1.42, 0.82, 0.72), mats["wood_mid"], rot_z=0.32)
    add_box(col, "CartRed_Counter", (cx, cy, 1.02), (1.52, 0.90, 0.08), mats["wood_light"], rot_z=0.32)
    add_box(col, "CartRed_Awning", (cx, cy, 1.92), (1.64, 1.04, 0.18), mats["red_awning"], rot_euler=(0.12, 0.0, 0.32))
    for tag, px, py in (("A", -0.62, -0.34), ("B", 0.62, -0.34), ("C", -0.62, 0.34), ("D", 0.62, 0.34)):
        add_cyl(col, f"CartRed_Pole{tag}", (cx + px, cy + py, 1.46), 0.04, 0.88, mats["wood_dark"], segments=6)
    for tag, wx in (("L", -0.45), ("R", 0.45)):
        add_cyl(col, f"CartRed_W{tag}", (cx + wx, cy - 0.44, 0.26), 0.26, 0.09, mats["wood_dark"], segments=10, rot_euler=(math.pi * 0.5, 0.0, 0.32))
    sx, sy = -0.35, -1.65
    add_box(col, "CartCream_Body", (sx, sy, 0.58), (1.52, 0.84, 0.78), mats["wood_light"], rot_z=-0.22)
    add_box(col, "CartCream_Awning", (sx, sy, 1.88), (1.68, 1.08, 0.16), mats["cream_awning"], rot_euler=(0.1, 0.0, -0.22))
    for tag, px, py in (("A", -0.66, -0.34), ("B", 0.66, -0.34), ("C", -0.66, 0.34), ("D", 0.66, 0.34)):
        add_cyl(col, f"CartCream_Pole{tag}", (sx + px, sy + py, 1.44), 0.04, 0.88, mats["wood_dark"], segments=6)


def build_vegetable_gardens_and_commons(col, anim_col, mats):
    beds = [
        (2.3, -10.8, 2.2, 1.45, "#D64937"),
        (5.0, -10.5, 2.1, 1.45, "#E39B4B"),
        (3.4, -12.8, 2.3, 1.35, "#74B84A"),
        (6.2, -12.5, 2.2, 1.35, "#E8C547")
    ]
    for idx, (gx, gy, gw, gd, crop_hex) in enumerate(beds):
        add_box(col, f"Garden_Box{idx}", (gx, gy, 0.24), (gw, gd, 0.38), mats["wood_mid"])
        add_box(col, f"Garden_Soil{idx}", (gx, gy, 0.38), (gw - 0.18, gd - 0.18, 0.14), mats["garden_soil"])
        crop_mat = make_material(f"Crop_{idx}", color_hex=crop_hex, roughness=0.82)
        for row in range(2):
            for col_i in range(4):
                px = gx - gw * 0.32 + col_i * (gw * 0.21)
                py = gy - gd * 0.22 + row * (gd * 0.44)
                add_box(col, f"Garden_Leaf{idx}_{row}_{col_i}", (px, py, 0.56), (0.28, 0.28, 0.26), mats["leaf_mid"])
                add_box(col, f"Garden_Crop{idx}_{row}_{col_i}", (px + 0.04, py, 0.68), (0.14, 0.14, 0.14), crop_mat)
    add_fence_run(col, "Garden_FenceS", (0.8, -13.9), (7.6, -13.9), 0.05, mats)
    add_fence_run(col, "Garden_FenceW", (0.8, -13.9), (0.8, -9.6), 0.05, mats)
    add_picnic_table(col, "Commons_Picnic1", (8.6, -10.2, 0.06), 0.22, mats, with_umbrella=False)
    add_picnic_table(col, "Commons_Picnic2", (10.9, -8.4, 0.06), -0.18, mats, with_umbrella=False)
    add_beanbag(col, "Plaza_Bean1", (4.8, -5.8, 0.06), mats["bean_orange"])
    add_beanbag(col, "Plaza_Bean2", (5.9, -6.5, 0.06), mats["bean_blue"])
    add_beanbag(col, "LoungeYard_Bean1", (11.6, -5.2, 0.06), mats["bean_yellow"])
    add_beanbag(col, "LoungeYard_Bean2", (12.8, -4.4, 0.06), mats["bean_orange"])
    add_lamppost(col, "PlazaLamp_N", (2.6, 1.4, 0.06), mats, anim_col)
    add_lamppost(col, "PlazaLamp_S", (-0.6, -8.6, 0.06), mats, anim_col)
    add_lamppost(col, "PlazaLamp_E", (6.8, -6.8, 0.06), mats, anim_col)


def build_village_foliage(col, anim_col, mats):
    trees = [
        (-15.1, -6.4, 0.06, 1.05), (-14.8, 4.6, 0.06, 1.15), (-10.8, 10.6, 0.06, 1.2),
        (-7.4, 13.0, 0.06, 1.08), (3.4, 13.0, 0.06, 1.12), (14.8, 1.2, 0.06, 1.15),
        (14.5, -6.2, 0.06, 1.05), (-14.8, -11.4, 0.06, 0.95), (15.2, 13.4, 2.24, 0.92),
        (-15.0, 12.6, 0.06, 1.0), (14.6, -11.8, 0.06, 0.98)
    ]
    for idx, (tx, ty, tz, sc) in enumerate(trees):
        add_tree(col, f"VTree{idx}", (tx, ty, tz), sc, mats, anim_col)
    bushes = [
        (-9.6, -12.6, 0.06, 0.9, "#F59E0B"), (-0.4, -12.6, 0.06, 1.0, "#F472B6"),
        (7.8, -12.8, 0.06, 0.95, "#FACC15"), (13.6, -8.2, 0.06, 1.0, "#60A5FA"),
        (-13.8, 1.6, 0.06, 0.85, "#F472B6"), (3.5, 4.2, 0.06, 0.9, "#FACC15"),
        (6.4, -7.8, 0.06, 0.8, "#FB7185"), (-2.6, 6.2, 0.06, 0.85, "#A78BFA"),
        (6.2, 6.4, 2.34, 0.72, "#F472B6"), (14.4, 6.4, 2.34, 0.75, "#FACC15"),
        (6.4, 12.2, 2.34, 0.75, "#FB7185"), (-13.6, -8.5, 0.06, 0.88, "#FACC15")
    ]
    for idx, (bx, by, bz, sc, fl) in enumerate(bushes):
        add_bush(col, f"VBush{idx}", (bx, by, bz), sc, mats, flower_hex=fl)
    add_lamppost(col, "PathLamp_W", (-9.4, -6.2, 0.06), mats, anim_col)
    add_lamppost(col, "PathLamp_N", (-4.8, 7.6, 0.06), mats, anim_col)
    add_lamppost(col, "PathLamp_BBQ", (12.0, 4.4, 0.06), mats, anim_col)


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
