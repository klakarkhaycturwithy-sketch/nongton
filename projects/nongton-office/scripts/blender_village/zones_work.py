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
    add_audio_console,
    add_meeting_chair,
    add_picnic_table,
    add_window_frame,
    add_hinged_door,
    add_stair_flight,
    add_rooftop_sign
)


def place_zone_desks(col, desks_cfg, target_zone, mats):
    for member_id, spec in desks_cfg.items():
        if spec["zone"] != target_zone:
            continue
        add_desk_pc(
            col,
            f"Desk_{member_id}",
            (spec["bx"], spec["by"], spec["bz"]),
            0.0,
            mats,
            dual_monitor=spec.get("dual", True)
        )


def place_crew_furniture(col, crew_furniture, target_zone, mats):
    for item_spec in crew_furniture or []:
        if item_spec["zone"] != target_zone:
            continue
        pos = (item_spec["bx"], item_spec["by"], item_spec["bz"])
        kind = item_spec.get("kind", "desk")
        if kind == "desk":
            add_desk_pc(col, item_spec["id"], pos, 0.0, mats, dual_monitor=item_spec.get("dual", False))
        elif kind == "audio":
            add_audio_console(col, item_spec["id"], pos, mats)
        elif kind == "chair":
            add_meeting_chair(col, item_spec["id"], pos, mats)


def build_entrance_zone(mats):
    col = ensure_collection("Zone_Entrance")
    ax, ay = -6.6, -21.5
    add_box(col, "Ent_PostL", (ax - 1.6, ay, 1.5), (0.28, 0.28, 2.95), mats["wood_dark"])
    add_box(col, "Ent_PostR", (ax + 1.6, ay, 1.5), (0.28, 0.28, 2.95), mats["wood_dark"])
    add_box(col, "Ent_BeamTop", (ax, ay, 2.92), (3.85, 0.30, 0.24), mats["wood_dark"])
    add_box(col, "Ent_SignBoard", (ax, ay - 0.06, 2.38), (2.65, 0.14, 0.82), mats["welcome_sign"], fit_unit=True)
    add_box(col, "Ent_Doormat", (ax, ay - 1.0, 0.08), (1.85, 1.12, 0.04), mats["welcome_mat"], fit_unit=True)
    kx, ky = -10.5, -21.0
    add_box(col, "Ent_KioskBase", (kx, ky, 1.02), (2.8, 2.4, 1.92), mats["plaster"])
    add_box(col, "Ent_KioskTrim", (kx, ky, 0.28), (2.9, 2.5, 0.46), mats["cliff"])
    add_gable_prism(col, "Ent_KioskRoof", (kx, ky, 1.98), 3.3, 2.9, 1.28, mats["slate"], axis="x")
    add_box(col, "Ent_KioskDoor", (kx + 1.42, ky - 0.1, 0.92), (0.09, 0.88, 1.68), mats["wood_mid"])
    add_window_frame(col, "Ent_KioskWin", (kx, ky - 1.22, 1.12), (1.15, 0.86), 0.0, mats)
    add_box(col, "Ent_MailboxPost", (ax + 2.35, ay - 0.45, 0.52), (0.11, 0.11, 0.94), mats["wood_dark"])
    add_box(col, "Ent_Mailbox", (ax + 2.35, ay - 0.45, 1.02), (0.36, 0.46, 0.40), mats["red_paint"])
    add_box(col, "Ent_NoticePostL", (ax + 3.25, ay + 0.15, 0.82), (0.11, 0.11, 1.56), mats["wood_dark"])
    add_box(col, "Ent_NoticePostR", (ax + 4.55, ay + 0.15, 0.82), (0.11, 0.11, 1.56), mats["wood_dark"])
    add_box(col, "Ent_NoticeBoard", (ax + 3.90, ay + 0.15, 1.15), (1.42, 0.14, 0.92), mats["corkboard"], fit_unit=True)
    add_bicycle(col, "Ent_Bike1", (-8.6, -22.8, 0.06), 0.42, mats["red_paint"], mats)
    add_bicycle(col, "Ent_Bike2", (-9.6, -23.1, 0.06), 0.36, mats["blue_paint"], mats)
    add_box(col, "Ent_Crate1", (-12.4, -21.5, 0.38), (0.68, 0.62, 0.62), mats["wood_light"])
    add_fence_run(col, "Ent_FenceL", (-14.2, -21.6), (-12.6, -21.6), 0.05, mats)
    add_box(col, "Ent_StoneWallR", (ax + 3.95, ay - 0.85, 0.46), (2.95, 0.40, 0.86), mats["cliff"])
    return col


