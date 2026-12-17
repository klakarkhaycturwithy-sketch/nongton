import math
import os
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector


def hex_rgba(hex_code, alpha=1.0):
    clean = hex_code.lstrip("#")
    r_val = int(clean[0:2], 16) / 255.0
    g_val = int(clean[2:4], 16) / 255.0
    b_val = int(clean[4:6], 16) / 255.0
    return (r_val ** 2.2, g_val ** 2.2, b_val ** 2.2, alpha)


def ensure_collection(col_name, parent=None):
    existing = bpy.data.collections.get(col_name)
    if existing:
        return existing
    new_col = bpy.data.collections.new(col_name)
    host = parent if parent else bpy.context.scene.collection
    host.children.link(new_col)
    return new_col


def make_material(mat_name, color_hex=None, tex_path=None, roughness=0.78, metallic=0.0, alpha=1.0, emit_hex=None, emit_strength=0.0, uv_scale=1.0):
    cached = bpy.data.materials.get(mat_name)
    if cached:
        return cached
    mat = bpy.data.materials.new(mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 0.99:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    if tex_path and os.path.exists(tex_path):
        tex_node = nodes.new("ShaderNodeTexImage")
        tex_node.interpolation = "Closest"
        tex_node.image = bpy.data.images.load(tex_path, check_existing=True)
        if abs(uv_scale - 1.0) > 0.01:
            coord = nodes.new("ShaderNodeTexCoord")
            mapping = nodes.new("ShaderNodeMapping")
            mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
            links.new(coord.outputs["UV"], mapping.inputs["Vector"])
            links.new(mapping.outputs["Vector"], tex_node.inputs["Vector"])
        links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    elif color_hex:
        rgba = hex_rgba(color_hex, alpha)
        bsdf.inputs["Base Color"].default_value = (rgba[0], rgba[1], rgba[2], 1.0)
        mat.diffuse_color = rgba
    if emit_hex and emit_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = hex_rgba(emit_hex, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return mat


def project_face_uv_coords(face):
    norm = face.normal
    ax, ay, az = abs(norm.x), abs(norm.y), abs(norm.z)
    if az >= ax and az >= ay:
        return [(loop.vert.co.x, loop.vert.co.y) for loop in face.loops]
    if ax >= ay:
        return [(loop.vert.co.y, loop.vert.co.z) for loop in face.loops]
    return [(loop.vert.co.x, loop.vert.co.z) for loop in face.loops]


def assign_unit_uvs(face, uv_layer, coords):
    us = [pt[0] for pt in coords]
    vs = [pt[1] for pt in coords]
    u_min, u_span = min(us), max(1e-4, max(us) - min(us))
    v_min, v_span = min(vs), max(1e-4, max(vs) - min(vs))
    for loop, (u_val, v_val) in zip(face.loops, coords):
        loop[uv_layer].uv = ((u_val - u_min) / u_span, (v_val - v_min) / v_span)


def apply_box_uvs(bm, scale=0.45, fit_unit=False):
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        coords = project_face_uv_coords(face)
        if fit_unit and coords:
            assign_unit_uvs(face, uv_layer, coords)
            continue
        for loop, (u_val, v_val) in zip(face.loops, coords):
            loop[uv_layer].uv = (u_val * scale, v_val * scale)


def link_mesh_object(col, mesh_name, bm, mat, location=(0, 0, 0), rotation=(0, 0, 0), uv_scale=0.45, parent=None, fit_unit=False):
    apply_box_uvs(bm, uv_scale, fit_unit=fit_unit)
    mesh = bpy.data.meshes.new(mesh_name)
    bm.to_mesh(mesh)
    bm.free()
    mesh_obj = bpy.data.objects.new(mesh_name, mesh)
    mesh_obj.location = location
    mesh_obj.rotation_euler = rotation
    if mat:
        mesh_obj.data.materials.append(mat)
    col.objects.link(mesh_obj)
    if parent:
        mesh_obj.parent = parent
    return mesh_obj


def add_box(col, box_name, center, size, mat, rot_z=0.0, rot_euler=None, uv_scale=0.45, parent=None, fit_unit=False):
    bm = bmesh.new()
    sx, sy, sz = size
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sy, sz, 1.0)))
    rotation = rot_euler if rot_euler else (0.0, 0.0, rot_z)
    return link_mesh_object(col, box_name, bm, mat, center, rotation, uv_scale, parent, fit_unit=fit_unit)


