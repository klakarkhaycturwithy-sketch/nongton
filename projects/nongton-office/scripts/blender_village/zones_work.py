import math
from .primitives import (
    ensure_collection,
    add_box,
    add_cyl,
    add_cone,
    add_dome,
    add_gable_prism,
    add_fence_run,
    add_bicycle,
    add_desk_pc,
    add_picnic_table,
    add_window_frame
)


def build_entrance_zone(mats):
    col = ensure_collection("Zone_Entrance")
    ax, ay = -3.8, -11.8
    add_box(col, "Ent_PostL", (ax - 1.35, ay, 1.38), (0.24, 0.24, 2.7), mats["wood_dark"])
    add_box(col, "Ent_PostR", (ax + 1.35, ay, 1.38), (0.24, 0.24, 2.7), mats["wood_dark"])
    add_box(col, "Ent_BeamTop", (ax, ay, 2.66), (3.3, 0.26, 0.22), mats["wood_dark"])
    add_box(col, "Ent_SignBoard", (ax, ay - 0.05, 2.15), (2.25, 0.12, 0.72), mats["welcome_sign"], fit_unit=True)
    add_box(col, "Ent_Doormat", (ax, ay - 0.75, 0.08), (1.55, 0.95, 0.04), mats["welcome_mat"], fit_unit=True)
    kx, ky = -6.5, -11.4
    add_box(col, "Ent_KioskBase", (kx, ky, 0.92), (2.3, 2.0, 1.72), mats["plaster"])
    add_box(col, "Ent_KioskTrim", (kx, ky, 0.26), (2.38, 2.08, 0.42), mats["cliff"])
    add_gable_prism(col, "Ent_KioskRoof", (kx, ky, 1.78), 2.75, 2.45, 1.15, mats["slate"], axis="x")
    add_box(col, "Ent_KioskDoor", (kx + 1.16, ky - 0.1, 0.85), (0.08, 0.78, 1.52), mats["wood_mid"])
    add_window_frame(col, "Ent_KioskWin", (kx, ky - 1.02, 1.02), (0.95, 0.78), 0.0, mats)
    add_box(col, "Ent_MailboxPost", (ax + 1.95, ay - 0.35, 0.48), (0.10, 0.10, 0.88), mats["wood_dark"])
    add_box(col, "Ent_Mailbox", (ax + 1.95, ay - 0.35, 0.95), (0.32, 0.42, 0.36), mats["red_paint"])
    add_box(col, "Ent_NoticePostL", (ax + 2.65, ay + 0.15, 0.76), (0.10, 0.10, 1.45), mats["wood_dark"])
    add_box(col, "Ent_NoticePostR", (ax + 3.75, ay + 0.15, 0.76), (0.10, 0.10, 1.45), mats["wood_dark"])
    add_box(col, "Ent_NoticeBoard", (ax + 3.20, ay + 0.15, 1.05), (1.18, 0.12, 0.82), mats["corkboard"], fit_unit=True)
    add_bicycle(col, "Ent_Bike1", (-5.4, -12.9, 0.06), 0.42, mats["red_paint"], mats)
    add_bicycle(col, "Ent_Bike2", (-6.2, -13.1, 0.06), 0.36, mats["blue_paint"], mats)
    add_box(col, "Ent_Crate1", (-7.8, -11.9, 0.34), (0.58, 0.52, 0.54), mats["wood_light"])
    add_fence_run(col, "Ent_FenceL", (-10.0, -11.8), (-7.8, -11.8), 0.05, mats)
    add_box(col, "Ent_StoneWallR", (ax + 3.25, ay - 0.65, 0.42), (2.4, 0.36, 0.78), mats["cliff"])
    return col