def build_dev_cottage_shell(col, mats):
    cx, cy = -20.8, -2.5
    add_box(col, "Dev_Slab1", (cx, cy, 0.22), (10.2, 7.8, 0.36), mats["concrete"])
    add_box(col, "Dev_Floor1", (cx, cy, 0.42), (9.8, 7.4, 0.06), mats["wood_floor"])
    add_box(col, "Dev_WallBack", (cx, cy + 3.68, 3.62), (9.9, 0.36, 6.4), mats["brick"])
    add_box(col, "Dev_WallLeft", (cx - 4.82, cy, 3.62), (0.36, 7.6, 6.4), mats["brick"])
    add_box(col, "Dev_Floor2", (cx, cy + 0.15, 3.54), (9.6, 7.0, 0.22), mats["wood_floor"])
    add_box(col, "Dev_ColFrontL", (cx - 4.68, cy - 3.52, 3.55), (0.32, 0.32, 6.2), mats["wood_dark"])
    add_box(col, "Dev_ColFrontR", (cx + 4.68, cy - 3.52, 3.55), (0.32, 0.32, 6.2), mats["wood_dark"])
    add_box(col, "Dev_GlassFront", (cx + 1.9, cy - 3.52, 2.0), (2.7, 0.08, 3.05), mats["glass"])
    add_hinged_door(col, "Door_dev_Pivot", (-16.6, -6.02, 0.44), 1.25, 2.35, mats, is_glass=True)
    add_box(col, "Dev_RoofBackSlope", (cx, cy + 1.85, 7.65), (10.8, 4.6, 0.24), mats["slate"], rot_euler=(0.46, 0.0, 0.0))
    add_gable_prism(col, "Dev_GableTri", (cx - 4.82, cy + 0.3, 6.8), 0.38, 6.8, 1.95, mats["brick"], axis="y")
    for idx in range(7):
        rx = cx - 4.2 + idx * 1.4
        add_box(col, f"Dev_PergolaBeam{idx}", (rx, cy - 1.75, 6.75), (0.18, 4.1, 0.20), mats["wood_mid"], rot_euler=(-0.16, 0.0, 0.0))
    add_box(col, "Dev_PergolaCross", (cx, cy - 3.62, 6.45), (9.8, 0.22, 0.24), mats["wood_dark"])
    add_rooftop_sign(col, "Sign_Dev", (cx, cy - 3.62, 6.56), 2.3, mats["sign_dev"], mats)
    add_box(col, "Dev_Solar1", (cx - 2.35, cy + 1.92, 7.98), (3.4, 2.6, 0.11), mats["solar"], rot_euler=(0.46, 0.0, 0.0))
    add_box(col, "Dev_Solar2", (cx + 2.25, cy + 1.92, 7.98), (3.4, 2.6, 0.11), mats["solar"], rot_euler=(0.46, 0.0, 0.0))
    add_box(col, "Dev_Chimney", (cx - 4.55, cy + 2.4, 8.4), (0.96, 0.96, 2.5), mats["cliff"])
    add_box(col, "Dev_PorchRoof", (cx - 6.3, cy - 1.5, 3.0), (2.8, 3.6, 0.18), mats["slate"], rot_euler=(0.0, -0.30, 0.0))
    add_box(col, "Dev_SolarPorch", (cx - 6.3, cy - 1.5, 3.18), (2.15, 2.75, 0.10), mats["solar"], rot_euler=(0.0, -0.30, 0.0))
    add_window_frame(col, "Dev_WinLeft1", (cx - 5.02, cy - 0.6, 5.1), (1.7, 1.35), math.pi * 0.5, mats)
    for idx, (iy, iz) in enumerate([(-2.5, 5.2), (-1.7, 6.1), (1.2, 5.6), (2.2, 4.1), (1.6, 2.5)]):
        add_box(col, f"Dev_Ivy{idx}", (cx - 5.05, cy + iy, iz), (0.18, 1.05, 1.15), mats["leaf_mid"])