def add_cyl(col, cyl_name, center, radius, height, mat, segments=12, rot_euler=(0.0, 0.0, 0.0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=height
    )
    return link_mesh_object(col, cyl_name, bm, mat, center, rot_euler, 0.5, parent)


def add_cone(col, cone_name, center, r_bottom, r_top, height, mat, segments=10, rot_euler=(0.0, 0.0, 0.0), parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r_bottom,
        radius2=r_top,
        depth=height
    )
    return link_mesh_object(col, cone_name, bm, mat, center, rot_euler, 0.5, parent)


def add_dome(col, dome_name, center, radius, mat, segments=14, rings=7, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=rings * 2, radius=radius)
    lower_verts = [vert for vert in bm.verts if vert.co.z < -0.02]
    if lower_verts:
        bmesh.ops.delete(bm, geom=lower_verts, context="VERTS")
    return link_mesh_object(col, dome_name, bm, mat, center, (0.0, 0.0, 0.0), 0.4, parent)


def add_gable_prism(col, prism_name, center, width_x, depth_y, height_z, mat, axis="x", rot_z=0.0):
    bm = bmesh.new()
    hx = width_x * 0.5
    hy = depth_y * 0.5
    if axis == "x":
        coords = [
            (-hx, -hy, 0), (hx, -hy, 0), (0, -hy, height_z),
            (-hx, hy, 0), (hx, hy, 0), (0, hy, height_z)
        ]
    else:
        coords = [
            (-hx, -hy, 0), (-hx, hy, 0), (-hx, 0, height_z),
            (hx, -hy, 0), (hx, hy, 0), (hx, 0, height_z)
        ]
    verts = [bm.verts.new(pt) for pt in coords]
    bm.faces.new((verts[0], verts[1], verts[2]))
    bm.faces.new((verts[5], verts[4], verts[3]))
    bm.faces.new((verts[0], verts[3], verts[4], verts[1]))
    bm.faces.new((verts[1], verts[4], verts[5], verts[2]))
    bm.faces.new((verts[2], verts[5], verts[3], verts[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link_mesh_object(col, prism_name, bm, mat, center, (0.0, 0.0, rot_z), 0.4)


def add_tree(col, tree_name, base_pos, scale, mats, anim_col=None):
    bx, by, bz = base_pos
    add_cyl(col, f"{tree_name}_Trunk", (bx, by, bz + 0.95 * scale), 0.22 * scale, 1.9 * scale, mats["trunk"], segments=8)
    add_cyl(col, f"{tree_name}_Root", (bx, by, bz + 0.14 * scale), 0.34 * scale, 0.28 * scale, mats["trunk"], segments=6)
    canopy_host = anim_col if anim_col else col
    puffs = [
        (0.0, 0.0, 2.25, 1.48, 1.48, 1.18, "leaf_mid"),
        (0.62, 0.34, 1.95, 1.02, 0.98, 0.88, "leaf_light"),
        (-0.58, -0.28, 1.92, 1.04, 0.96, 0.88, "leaf_dark"),
        (0.18, -0.52, 2.55, 0.95, 0.92, 0.78, "leaf_light"),
        (-0.32, 0.48, 2.42, 0.92, 0.90, 0.80, "leaf_mid"),
        (0.05, 0.08, 2.92, 0.76, 0.76, 0.58, "leaf_light")
    ]
    for idx, (ox, oy, oz, sx, sy, sz, mat_key) in enumerate(puffs):
        add_box(
            canopy_host,
            f"V_TreeCanopy_{tree_name}_{idx}",
            (bx + ox * scale, by + oy * scale, bz + oz * scale),
            (sx * scale, sy * scale, sz * scale),
            mats[mat_key]
        )


def add_bush(col, bush_name, base_pos, scale, mats, flower_hex=None):
    bx, by, bz = base_pos
    add_box(col, f"{bush_name}_A", (bx, by, bz + 0.28 * scale), (0.85 * scale, 0.78 * scale, 0.56 * scale), mats["leaf_dark"])
    add_box(col, f"{bush_name}_B", (bx + 0.22 * scale, by - 0.14 * scale, bz + 0.36 * scale), (0.55 * scale, 0.52 * scale, 0.45 * scale), mats["leaf_light"])
    if flower_hex:
        fl_mat = make_material(f"Flower_{flower_hex}", color_hex=flower_hex, roughness=0.7)
        for idx, (fx, fy) in enumerate([(-0.18, 0.14), (0.16, -0.1), (0.04, 0.2)]):
            add_box(col, f"{bush_name}_Fl{idx}", (bx + fx * scale, by + fy * scale, bz + 0.58 * scale), (0.14 * scale, 0.14 * scale, 0.12 * scale), fl_mat)


def add_lamppost(col, lamp_name, base_pos, mats, anim_col=None):
    lx, ly, lz = base_pos
    add_cyl(col, f"{lamp_name}_Base", (lx, ly, lz + 0.16), 0.14, 0.32, mats["iron"], segments=8)
    add_cyl(col, f"{lamp_name}_Pole", (lx, ly, lz + 1.45), 0.06, 2.4, mats["iron"], segments=8)
    add_box(col, f"{lamp_name}_Cap", (lx, ly, lz + 2.86), (0.34, 0.34, 0.12), mats["iron"])
    bulb_host = anim_col if anim_col else col
    add_box(bulb_host, f"V_LampBulb_{lamp_name}", (lx, ly, lz + 2.66), (0.24, 0.24, 0.28), mats["bulb_warm"])


def add_fence_run(col, fence_name, start_xy, end_xy, z_base, mats, post_step=1.15, height=0.68):
    x1, y1 = start_xy
    x2, y2 = end_xy
    length = math.hypot(x2 - x1, y2 - y1)
    if length < 0.2:
        return
    angle = math.atan2(y2 - y1, x2 - x1)
    steps = max(2, int(round(length / post_step)) + 1)
    for idx in range(steps):
        frac = idx / (steps - 1)
        px = x1 + (x2 - x1) * frac
        py = y1 + (y2 - y1) * frac
        add_box(col, f"{fence_name}_P{idx}", (px, py, z_base + height * 0.5), (0.11, 0.11, height), mats["wood_mid"], rot_z=angle)
    mid_x = (x1 + x2) * 0.5
    mid_y = (y1 + y2) * 0.5
    add_box(col, f"{fence_name}_R1", (mid_x, mid_y, z_base + height * 0.34), (length, 0.06, 0.09), mats["wood_light"], rot_z=angle)
    add_box(col, f"{fence_name}_R2", (mid_x, mid_y, z_base + height * 0.74), (length, 0.06, 0.09), mats["wood_light"], rot_z=angle)


def add_bicycle(col, bike_name, base_pos, rot_z, frame_mat, mats):
    bx, by, bz = base_pos
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    for tag, offset_x in (("F", 0.36), ("B", -0.36)):
        wx = bx + offset_x * c_val
        wy = by + offset_x * s_val
        add_cyl(col, f"{bike_name}_W{tag}", (wx, wy, bz + 0.26), 0.26, 0.08, mats["iron"], segments=10, rot_euler=(math.pi * 0.5, 0.0, rot_z))
    add_box(col, f"{bike_name}_Frame", (bx, by, bz + 0.44), (0.68, 0.06, 0.07), frame_mat, rot_z=rot_z)
    add_box(col, f"{bike_name}_Seat", (bx - 0.16 * c_val, by - 0.16 * s_val, bz + 0.62), (0.18, 0.12, 0.06), mats["wood_dark"], rot_z=rot_z)
    add_box(col, f"{bike_name}_Bar", (bx + 0.28 * c_val, by + 0.28 * s_val, bz + 0.72), (0.06, 0.34, 0.06), mats["metal_silver"], rot_z=rot_z)


def add_desk_pc(col, desk_name, base_pos, rot_z, mats, dual_monitor=True):
    dx, dy, dz = base_pos
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    add_box(col, f"{desk_name}_Top", (dx, dy, dz + 0.74), (1.42, 0.72, 0.08), mats["wood_light"], rot_z=rot_z)
    for tag, lx, ly in (("FL", -0.62, -0.28), ("FR", 0.62, -0.28), ("BL", -0.62, 0.28), ("BR", 0.62, 0.28)):
        wx = dx + lx * c_val - ly * s_val
        wy = dy + lx * s_val + ly * c_val
        add_box(col, f"{desk_name}_L{tag}", (wx, wy, dz + 0.36), (0.07, 0.07, 0.72), mats["iron"], rot_z=rot_z)
    offsets = (-0.30, 0.30) if dual_monitor else (0.0,)
    for idx, mx_off in enumerate(offsets):
        my_off = 0.16
        wx = dx + mx_off * c_val - my_off * s_val
        wy = dy + mx_off * s_val + my_off * c_val
        add_box(col, f"{desk_name}_Mon{idx}", (wx, wy, dz + 1.05), (0.52, 0.06, 0.34), mats["iron"], rot_z=rot_z)
        sx = dx + mx_off * c_val - (my_off - 0.035) * s_val
        sy = dy + mx_off * s_val + (my_off - 0.035) * c_val
        add_box(col, f"{desk_name}_Scr{idx}", (sx, sy, dz + 1.05), (0.46, 0.02, 0.28), mats["code_screen"], rot_z=rot_z, fit_unit=True)
    kx = dx - (-0.14) * s_val
    ky = dy + (-0.14) * c_val
    add_box(col, f"{desk_name}_Kb", (kx, ky, dz + 0.79), (0.46, 0.16, 0.03), mats["iron"], rot_z=rot_z)
    cx = dx - (-0.56) * s_val
    cy = dy + (-0.56) * c_val
    add_box(col, f"{desk_name}_ChSeat", (cx, cy, dz + 0.45), (0.46, 0.44, 0.08), mats["chair_dark"], rot_z=rot_z)
    add_box(col, f"{desk_name}_ChBack", (cx - (-0.2) * s_val, cy + (-0.2) * c_val, dz + 0.76), (0.44, 0.07, 0.56), mats["chair_dark"], rot_z=rot_z)
    add_cyl(col, f"{desk_name}_ChPed", (cx, cy, dz + 0.22), 0.05, 0.44, mats["iron"], segments=6)


def add_audio_console(col, console_name, base_pos, mats):
    cx, cy, cz = base_pos
    add_box(col, f"{console_name}_Base", (cx, cy, cz + 0.46), (1.36, 0.68, 0.92), mats["wood_dark"])
    add_box(col, f"{console_name}_Deck", (cx, cy - 0.04, cz + 0.94), (1.28, 0.56, 0.08), mats["iron"], rot_euler=(0.14, 0.0, 0.0))
    for idx, fx in enumerate((-0.42, -0.22, -0.02, 0.18, 0.38)):
        add_box(col, f"{console_name}_Fader{idx}", (cx + fx, cy - 0.12, cz + 1.00), (0.05, 0.22, 0.05), mats["metal_silver"])
    add_box(col, f"{console_name}_Meter", (cx, cy + 0.14, cz + 1.16), (0.64, 0.05, 0.26), mats["code_screen"], fit_unit=True)
    for tag, sx in (("L", -0.54), ("R", 0.54)):
        add_box(col, f"{console_name}_Spk{tag}", (cx + sx, cy + 0.16, cz + 1.18), (0.24, 0.22, 0.34), mats["iron"])
        add_cyl(col, f"{console_name}_Woofer{tag}", (cx + sx, cy + 0.04, cz + 1.14), 0.07, 0.03, mats["brass"], segments=8, rot_euler=(math.pi * 0.5, 0.0, 0.0))


def add_meeting_chair(col, chair_name, base_pos, mats):
    cx, cy, cz = base_pos
    add_box(col, f"{chair_name}_Seat", (cx, cy, cz + 0.45), (0.46, 0.44, 0.08), mats["chair_dark"])
    add_box(col, f"{chair_name}_Back", (cx, cy - 0.20, cz + 0.76), (0.44, 0.07, 0.56), mats["chair_dark"])
    add_cyl(col, f"{chair_name}_Ped", (cx, cy, cz + 0.22), 0.05, 0.44, mats["iron"], segments=6)


def add_picnic_table(col, tbl_name, base_pos, rot_z, mats, with_umbrella=False):
    tx, ty, tz = base_pos
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    add_box(col, f"{tbl_name}_Top", (tx, ty, tz + 0.74), (1.55, 0.78, 0.09), mats["wood_mid"], rot_z=rot_z)
    for tag, off_y in (("B1", -0.68), ("B2", 0.68)):
        bx = tx - off_y * s_val
        by = ty + off_y * c_val
        add_box(col, f"{tbl_name}_{tag}", (bx, by, tz + 0.44), (1.55, 0.30, 0.07), mats["wood_light"], rot_z=rot_z)
    for tag, off_x in (("L1", -0.52), ("L2", 0.52)):
        lx = tx + off_x * c_val
        ly = ty + off_x * s_val
        add_box(col, f"{tbl_name}_{tag}", (lx, ly, tz + 0.36), (0.10, 1.32, 0.72), mats["wood_dark"], rot_z=rot_z)
    if with_umbrella:
        add_cyl(col, f"{tbl_name}_Pole", (tx, ty, tz + 1.45), 0.04, 2.2, mats["wood_dark"], segments=6)
        add_cone(col, f"{tbl_name}_Umb", (tx, ty, tz + 2.42), 1.18, 0.10, 0.45, mats["cream_awning"], segments=8)


def add_beanbag(col, bag_name, base_pos, mat):
    bx, by, bz = base_pos
    add_cyl(col, f"{bag_name}_Base", (bx, by, bz + 0.22), 0.46, 0.42, mat, segments=10)
    add_box(col, f"{bag_name}_Top", (bx - 0.08, by + 0.06, bz + 0.46), (0.56, 0.52, 0.28), mat)


def add_window_frame(col, win_name, center, size_wh, rot_z, mats):
    wx, wy, wz = center
    width, height = size_wh
    add_box(col, f"{win_name}_Glass", (wx, wy, wz), (width - 0.14, 0.06, height - 0.14), mats["glass"], rot_z=rot_z)
    add_box(col, f"{win_name}_Top", (wx, wy, wz + height * 0.5), (width, 0.16, 0.10), mats["wood_dark"], rot_z=rot_z)
    add_box(col, f"{win_name}_Bot", (wx, wy, wz - height * 0.5), (width + 0.12, 0.22, 0.12), mats["stone_trim"], rot_z=rot_z)
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    for tag, off_x in (("L", -width * 0.5), ("M", 0.0), ("R", width * 0.5)):
        px = wx + off_x * c_val
        py = wy + off_x * s_val
        add_box(col, f"{win_name}_{tag}", (px, py, wz), (0.09, 0.14, height), mats["wood_dark"], rot_z=rot_z)


def add_hinged_door(col, pivot_name, center, width, height, mats, is_glass=False):
    dx, dy, dz = center
    add_box(col, f"{pivot_name}_JambL", (dx - width * 0.5 - 0.06, dy, dz + height * 0.5), (0.12, 0.22, height + 0.12), mats["wood_dark"])
    add_box(col, f"{pivot_name}_JambR", (dx + width * 0.5 + 0.06, dy, dz + height * 0.5), (0.12, 0.22, height + 0.12), mats["wood_dark"])
    add_box(col, f"{pivot_name}_Header", (dx, dy, dz + height + 0.08), (width + 0.24, 0.24, 0.14), mats["wood_dark"])

    pivot = bpy.data.objects.new(pivot_name, None)
    pivot.location = (dx - width * 0.5, dy, dz)
    col.objects.link(pivot)

    if is_glass:
        add_box(col, f"{pivot_name}_FrameB", (width * 0.5, 0.0, 0.14), (width, 0.10, 0.28), mats["wood_mid"], parent=pivot)
        add_box(col, f"{pivot_name}_FrameT", (width * 0.5, 0.0, height - 0.10), (width, 0.10, 0.20), mats["wood_mid"], parent=pivot)
        add_box(col, f"{pivot_name}_StileL", (0.08, 0.0, height * 0.5), (0.14, 0.10, height), mats["wood_mid"], parent=pivot)
        add_box(col, f"{pivot_name}_StileR", (width - 0.08, 0.0, height * 0.5), (0.14, 0.10, height), mats["wood_mid"], parent=pivot)
        add_box(col, f"{pivot_name}_Pane", (width * 0.5, 0.0, height * 0.52), (width - 0.28, 0.05, height - 0.48), mats["glass"], parent=pivot)
    else:
        add_box(col, f"{pivot_name}_Panel", (width * 0.5, 0.0, height * 0.5), (width - 0.04, 0.11, height - 0.04), mats["wood_mid"], parent=pivot)
        add_box(col, f"{pivot_name}_Trim", (width * 0.5, -0.05, height * 0.5), (width - 0.26, 0.04, height - 0.32), mats["wood_dark"], parent=pivot)
    add_box(col, f"{pivot_name}_KnobF", (width - 0.18, -0.09, height * 0.45), (0.09, 0.09, 0.09), mats["brass"], parent=pivot)
    add_box(col, f"{pivot_name}_KnobB", (width - 0.18, 0.09, height * 0.45), (0.09, 0.09, 0.09), mats["brass"], parent=pivot)
    return pivot


def add_stair_flight(col, stair_name, x_pos, y_start, y_end, z_start, z_end, width, steps, mats):
    dy_step = (y_end - y_start) / steps
    dz_step = (z_end - z_start) / steps
    for idx in range(steps):
        sy = y_start + (idx + 0.5) * dy_step
        sz = z_start + (idx + 0.5) * dz_step
        add_box(col, f"{stair_name}_Step{idx}", (x_pos, sy, sz), (width, abs(dy_step) + 0.08, 0.14), mats["wood_mid"])
    mid_y = (y_start + y_end) * 0.5
    mid_z = (z_start + z_end) * 0.5 + 0.85
    slope_len = math.hypot(y_end - y_start, z_end - z_start)
    pitch = math.atan2(z_end - z_start, y_end - y_start)
    add_box(col, f"{stair_name}_Rail", (x_pos + width * 0.48, mid_y, mid_z), (0.09, slope_len, 0.09), mats["wood_dark"], rot_euler=(pitch, 0.0, 0.0))
    add_box(col, f"{stair_name}_PostB", (x_pos + width * 0.48, y_start, z_start + 0.45), (0.10, 0.10, 0.90), mats["wood_dark"])
    add_box(col, f"{stair_name}_PostT", (x_pos + width * 0.48, y_end, z_end + 0.45), (0.10, 0.10, 0.90), mats["wood_dark"])


def add_bridge_posts(col, br_name, idx, px, py, z_top, width, rot_z, mats):
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    for side, sy_off in (("L", -width * 0.46), ("R", width * 0.46)):
        rx = px - sy_off * s_val
        ry = py + sy_off * c_val
        add_box(col, f"{br_name}_Post{idx}{side}", (rx, ry, z_top), (0.10, 0.10, 0.78), mats["wood_dark"], rot_z=rot_z)


def add_bridge_rails(col, br_name, center, length, width, rot_z, mats):
    bx, by, bz = center
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    for side, sy_off in (("RailL", -width * 0.46), ("RailR", width * 0.46)):
        for seg in range(4):
            fm = ((seg + 0.5) / 4.0) - 0.5
            along = fm * length
            arch_z = math.cos(fm * math.pi) * 0.46 + 0.78
            slope = -math.sin(fm * math.pi) * 0.32
            rx = bx + along * c_val - sy_off * s_val
            ry = by + along * s_val + sy_off * c_val
            add_box(col, f"{br_name}_{side}{seg}", (rx, ry, bz + arch_z), (length * 0.27, 0.08, 0.08), mats["wood_mid"], rot_euler=(0.0, slope, rot_z))


def add_arch_bridge(col, br_name, center, length, width, rot_z, mats):
    bx, by, bz = center
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    planks = 9
    for idx in range(planks):
        frac = (idx / (planks - 1)) - 0.5
        along = frac * length
        arch_z = math.cos(frac * math.pi) * 0.46
        slope = -math.sin(frac * math.pi) * 0.34
        px = bx + along * c_val
        py = by + along * s_val
        add_box(
            col,
            f"{br_name}_Plank{idx}",
            (px, py, bz + arch_z),
            (length / planks + 0.06, width, 0.12),
            mats["wood_deck"],
            rot_euler=(0.0, slope, rot_z)
        )
        if idx % 2 == 0:
            add_bridge_posts(col, br_name, idx, px, py, bz + arch_z + 0.42, width, rot_z, mats)
    add_bridge_rails(col, br_name, center, length, width, rot_z, mats)


def add_rooftop_sign(col, sign_name, base_pos, width, sign_mat, mats):
    sx, sy, sz = base_pos
    add_box(col, f"{sign_name}_PostL", (sx - width * 0.36, sy, sz + 0.32), (0.10, 0.10, 0.64), mats["wood_dark"])
    add_box(col, f"{sign_name}_PostR", (sx + width * 0.36, sy, sz + 0.32), (0.10, 0.10, 0.64), mats["wood_dark"])
    add_box(col, f"{sign_name}_Frame", (sx, sy, sz + 0.78), (width + 0.16, 0.14, 0.78), mats["wood_dark"])
    add_box(col, f"{sign_name}_Face", (sx, sy - 0.08, sz + 0.78), (width, 0.03, 0.64), sign_mat, fit_unit=True)


def add_creek_rowboat(col, base_pos, rot_z, mats):
    bx, by, bz = base_pos
    c_val = math.cos(rot_z)
    s_val = math.sin(rot_z)
    add_box(col, "Boat_Hull", (bx, by, bz), (1.05, 2.25, 0.28), mats["wood_mid"], rot_z=rot_z)
    add_box(col, "Boat_Floor", (bx, by, bz + 0.10), (0.82, 1.85, 0.06), mats["wood_light"], rot_z=rot_z)
    add_box(col, "Boat_Seat", (bx, by, bz + 0.22), (0.88, 0.32, 0.06), mats["wood_dark"], rot_z=rot_z)
    for tag, ox in (("L", -0.58), ("R", 0.58)):
        wx = bx + ox * c_val
        wy = by + ox * s_val
        add_box(col, f"Boat_Oar{tag}", (wx, wy, bz + 0.24), (0.07, 1.45, 0.05), mats["wood_light"], rot_euler=(0.0, 0.0, rot_z + (0.18 if tag == "L" else -0.18)))


def add_flower_planter(col, planter_name, base_pos, flower_hex, mats):
    px, py, pz = base_pos
    add_box(col, f"{planter_name}_Box", (px, py, pz + 0.18), (1.35, 0.62, 0.34), mats["wood_mid"])
    add_box(col, f"{planter_name}_Soil", (px, py, pz + 0.33), (1.20, 0.48, 0.08), mats["garden_soil"])
    fl_mat = make_material(f"PlanterFl_{flower_hex}", color_hex=flower_hex, roughness=0.72)
    for idx, ox in enumerate((-0.40, 0.0, 0.40)):
        add_box(col, f"{planter_name}_Stem{idx}", (px + ox, py, pz + 0.46), (0.24, 0.24, 0.22), mats["leaf_mid"])
        add_box(col, f"{planter_name}_Bloom{idx}", (px + ox, py, pz + 0.60), (0.16, 0.16, 0.14), fl_mat)


def build_material_palette(tex_dir):
    t_path = lambda fname: os.path.join(tex_dir, fname)
    return {
        "grass": make_material("V_Grass", tex_path=t_path("grass_meadow.png"), roughness=0.9, uv_scale=0.32),
        "cobble": make_material("V_Cobble", tex_path=t_path("cobblestone.png"), roughness=0.88, uv_scale=0.38),
        "cliff": make_material("V_Cliff", tex_path=t_path("cliff_stone.png"), roughness=0.92, uv_scale=0.36),
        "soil": make_material("V_Soil", tex_path=t_path("soil_strata.png"), roughness=0.95, uv_scale=0.36),
        "water": make_material("V_Water", tex_path=t_path("creek_water.png"), roughness=0.18, alpha=0.88, uv_scale=0.35),
        "foam": make_material("V_Foam", color_hex="#EBF9FD", roughness=0.3, alpha=0.82),
        "brick": make_material("V_Brick", tex_path=t_path("brick.png"), roughness=0.86, uv_scale=0.45),
        "slate": make_material("V_Slate", tex_path=t_path("slate_roof.png"), roughness=0.82, uv_scale=0.42),
        "solar": make_material("V_Solar", tex_path=t_path("solar_panel.png"), roughness=0.32, metallic=0.25, uv_scale=0.75),
        "wood_floor": make_material("V_WoodFloor", tex_path=t_path("wood_floor.png"), roughness=0.78, uv_scale=0.42),
        "wood_deck": make_material("V_WoodDeck", tex_path=t_path("timber_deck.png"), roughness=0.82, uv_scale=0.42),
        "wood_light": make_material("V_WoodLight", color_hex="#D6A672", roughness=0.78),
        "wood_mid": make_material("V_WoodMid", color_hex="#A77042", roughness=0.8),
        "wood_dark": make_material("V_WoodDark", color_hex="#5E3C23", roughness=0.82),
        "plaster": make_material("V_Plaster", color_hex="#EFE7D8", roughness=0.88),
        "stone_trim": make_material("V_StoneTrim", color_hex="#D8CFC0", roughness=0.85),
        "concrete": make_material("V_Concrete", tex_path=t_path("concrete_floor.png"), roughness=0.88, uv_scale=0.4),
        "garden_soil": make_material("V_GardenSoil", tex_path=t_path("garden_soil.png"), roughness=0.95, uv_scale=0.5),
        "iron": make_material("V_Iron", color_hex="#333B46", roughness=0.48, metallic=0.65),
        "metal_silver": make_material("V_MetalSilver", color_hex="#C6CFD8", roughness=0.35, metallic=0.72),
        "brass": make_material("V_Brass", color_hex="#D5A645", roughness=0.36, metallic=0.75),
        "glass": make_material("V_Glass", color_hex="#C6ECF8", roughness=0.08, alpha=0.22),
        "glass_frame": make_material("V_GlassFrame", color_hex="#3E4956", roughness=0.45, metallic=0.55),
        "trunk": make_material("V_Trunk", color_hex="#6D4A2E", roughness=0.9),
        "leaf_dark": make_material("V_LeafDark", color_hex="#557B3E", roughness=0.88),
        "leaf_mid": make_material("V_LeafMid", color_hex="#6E994B", roughness=0.86),
        "leaf_light": make_material("V_LeafLight", color_hex="#8BB45D", roughness=0.84),
        "red_awning": make_material("V_RedAwning", tex_path=t_path("market_awning_red.png"), roughness=0.75, uv_scale=0.6),
        "cream_awning": make_material("V_CreamAwning", color_hex="#F4E7CC", roughness=0.82),
        "clock_face": make_material("V_ClockFace", tex_path=t_path("clock_face.png"), roughness=0.45, emit_hex="#FFF5D6", emit_strength=0.35),
        "welcome_sign": make_material("V_WelcomeSign", tex_path=t_path("welcome_sign.png"), roughness=0.75),
        "sign_dev": make_material("V_SignDev", tex_path=t_path("sign_dev.png"), roughness=0.55, emit_hex="#93C5FD", emit_strength=0.22),
        "sign_creative": make_material("V_SignCreative", tex_path=t_path("sign_creative.png"), roughness=0.55, emit_hex="#99F6E4", emit_strength=0.22),
        "sign_townhall": make_material("V_SignTownHall", tex_path=t_path("sign_townhall.png"), roughness=0.55, emit_hex="#FDE68A", emit_strength=0.22),
        "sign_lounge": make_material("V_SignLounge", tex_path=t_path("sign_lounge.png"), roughness=0.55, emit_hex="#FDBA74", emit_strength=0.22),
        "sign_garden": make_material("V_SignGarden", tex_path=t_path("sign_garden.png"), roughness=0.55, emit_hex="#BBF7D0", emit_strength=0.22),
        "welcome_mat": make_material("V_WelcomeMat", tex_path=t_path("welcome_mat.png"), roughness=0.9),
        "code_screen": make_material("V_CodeScreen", tex_path=t_path("code_screen.png"), roughness=0.25, emit_hex="#93C5FD", emit_strength=0.8),
        "whiteboard": make_material("V_Whiteboard", tex_path=t_path("whiteboard_flow.png"), roughness=0.45),
        "corkboard": make_material("V_Corkboard", tex_path=t_path("corkboard.png"), roughness=0.85),
        "pool_felt": make_material("V_PoolFelt", tex_path=t_path("pool_felt.png"), roughness=0.75),
        "arcade_screen": make_material("V_ArcadeScreen", tex_path=t_path("arcade_screen.png"), roughness=0.25, emit_hex="#C084FC", emit_strength=1.1),
        "cafe_menu": make_material("V_CafeMenu", tex_path=t_path("cafe_menu.png"), roughness=0.75),
        "bulb_warm": make_material("V_BulbWarm", color_hex="#FFF1B8", roughness=0.2, emit_hex="#FFCF70", emit_strength=2.6),
        "chair_dark": make_material("V_ChairDark", color_hex="#364152", roughness=0.72),
        "sofa_cream": make_material("V_SofaCream", color_hex="#E8DCC7", roughness=0.85),
        "sofa_terracotta": make_material("V_SofaTerra", color_hex="#C86D4B", roughness=0.85),
        "bean_blue": make_material("V_BeanBlue", color_hex="#4F8AB8", roughness=0.84),
        "bean_orange": make_material("V_BeanOrange", color_hex="#DF8344", roughness=0.84),
        "bean_yellow": make_material("V_BeanYellow", color_hex="#E5B642", roughness=0.84),
        "red_paint": make_material("V_RedPaint", color_hex="#C94638", roughness=0.65),
        "blue_paint": make_material("V_BluePaint", color_hex="#3B72B0", roughness=0.65),
        "green_paint": make_material("V_GreenPaint", color_hex="#3B8C5B", roughness=0.65),
        "purple_paint": make_material("V_PurplePaint", color_hex="#6F4CA8", roughness=0.65),
        "pingpong_green": make_material("V_PingPong", color_hex="#2E7D5E", roughness=0.65)
    }