def build_dev_cottage_shell(col, mats):
    cx, cy = -11.2, -1.8
    add_box(col, "Dev_Slab1", (cx, cy, 0.22), (7.6, 5.9, 0.34), mats["concrete"])
    add_box(col, "Dev_Floor1", (cx, cy, 0.41), (7.3, 5.6, 0.06), mats["wood_floor"])
    add_box(col, "Dev_WallBack", (cx, cy + 2.78, 3.05), (7.4, 0.32, 5.3), mats["brick"])
    add_box(col, "Dev_WallLeft", (cx - 3.58, cy, 3.05), (0.32, 5.8, 5.3), mats["brick"])
    add_box(col, "Dev_Floor2", (cx, cy + 0.15, 3.05), (7.2, 5.2, 0.22), mats["wood_floor"])
    add_box(col, "Dev_ColFrontL", (cx - 3.45, cy - 2.65, 3.0), (0.28, 0.28, 5.2), mats["wood_dark"])
    add_box(col, "Dev_ColFrontR", (cx + 3.45, cy - 2.65, 3.0), (0.28, 0.28, 5.2), mats["wood_dark"])
    add_box(col, "Dev_GlassFront", (cx + 1.9, cy - 2.68, 1.72), (2.9, 0.08, 2.55), mats["glass"])
    add_box(col, "Dev_RoofBackSlope", (cx, cy + 1.45, 6.45), (8.0, 3.6, 0.22), mats["slate"], rot_euler=(0.48, 0.0, 0.0))
    add_box(col, "Dev_GableLeft", (cx - 3.58, cy + 0.3, 5.65), (0.32, 4.8, 0.42), mats["brick"])
    add_gable_prism(col, "Dev_GableTri", (cx - 3.58, cy + 0.3, 5.85), 0.34, 4.9, 1.55, mats["brick"], axis="y")
    for idx in range(6):
        rx = cx - 3.1 + idx * 1.24
        add_box(col, f"Dev_PergolaBeam{idx}", (rx, cy - 1.35, 5.75), (0.16, 3.1, 0.18), mats["wood_mid"], rot_euler=(-0.18, 0.0, 0.0))
    add_box(col, "Dev_PergolaCross", (cx, cy - 2.75, 5.50), (7.4, 0.20, 0.22), mats["wood_dark"])
    add_box(col, "Dev_Solar1", (cx - 1.75, cy + 1.48, 6.72), (2.65, 2.05, 0.10), mats["solar"], rot_euler=(0.48, 0.0, 0.0))
    add_box(col, "Dev_Solar2", (cx + 1.65, cy + 1.48, 6.72), (2.65, 2.05, 0.10), mats["solar"], rot_euler=(0.48, 0.0, 0.0))
    add_box(col, "Dev_Chimney", (cx - 3.35, cy + 1.85, 7.1), (0.82, 0.82, 2.1), mats["cliff"])
    add_box(col, "Dev_PorchRoof", (cx - 4.75, cy - 1.2, 2.65), (2.3, 2.8, 0.16), mats["slate"], rot_euler=(0.0, -0.32, 0.0))
    add_box(col, "Dev_SolarPorch", (cx - 4.75, cy - 1.2, 2.82), (1.75, 2.1, 0.09), mats["solar"], rot_euler=(0.0, -0.32, 0.0))
    add_window_frame(col, "Dev_WinLeft1", (cx - 3.76, cy - 0.5, 4.25), (1.4, 1.15), math.pi * 0.5, mats)
    for idx, (iy, iz) in enumerate([(-2.0, 4.4), (-1.4, 5.1), (0.9, 4.7), (1.6, 3.5), (1.2, 2.2)]):
        add_box(col, f"Dev_Ivy{idx}", (cx - 3.78, cy + iy, iz), (0.16, 0.85, 0.95), mats["leaf_mid"])