def build_dev_cottage_interior(col, desks_cfg, crew_furniture, mats):
    cx, cy = -20.8, -2.5
    place_zone_desks(col, desks_cfg, "dev", mats)
    place_crew_furniture(col, crew_furniture, "dev", mats)
    add_box(col, "Dev_Whiteboard1F", (cx + 3.05, cy + 3.42, 2.05), (2.8, 0.11, 1.48), mats["whiteboard"], fit_unit=True)
    add_box(col, "Dev_Whiteboard2F", (cx + 3.4, cy + 3.42, 5.25), (2.4, 0.11, 1.38), mats["whiteboard"], fit_unit=True)
    add_box(col, "Dev_ServerRack", (cx - 4.15, cy + 2.9, 1.56), (0.88, 0.82, 2.2), mats["iron"])
    add_box(col, "Dev_ServerLeds", (cx - 4.15, cy + 2.48, 1.75), (0.64, 0.04, 1.35), mats["code_screen"], fit_unit=True)
    add_box(col, "Dev_ServerConsole1F", (-16.5, -1.9, 1.56), (0.68, 1.45, 2.18), mats["iron"])
    add_box(col, "Dev_ServerConsoleLeds", (-16.86, -1.9, 1.74), (0.04, 1.15, 1.30), mats["code_screen"], fit_unit=True)
    for idx, mx in enumerate((0.65, 2.55, 4.45)):
        add_box(col, f"Dev_GlassMull{idx}", (cx + mx, cy - 3.52, 2.0), (0.10, 0.16, 3.05), mats["glass_frame"])
    add_stair_flight(col, "Dev_Stair1F2F", -24.85, -4.1, -0.7, 0.44, 3.64, 1.05, 8, mats)
    add_box(col, "Dev_Bookcase2F", (cx - 4.25, cy + 2.65, 4.78), (0.56, 1.85, 2.25), mats["wood_mid"])
    for idx, b_mat in enumerate((mats["red_paint"], mats["blue_paint"], mats["green_paint"], mats["bean_yellow"])):
        add_box(col, f"Dev_Books{idx}", (cx - 4.02, cy + 2.0 + idx * 0.38, 5.05), (0.32, 0.28, 0.38), b_mat)
    add_fence_run(col, "Dev_Rail2F", (cx - 4.4, cy - 3.25), (cx + 4.4, cy - 3.25), 3.65, mats, height=0.80)
    add_box(col, "Dev_Lamp2F_L", (cx - 2.1, cy + 0.6, 6.28), (0.26, 0.26, 0.26), mats["bulb_warm"])
    add_box(col, "Dev_Lamp2F_R", (cx + 1.8, cy + 0.6, 6.28), (0.26, 0.26, 0.26), mats["bulb_warm"])
    add_bicycle(col, "Dev_Bike1", (cx - 5.2, cy - 4.6, 0.06), 0.35, mats["green_paint"], mats)
    add_bicycle(col, "Dev_Bike2", (cx - 4.0, cy - 4.7, 0.06), 0.45, mats["red_paint"], mats)
    add_box(col, "Dev_Box1", (cx - 6.3, cy - 2.1, 0.38), (0.76, 0.72, 0.66), mats["wood_light"])
    add_box(col, "Dev_Box2", (cx - 6.1, cy - 1.1, 0.34), (0.62, 0.58, 0.58), mats["wood_mid"])


def build_dev_cottage(desks_cfg, mats, crew_furniture=None):
    col = ensure_collection("Zone_DevCottage")
    build_dev_cottage_shell(col, mats)
    build_dev_cottage_interior(col, desks_cfg, crew_furniture, mats)
    return col


def build_creative_hub(desks_cfg, mats, anim_col, crew_furniture=None):
    col = ensure_collection("Zone_CreativeHub")
    cx, cy = -3.8, 11.2
    add_box(col, "Cre_Deck", (cx, cy, 0.64), (9.6, 7.6, 0.22), mats["wood_deck"])
    for sx in (-4.2, -1.4, 1.4, 4.2):
        for sy in (-3.3, 3.3):
            add_cyl(col, f"Cre_Stilt_{sx:.0f}_{sy:.0f}", (cx + sx, cy + sy, 0.28), 0.16, 0.80, mats["wood_dark"], segments=6)
    add_fence_run(col, "Cre_RailS1", (cx - 4.6, cy - 3.65), (cx - 0.35, cy - 3.65), 0.75, mats, height=0.78)
    add_fence_run(col, "Cre_RailS2", (cx + 1.15, cy - 3.65), (cx + 4.6, cy - 3.65), 0.75, mats, height=0.78)
    add_hinged_door(col, "Door_creative_Pivot", (-3.4, 7.55, 0.74), 1.25, 2.25, mats, is_glass=True)
    add_stair_flight(col, "Cre_Stair1F2F", -7.15, 8.6, 12.2, 0.74, 4.04, 1.05, 8, mats)
    add_fence_run(col, "Cre_RailE", (cx + 4.65, cy - 3.65), (cx + 4.65, cy + 3.65), 0.75, mats, height=0.78)
    add_box(col, "Cre_WallBack", (cx + 0.1, cy + 3.25, 2.38), (8.6, 0.28, 3.25), mats["plaster"])
    add_box(col, "Cre_WallLeft", (cx - 4.15, cy + 0.2, 2.38), (0.28, 6.2, 3.25), mats["plaster"])
    add_box(col, "Cre_GlassSide", (cx + 4.25, cy + 0.5, 2.38), (0.10, 5.4, 3.15), mats["glass"])
    add_box(col, "Cre_Floor2", (cx + 0.1, cy + 0.3, 3.94), (8.7, 6.4, 0.20), mats["wood_floor"])
    add_box(col, "Cre_GlassHouseL", (cx - 1.7, cy + 0.7, 5.52), (4.4, 4.6, 2.95), mats["glass"])
    add_gable_prism(col, "Cre_GlassRoof", (cx - 1.7, cy + 0.7, 7.0), 4.6, 4.8, 1.65, mats["glass"], axis="x")
    for idx in range(4):
        gx = cx - 3.8 + idx * 1.4
        add_box(col, f"Cre_MullionF{idx}", (gx, cy - 1.62, 5.52), (0.10, 0.11, 3.0), mats["glass_frame"])
        add_box(col, f"Cre_MullionB{idx}", (gx, cy + 3.02, 5.52), (0.10, 0.11, 3.0), mats["glass_frame"])
        add_box(col, f"Cre_RoofBarL{idx}", (gx, cy + 0.7, 7.72), (0.09, 4.7, 0.09), mats["glass_frame"])
    add_box(col, "Cre_RidgeBar", (cx - 1.7, cy + 0.7, 8.64), (0.14, 4.85, 0.14), mats["glass_frame"])
    add_box(col, "Cre_GHPlant1", (cx - 2.6, cy + 1.8, 4.5), (0.62, 0.62, 0.76), mats["leaf_mid"])
    add_box(col, "Cre_GHPlant2", (cx - 0.8, cy + 1.9, 4.5), (0.58, 0.58, 0.70), mats["leaf_light"])
    add_box(col, "Cre_SideGreenhouse", (cx - 5.4, cy - 0.1, 2.05), (2.3, 3.5, 2.55), mats["glass"])
    add_box(col, "Cre_SideRoof", (cx - 5.4, cy - 0.1, 3.42), (2.4, 3.6, 0.14), mats["glass_frame"], rot_euler=(0.0, -0.22, 0.0))
    add_box(col, "Cre_TerraceRailF", (cx + 2.25, cy - 2.75, 4.56), (4.1, 0.09, 1.02), mats["glass"])
    add_box(col, "Cre_TerraceRailCap", (cx + 2.25, cy - 2.75, 5.08), (4.15, 0.14, 0.09), mats["wood_dark"])
    add_rooftop_sign(col, "Sign_Creative", (cx + 2.25, cy - 2.75, 5.14), 2.4, mats["sign_creative"], mats)
    place_zone_desks(col, desks_cfg, "creative", mats)
    place_crew_furniture(col, crew_furniture, "creative", mats)
    add_box(col, "Cre_DraftingTbl", (-5.4, 10.8, 1.38), (1.45, 0.86, 0.10), mats["wood_light"], rot_euler=(0.24, 0.0, 0.0))
    add_box(col, "Cre_DraftingLegL", (-6.0, 10.8, 1.04), (0.09, 0.72, 0.62), mats["wood_dark"])
    add_box(col, "Cre_DraftingLegR", (-4.8, 10.8, 1.04), (0.09, 0.72, 0.62), mats["wood_dark"])
    add_box(col, "Cre_Bookcase", (cx - 2.6, cy + 2.92, 1.88), (2.45, 0.52, 2.25), mats["wood_mid"])
    add_box(col, "Cre_CorkArt", (cx + 1.6, cy + 3.06, 2.38), (2.4, 0.09, 1.35), mats["corkboard"], fit_unit=True)
    add_box(col, "Cre_Easel", (-0.15, 10.3, 4.95), (0.14, 1.12, 1.32), mats["whiteboard"], rot_euler=(0.0, -0.14, 0.0), fit_unit=True)
    add_box(col, "Cre_StudyShelf2F", (-2.95, 12.2, 4.95), (0.48, 1.55, 1.75), mats["wood_mid"])
    for idx in range(6):
        frac = idx / 5.0
        fx = (cx + 4.0) * (1 - frac) + (4.2) * frac
        fy = (cy + 2.9) * (1 - frac) + (15.4) * frac
        fz = 6.2 - math.sin(frac * math.pi) * 0.55
        add_box(anim_col, f"V_FairyBulb_Cre{idx}", (fx, fy, fz), (0.16, 0.16, 0.16), mats["bulb_warm"])
    return col