def build_dev_cottage_interior(col, mats):
    cx, cy = -11.2, -1.8
    add_desk_pc(col, "Dev_Desk1F_L", (cx - 1.6, cy + 0.9, 0.44), 0.0, mats, dual_monitor=True)
    add_desk_pc(col, "Dev_Desk1F_R", (cx + 0.5, cy + 0.9, 0.44), 0.0, mats, dual_monitor=True)
    add_box(col, "Dev_Whiteboard1F", (cx + 2.45, cy + 2.52, 1.85), (2.15, 0.10, 1.28), mats["whiteboard"], fit_unit=True)
    add_box(col, "Dev_ServerRack", (cx - 3.05, cy + 2.15, 1.38), (0.76, 0.72, 1.92), mats["iron"])
    add_box(col, "Dev_ServerLeds", (cx - 3.05, cy + 1.77, 1.55), (0.55, 0.04, 1.2), mats["code_screen"])
    add_box(col, "Dev_GlassFrameB", (cx + 1.9, cy - 2.68, 0.48), (2.95, 0.14, 0.10), mats["glass_frame"])
    add_box(col, "Dev_GlassFrameT", (cx + 1.9, cy - 2.68, 2.95), (2.95, 0.14, 0.10), mats["glass_frame"])
    for idx, mx in enumerate((0.5, 1.9, 3.3)):
        add_box(col, f"Dev_GlassMull{idx}", (cx + mx, cy - 2.68, 1.72), (0.09, 0.14, 2.55), mats["glass_frame"])
    for step in range(7):
        add_box(col, f"Dev_Stair{step}", (cx - 2.95, cy - 0.8 + step * 0.36, 0.62 + step * 0.36), (0.85, 0.34, 0.12), mats["wood_mid"])
    add_desk_pc(col, "Dev_Desk2F_L", (cx - 1.6, cy + 1.0, 3.16), 0.0, mats, dual_monitor=True)
    add_desk_pc(col, "Dev_Desk2F_R", (cx + 1.2, cy + 1.0, 3.16), 0.0, mats, dual_monitor=True)
    add_box(col, "Dev_Bookcase2F", (cx - 3.15, cy + 1.95, 4.18), (0.48, 1.45, 1.95), mats["wood_mid"])
    for idx, b_mat in enumerate((mats["red_paint"], mats["blue_paint"], mats["green_paint"], mats["bean_yellow"])):
        add_box(col, f"Dev_Books{idx}", (cx - 2.95, cy + 1.5 + idx * 0.28, 4.45), (0.28, 0.22, 0.32), b_mat)
    add_fence_run(col, "Dev_Rail2F", (cx - 3.2, cy - 2.4), (cx + 3.2, cy - 2.4), 3.16, mats, height=0.72)
    add_box(col, "Dev_Lamp2F_L", (cx - 1.2, cy + 0.5, 5.42), (0.24, 0.24, 0.24), mats["bulb_warm"])
    add_box(col, "Dev_Lamp2F_R", (cx + 1.4, cy + 0.5, 5.42), (0.24, 0.24, 0.24), mats["bulb_warm"])
    add_bicycle(col, "Dev_Bike1", (cx - 3.9, cy - 3.4, 0.06), 0.35, mats["green_paint"], mats)
    add_bicycle(col, "Dev_Bike2", (cx - 2.9, cy - 3.5, 0.06), 0.45, mats["red_paint"], mats)
    add_box(col, "Dev_Box1", (cx - 4.8, cy - 1.5, 0.36), (0.65, 0.62, 0.58), mats["wood_light"])
    add_box(col, "Dev_Box2", (cx - 4.7, cy - 0.7, 0.32), (0.52, 0.50, 0.50), mats["wood_mid"])


def build_dev_cottage(mats):
    col = ensure_collection("Zone_DevCottage")
    build_dev_cottage_shell(col, mats)
    build_dev_cottage_interior(col, mats)
    return col


def build_creative_hub(mats, anim_col):
    col = ensure_collection("Zone_CreativeHub")
    cx, cy = -5.2, 4.6
    add_box(col, "Cre_Deck", (cx, cy, 0.62), (7.2, 6.0, 0.22), mats["wood_deck"])
    for sx in (-3.2, -1.0, 1.2, 3.2):
        for sy in (-2.6, 2.6):
            add_cyl(col, f"Cre_Stilt_{sx:.0f}_{sy:.0f}", (cx + sx, cy + sy, 0.28), 0.14, 0.76, mats["wood_dark"], segments=6)
    add_fence_run(col, "Cre_RailS1", (cx - 3.4, cy - 2.85), (cx - 0.9, cy - 2.85), 0.72, mats, height=0.72)
    add_fence_run(col, "Cre_RailS2", (cx + 1.1, cy - 2.85), (cx + 3.4, cy - 2.85), 0.72, mats, height=0.72)
    add_fence_run(col, "Cre_RailE", (cx + 3.45, cy - 2.85), (cx + 3.45, cy + 2.85), 0.72, mats, height=0.72)
    add_box(col, "Cre_WallBack", (cx + 0.1, cy + 2.55, 2.15), (6.4, 0.24, 2.95), mats["plaster"])
    add_box(col, "Cre_WallLeft", (cx - 3.05, cy + 0.2, 2.15), (0.24, 4.8, 2.95), mats["plaster"])
    add_box(col, "Cre_GlassSide", (cx + 3.2, cy + 0.5, 2.15), (0.10, 4.1, 2.85), mats["glass"])
    add_box(col, "Cre_Floor2", (cx + 0.1, cy + 0.3, 3.65), (6.5, 4.9, 0.20), mats["wood_floor"])
    add_box(col, "Cre_GlassHouseL", (cx - 1.2, cy + 0.6, 5.05), (3.4, 3.6, 2.55), mats["glass"])
    add_gable_prism(col, "Cre_GlassRoof", (cx - 1.2, cy + 0.6, 6.32), 3.6, 3.8, 1.35, mats["glass"], axis="x")
    for idx in range(4):
        gx = cx - 2.8 + idx * 1.06
        add_box(col, f"Cre_MullionF{idx}", (gx, cy - 1.22, 5.05), (0.09, 0.10, 2.62), mats["glass_frame"])
        add_box(col, f"Cre_MullionB{idx}", (gx, cy + 2.42, 5.05), (0.09, 0.10, 2.62), mats["glass_frame"])
        add_box(col, f"Cre_RoofBarL{idx}", (gx, cy + 0.6, 6.95), (0.08, 3.7, 0.08), mats["glass_frame"])
    add_box(col, "Cre_RidgeBar", (cx - 1.2, cy + 0.6, 7.66), (0.12, 3.85, 0.12), mats["glass_frame"])
    add_box(col, "Cre_GHPlant1", (cx - 1.9, cy + 1.4, 4.15), (0.52, 0.52, 0.65), mats["leaf_mid"])
    add_box(col, "Cre_GHPlant2", (cx - 0.5, cy + 1.5, 4.15), (0.48, 0.48, 0.58), mats["leaf_light"])
    add_box(col, "Cre_SideGreenhouse", (cx - 4.1, cy - 0.1, 1.85), (1.85, 2.8, 2.2), mats["glass"])
    add_box(col, "Cre_SideRoof", (cx - 4.1, cy - 0.1, 3.05), (1.95, 2.9, 0.12), mats["glass_frame"], rot_euler=(0.0, -0.22, 0.0))
    add_box(col, "Cre_TerraceRailF", (cx + 1.65, cy - 2.05, 4.25), (3.1, 0.08, 0.92), mats["glass"])
    add_box(col, "Cre_TerraceRailCap", (cx + 1.65, cy - 2.05, 4.72), (3.15, 0.12, 0.08), mats["wood_dark"])
    add_desk_pc(col, "Cre_Desk1F", (cx + 0.5, cy + 0.2, 0.74), 0.0, mats, dual_monitor=True)
    add_box(col, "Cre_DraftingTbl", (cx - 1.6, cy - 0.4, 1.18), (1.35, 0.82, 0.10), mats["wood_light"], rot_euler=(0.24, 0.0, 0.0))
    add_box(col, "Cre_Bookcase", (cx - 1.9, cy + 2.25, 1.72), (1.95, 0.45, 2.0), mats["wood_mid"])
    for idx, b_mat in enumerate((mats["red_paint"], mats["blue_paint"], mats["bean_yellow"], mats["green_paint"])):
        add_box(col, f"Cre_BookRow{idx}", (cx - 2.5 + idx * 0.42, cy + 2.06, 2.15), (0.34, 0.18, 0.34), b_mat)
    add_box(col, "Cre_CorkArt", (cx + 1.2, cy + 2.38, 2.15), (1.85, 0.08, 1.15), mats["corkboard"], fit_unit=True)
    add_desk_pc(col, "Cre_Desk2F", (cx + 1.6, cy + 0.4, 3.76), 0.0, mats, dual_monitor=False)
    add_box(col, "Cre_Easel", (cx + 2.5, cy + 1.6, 4.65), (0.78, 0.12, 1.15), mats["whiteboard"], rot_euler=(-0.18, 0.0, -0.4))
    for idx in range(5):
        frac = idx / 4.0
        fx = (cx + 3.0) * (1 - frac) + (-4.8) * frac
        fy = (cy + 2.2) * (1 - frac) + (8.6) * frac
        fz = 5.45 - math.sin(frac * math.pi) * 0.45
        add_box(anim_col, f"V_FairyBulb_Cre{idx}", (fx, fy, fz), (0.14, 0.14, 0.14), mats["bulb_warm"])
    return col