def build_town_hall(desks_cfg, mats, anim_col, crew_furniture=None):
    col = ensure_collection("Zone_TownHall")
    hx, hy = 9.5, 16.4
    add_box(col, "TH_BaseSlab", (hx, hy, 0.25), (11.2, 7.6, 0.46), mats["stone_trim"])
    add_box(col, "TH_WallBack", (hx, hy + 3.55, 3.85), (10.8, 0.38, 6.8), mats["brick"])
    add_box(col, "TH_WallLeft", (hx - 5.22, hy, 3.85), (0.38, 7.3, 6.8), mats["brick"])
    add_box(col, "TH_WallFrontL", (hx - 2.9, hy - 3.55, 3.85), (4.8, 0.38, 6.8), mats["brick"])
    add_box(col, "TH_Glass1F", (hx + 2.35, hy - 3.48, 2.05), (5.5, 0.10, 3.2), mats["glass"])
    add_box(col, "TH_GlassSide1F", (hx + 5.18, hy - 0.1, 2.05), (0.10, 6.8, 3.2), mats["glass"])
    add_box(col, "TH_Floor1", (hx, hy, 0.48), (10.6, 7.1, 0.08), mats["wood_floor"])
    add_box(col, "TH_Floor2", (hx, hy, 3.74), (10.6, 7.1, 0.24), mats["wood_floor"])
    add_box(col, "TH_BalconyRailF", (hx + 2.35, hy - 3.48, 4.38), (5.55, 0.09, 1.02), mats["glass"])
    add_box(col, "TH_BalconyRailR", (hx + 5.18, hy - 0.1, 4.38), (0.09, 6.8, 1.02), mats["glass"])
    add_box(col, "TH_RoofDeck", (hx, hy, 7.22), (11.2, 7.7, 0.30), mats["stone_trim"])
    add_box(col, "TH_PorticoRoof", (hx - 2.9, hy - 4.4, 3.25), (3.1, 1.7, 0.24), mats["stone_trim"])
    add_gable_prism(col, "TH_PorticoPed", (hx - 2.9, hy - 4.4, 3.38), 3.2, 1.75, 0.92, mats["stone_trim"], axis="x")
    for side, ox in (("L", -1.2), ("R", 1.2)):
        add_cyl(col, f"TH_Col{side}", (hx - 2.9 + ox, hy - 5.0, 1.78), 0.17, 2.92, mats["plaster"], segments=8)
    add_box(col, "TH_PorticoStep1", (hx - 2.9, hy - 4.75, 0.14), (2.75, 0.65, 0.24), mats["stone_trim"])
    add_box(col, "TH_PorticoStep2", (hx - 2.9, hy - 4.25, 0.28), (2.75, 0.65, 0.28), mats["stone_trim"])
    add_hinged_door(col, "Door_townhall_Pivot", (6.6, 12.64, 0.52), 1.42, 2.35, mats, is_glass=False)
    add_stair_flight(col, "TH_Stair1F2F", 5.6, 14.3, 17.7, 0.52, 3.86, 1.05, 8, mats)
    add_stair_flight(col, "TH_Stair2FRoof", 13.9, 18.6, 15.0, 3.86, 7.36, 1.0, 8, mats)
    add_gable_prism(col, "TH_RoofL", (hx - 2.8, hy, 7.36), 5.4, 7.8, 2.55, mats["slate"], axis="x")
    tx, ty = hx - 2.8, hy - 0.8
    add_box(col, "TH_ClockTower", (tx, ty, 10.2), (2.5, 2.5, 2.85), mats["brick"])
    add_box(col, "TH_ClockCornice", (tx, ty, 11.65), (2.8, 2.8, 0.24), mats["stone_trim"])
    add_cone(col, "TH_ClockSpire", (tx, ty, 12.9), (1.78), 0.09, 2.25, mats["slate"], segments=4, rot_euler=(0.0, 0.0, math.pi * 0.25))
    add_cyl(col, "TH_SpireTip", (tx, ty, 14.45), 0.06, 1.15, mats["iron"], segments=6)
    add_box(col, "TH_ClockDialF", (tx, ty - 1.28, 10.45), (1.42, 0.07, 1.42), mats["clock_face"], fit_unit=True)
    add_box(col, "TH_ClockDialR", (tx + 1.28, ty, 10.45), (0.07, 1.42, 1.42), mats["clock_face"], fit_unit=True)
    add_box(anim_col, "V_ClockMin", (tx, ty - 1.34, 10.45), (0.08, 0.05, 0.54), mats["iron"])
    add_box(col, "TH_ObsBase", (hx + 2.1, hy + 1.45, 8.05), (2.5, 2.5, 1.38), mats["metal_silver"])
    add_dome(col, "TH_ObsDome", (hx + 2.1, hy + 1.45, 8.74), 1.32, mats["metal_silver"])
    add_box(col, "TH_ObsSlit", (hx + 2.1, hy + 0.45, 9.42), (0.42, 1.12, 0.88), mats["iron"])
    add_cyl(col, "TH_TeleTripod", (hx + 4.1, hy - 1.8, 8.05), 0.10, 1.42, mats["iron"], segments=6)
    add_cyl(col, "TH_Telescope", (hx + 4.1, hy - 1.8, 8.85), 0.16, 1.48, mats["brass"], segments=10, rot_euler=(0.65, 0.0, -0.5))
    add_picnic_table(col, "TH_RoofTable", (hx + 1.6, hy - 1.9, 7.36), 0.0, mats, with_umbrella=False)
    add_fence_run(col, "TH_RoofRailF", (hx + 0.1, hy - 3.65), (hx + 5.3, hy - 3.65), 7.36, mats, height=0.80)
    add_rooftop_sign(col, "Sign_TownHall", (hx + 2.7, hy - 3.65, 8.18), 2.4, mats["sign_townhall"], mats)
    add_fence_run(col, "TH_RoofRailR", (hx + 5.3, hy - 3.65), (hx + 5.3, hy + 3.65), 7.36, mats, height=0.80)
    place_zone_desks(col, desks_cfg, "townhall", mats)
    place_crew_furniture(col, crew_furniture, "townhall", mats)
    add_box(col, "TH_StrategyBoard1F", (14.15, 17.4, 1.92), (0.11, 2.1, 1.38), mats["whiteboard"], fit_unit=True)
    add_box(col, "TH_MeetTable", (10.8, 14.6, 4.54), (2.8, 1.26, 0.12), mats["wood_mid"])
    add_box(col, "TH_MeetTableLeg", (10.8, 14.6, 4.16), (1.9, 0.72, 0.66), mats["wood_dark"])
    add_box(col, "TH_MeetLaptop1", (10.8, 14.42, 4.64), (0.42, 0.28, 0.03), mats["iron"])
    add_box(col, "TH_MeetScreen1", (10.8, 14.56, 4.78), (0.40, 0.03, 0.26), mats["code_screen"], rot_euler=(0.2, 0.0, 0.0), fit_unit=True)
    add_box(col, "TH_Whiteboard2F", (hx + 2.6, hy + 3.28, 5.45), (3.1, 0.11, 1.62), mats["whiteboard"], fit_unit=True)
    add_box(col, "TH_Cork2F", (hx - 2.3, hy + 3.28, 5.45), (2.1, 0.11, 1.28), mats["corkboard"], fit_unit=True)
    add_window_frame(col, "TH_FrontWin1", (hx - 4.0, hy - 3.76, 5.3), (1.28, 1.48), 0.0, mats)
    add_window_frame(col, "TH_FrontWin2", (hx - 1.8, hy - 3.76, 5.3), (1.28, 1.48), 0.0, mats)
    add_box(col, "TH_CorniceBand", (hx - 2.9, hy - 3.76, 3.74), (4.95, 0.22, 0.28), mats["stone_trim"])
    add_box(col, "TH_GlassMull1F", (hx + 2.35, hy - 3.48, 2.05), (0.11, 0.16, 3.25), mats["glass_frame"])
    add_box(col, "TH_GlassMullR", (hx + 5.18, hy - 0.1, 2.05), (0.16, 0.11, 3.25), mats["glass_frame"])
    return col