def build_town_hall(mats, anim_col):
    col = ensure_collection("Zone_TownHall")
    hx, hy = -2.0, 11.0
    add_box(col, "TH_BaseSlab", (hx, hy, 0.24), (8.2, 5.8, 0.42), mats["stone_trim"])
    add_box(col, "TH_WallBack", (hx, hy + 2.68, 3.45), (7.8, 0.34, 6.1), mats["brick"])
    add_box(col, "TH_WallLeft", (hx - 3.78, hy, 3.45), (0.34, 5.6, 6.1), mats["brick"])
    add_box(col, "TH_WallFrontL", (hx - 2.05, hy - 2.68, 3.45), (3.7, 0.34, 6.1), mats["brick"])
    add_box(col, "TH_Glass1F", (hx + 1.85, hy - 2.62, 1.85), (3.8, 0.10, 2.9), mats["glass"])
    add_box(col, "TH_GlassSide1F", (hx + 3.78, hy - 0.1, 1.85), (0.10, 5.2, 2.9), mats["glass"])
    add_box(col, "TH_Floor1", (hx, hy, 0.46), (7.6, 5.4, 0.08), mats["wood_floor"])
    add_box(col, "TH_Floor2", (hx, hy, 3.45), (7.6, 5.4, 0.24), mats["wood_floor"])
    add_box(col, "TH_BalconyRailF", (hx + 1.85, hy - 2.62, 4.02), (3.85, 0.08, 0.92), mats["glass"])
    add_box(col, "TH_BalconyRailR", (hx + 3.78, hy - 0.1, 4.02), (0.08, 5.2, 0.92), mats["glass"])
    add_box(col, "TH_RoofDeck", (hx, hy, 6.45), (8.2, 5.9, 0.28), mats["stone_trim"])
    add_box(col, "TH_PorticoRoof", (hx - 2.1, hy - 3.35, 2.95), (2.4, 1.4, 0.22), mats["stone_trim"])
    add_gable_prism(col, "TH_PorticoPed", (hx - 2.1, hy - 3.35, 3.06), 2.5, 1.45, 0.78, mats["stone_trim"], axis="x")
    for side, ox in (("L", -0.95), ("R", 0.95)):
        add_cyl(col, f"TH_Col{side}", (hx - 2.1 + ox, hy - 3.85, 1.62), 0.14, 2.65, mats["plaster"], segments=8)
    add_box(col, "TH_Door", (hx - 2.1, hy - 2.86, 1.42), (1.15, 0.12, 2.05), mats["wood_dark"])
    add_gable_prism(col, "TH_RoofL", (hx - 2.0, hy, 6.58), 4.15, 6.05, 2.1, mats["slate"], axis="x")
    tx, ty = hx - 2.0, hy - 0.6
    add_box(col, "TH_ClockTower", (tx, ty, 8.95), (2.05, 2.05, 2.35), mats["brick"])
    add_box(col, "TH_ClockCornice", (tx, ty, 10.12), (2.3, 2.3, 0.20), mats["stone_trim"])
    add_cone(col, "TH_ClockSpire", (tx, ty, 11.15), 1.45, 0.08, 1.85, mats["slate"], segments=4, rot_euler=(0.0, 0.0, math.pi * 0.25))
    add_cyl(col, "TH_SpireTip", (tx, ty, 12.45), 0.05, 0.95, mats["iron"], segments=6)
    add_box(col, "TH_ClockDialF", (tx, ty - 1.06, 9.15), (1.18, 0.06, 1.18), mats["clock_face"], fit_unit=True)
    add_box(col, "TH_ClockDialR", (tx + 1.06, ty, 9.15), (0.06, 1.18, 1.18), mats["clock_face"], fit_unit=True)
    add_box(anim_col, "V_ClockMin", (tx, ty - 1.11, 9.15), (0.07, 0.04, 0.44), mats["iron"])
    add_box(col, "TH_ObsBase", (hx + 1.35, hy + 1.15, 7.15), (2.05, 2.05, 1.15), mats["metal_silver"])
    add_dome(col, "TH_ObsDome", (hx + 1.35, hy + 1.15, 7.72), 1.08, mats["metal_silver"])
    add_box(col, "TH_ObsSlit", (hx + 1.35, hy + 0.35, 8.28), (0.34, 0.92, 0.72), mats["iron"])
    add_cyl(col, "TH_TeleTripod", (hx + 2.95, hy - 1.35, 7.18), 0.09, 1.25, mats["iron"], segments=6)
    add_cyl(col, "TH_Telescope", (hx + 2.95, hy - 1.35, 7.85), 0.14, 1.25, mats["brass"], segments=10, rot_euler=(0.65, 0.0, -0.5))
    add_picnic_table(col, "TH_RoofTable", (hx + 1.1, hy - 1.4, 6.59), 0.0, mats, with_umbrella=False)
    add_fence_run(col, "TH_RoofRailF", (hx + 0.1, hy - 2.75), (hx + 3.9, hy - 2.75), 6.58, mats, height=0.72)
    add_fence_run(col, "TH_RoofRailR", (hx + 3.9, hy - 2.75), (hx + 3.9, hy + 2.75), 6.58, mats, height=0.72)
    add_box(col, "TH_MeetTable", (hx + 1.55, hy - 0.1, 4.18), (2.7, 1.35, 0.12), mats["wood_mid"])
    add_box(col, "TH_MeetTableLeg", (hx + 1.55, hy - 0.1, 3.82), (1.8, 0.75, 0.62), mats["wood_dark"])
    for idx, (cx_off, cy_off) in enumerate([(-0.85, -0.95), (0.0, -0.95), (0.85, -0.95), (-0.85, 0.95), (0.0, 0.95), (0.85, 0.95)]):
        add_box(col, f"TH_MeetChair{idx}", (hx + 1.55 + cx_off, hy - 0.1 + cy_off, 3.92), (0.42, 0.42, 0.46), mats["chair_dark"])
    add_box(col, "TH_Whiteboard2F", (hx + 1.5, hy + 2.42, 4.92), (2.5, 0.10, 1.45), mats["whiteboard"], fit_unit=True)
    add_box(col, "TH_Cork2F", (hx - 1.8, hy + 2.42, 4.92), (1.65, 0.10, 1.15), mats["corkboard"], fit_unit=True)
    add_window_frame(col, "TH_FrontWin1", (hx - 2.95, hy - 2.86, 4.75), (1.05, 1.25), 0.0, mats)
    add_window_frame(col, "TH_FrontWin2", (hx - 1.25, hy - 2.86, 4.75), (1.05, 1.25), 0.0, mats)
    add_box(col, "TH_CorniceBand", (hx - 2.05, hy - 2.86, 3.45), (3.85, 0.18, 0.24), mats["stone_trim"])
    add_box(col, "TH_GlassMull1F", (hx + 1.85, hy - 2.62, 1.85), (0.10, 0.14, 2.95), mats["glass_frame"])
    add_box(col, "TH_GlassMullR", (hx + 3.78, hy - 0.1, 1.85), (0.14, 0.10, 2.95), mats["glass_frame"])
    add_desk_pc(col, "TH_LeadDesk", (hx - 1.4, hy + 1.1, 3.58), 0.0, mats, dual_monitor=True)
    add_desk_pc(col, "TH_Exec1F", (hx + 1.6, hy + 1.0, 0.52), 0.0, mats, dual_monitor=True)
    return col
