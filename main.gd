extends Node3D

const LW = 2.2
const G = 34.0
var world; var hero; var cam; var info; var panel; var baslik; var dugme
var M = {}
var state = "menu"
var d = 3.3; var x = 0.0; var y = 0.0; var vy = 0.0; var v = 0.0
var lane = 1; var jumps = 0; var ground = true; var air = 0.0; var inv = 0.0; var t = 0.0
var lives = 3; var coins = 0; var level = 1; var gen_level = 1; var gen_d = 0.0; var best = 0
var rows = {}; var items = []; var plats = []; var safes = []; var nodes = []
var down = false; var swiped = false; var start_pos = Vector2.ZERO

func speed(l):
    return min(9.4 + (l - 1) * 0.75, 15.5)

func _ready():
    for n in ["tGreen","tYel","coinI","spikeI","rotor","platform","treeA","treeB","palmA","palmB","bush","fern","plantA","plantB","monst","brom","hib","daisy","tuft","vine","cloud","dirt","hero"]:
        M[n] = load("res://%s.glb" % n)
    var env = WorldEnvironment.new()
    var e = Environment.new()
    e.background_mode = Environment.BG_COLOR
    e.background_color = Color("86d3d6")
    e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    e.ambient_light_color = Color("dfe8d0")
    e.ambient_light_energy = 0.55
    e.fog_enabled = true
    e.fog_mode = Environment.FOG_MODE_DEPTH
    e.fog_light_color = Color("86d3d6")
    e.fog_depth_begin = 26.0
    e.fog_depth_end = 97.0
    env.environment = e
    add_child(env)
    var sun = DirectionalLight3D.new()
    sun.rotation_degrees = Vector3(-55, -30, 0)
    sun.light_color = Color("ffeebf")
    sun.shadow_enabled = true
    sun.directional_shadow_max_distance = 30.0
    add_child(sun)
    cam = Camera3D.new()
    cam.fov = 58
    add_child(cam)
    hero = Node3D.new()
    add_child(hero)
    var h = M["hero"].instantiate()
    h.rotation.y = PI
    hero.add_child(h)
    var olcu = bounds(h, Transform3D.IDENTITY)
    var k = 1.9 / max(olcu.size.y, 0.1)
    h.scale = Vector3.ONE * k
    h.position.y = -olcu.position.y * k
    if FileAccess.file_exists("user://rekor"):
        best = FileAccess.open("user://rekor", FileAccess.READ).get_32()
    ui()
    reset()

func bounds(n, tr):
    var out = AABB()
    if n is Node3D:
        tr = tr * n.transform
    if n is MeshInstance3D:
        out = tr * n.get_aabb()
    for c in n.get_children():
        var b = bounds(c, tr)
        if b.size != Vector3.ZERO:
            out = b if out.size == Vector3.ZERO else out.merge(b)
    return out

func ui():
    var layer = CanvasLayer.new()
    add_child(layer)
    info = Label.new()
    info.position = Vector2(24, 50)
    info.add_theme_font_size_override("font_size", 38)
    info.add_theme_constant_override("outline_size", 10)
    info.add_theme_color_override("font_outline_color", Color("4a2108"))
    layer.add_child(info)
    var p = Button.new()
    p.text = "II"
    p.position = Vector2(610, 50)
    p.size = Vector2(80, 80)
    p.pressed.connect(pause)
    layer.add_child(p)
    panel = VBoxContainer.new()
    panel.set_anchors_preset(Control.PRESET_CENTER)
    panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
    panel.grow_vertical = Control.GROW_DIRECTION_BOTH
    layer.add_child(panel)
    baslik = Label.new()
    baslik.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    baslik.add_theme_font_size_override("font_size", 60)
    baslik.add_theme_constant_override("outline_size", 14)
    baslik.add_theme_color_override("font_outline_color", Color("b4480a"))
    panel.add_child(baslik)
    dugme = Button.new()
    dugme.custom_minimum_size = Vector2(320, 110)
    dugme.add_theme_font_size_override("font_size", 44)
    dugme.pressed.connect(play)
    panel.add_child(dugme)
    menu("Mango\nKoşuyor\nRekor: %d m" % best, "Başla")

func menu(a, b):
    baslik.text = a
    dugme.text = b
    panel.visible = true

func pause():
    if state == "run":
        state = "pause"
        menu("Mola", "Devam et")

func play():
    if state == "over":
        reset()
    state = "run"
    panel.visible = false

func reset():
    if world:
        world.free()
    world = Node3D.new()
    add_child(world)
    rows = {}; items = []; plats = []; safes = []; nodes = []
    d = 3.3; x = 0.0; y = 0.0; vy = 0.0; v = speed(1); lane = 1; jumps = 0; ground = true
    lives = 3; coins = 0; level = 1; gen_level = 1; gen_d = 0.0; inv = 0.0
    generate()
    hud()

func hud():
    info.text = "Altın: %d    Bölüm %d\nCan: %s" % [coins, level, "♥".repeat(max(lives, 0))]

func put(n, px, py, pd, s = 1.0, ry = 0.0):
    var o = M[n].instantiate()
    o.position = Vector3(px, py, -pd)
    o.scale = Vector3.ONE * s
    o.rotation.y = ry
    world.add_child(o)
    nodes.append([pd, o])
    return o

func box(size, pos, color, parent):
    var o = MeshInstance3D.new()
    var m = BoxMesh.new()
    m.size = size
    var mat = StandardMaterial3D.new()
    mat.albedo_color = Color(color)
    m.material = mat
    o.mesh = m
    o.position = pos
    parent.add_child(o)
    return o

func coin(l, pd, py = 0.85):
    var o = put("coinI", (l - 1) * LW, py, pd)
    items.append({"k": "coin", "d": pd, "x": (l - 1) * LW, "y": py, "o": o})

func row(mask):
    var i = floori(gen_d / LW + 0.01)
    rows[i] = mask
    var pd = (i + 0.5) * LW
    for k in 3:
        if mask[k]:
            put("tGreen" if (i + k) % 2 == 0 else "tYel", (k - 1) * LW, -0.31, pd)
    gen_d += LW

func flat(n):
    for i in n:
        row([1, 1, 1])

func spikes(lanes):
    flat(2)
    var pd = gen_d + LW / 2
    for l in lanes:
        put("spikeI", (l - 1) * LW, 0, pd)
    items.append({"k": "spike", "d": pd, "lanes": lanes})
    for i in range(-2, 3):
        coin(1, pd + i * 1.1, 2.6 - abs(i) * 0.4)
    flat(3)

func rotor(px, length, arms, speed_a):
    flat(3)
    var pd = gen_d + LW / 2
    var o = put("rotor", px, 0, pd)
    var arm = Node3D.new()
    arm.position.y = 0.72
    o.add_child(arm)
    for i in arms:
        var a = Node3D.new()
        a.rotation.y = i * TAU / arms
        arm.add_child(a)
        box(Vector3(length, 0.28, 0.28), Vector3(length / 2, 0, 0), "ff4fae", a)
    items.append({"k": "rotor", "d": pd, "x": px, "len": length, "n": arms, "w": speed_a, "a": randf() * TAU, "o": arm})
    flat(4)

func tiles():
    var d0 = gen_d
    flat(5)
    var list = ["split", "spikes", "bar"]
    if gen_level > 1:
        list = []
        for i in 3 + min(4, gen_level / 2):
            list.append(["split", "spikes", "spikes2", "gap", "bar", "cross"].pick_random())
    for p in list:
        safes.append(gen_d + 1.0)
        flat(3)
        if p == "split":
            var a = [0, 2].pick_random()
            for side in [a, 2 - a]:
                for i in 3:
                    var mask = [1, 1, 1]
                    mask[side] = 0
                    coin(1, gen_d + 1)
                    row(mask)
                flat(1)
        elif p == "spikes":
            spikes([0, 1, 2])
        elif p == "spikes2":
            var free_lane = randi_range(0, 2)
            var l = [0, 1, 2]
            l.erase(free_lane)
            spikes(l)
        elif p == "gap":
            flat(1)
            coin(1, gen_d + LW, 2.4)
            row([0, 0, 0])
            row([0, 0, 0])
            flat(2)
        elif p == "bar":
            var s = [-1, 1].pick_random()
            rotor(s * 3.5, 5.3, 1, s * randf_range(1.5, 1.8))
        else:
            rotor(0.0, 2.8, 2, [-1.6, 1.6].pick_random())
    flat(3)
    scenery(d0, gen_d, 3.48)

func chasm():
    var sp = speed(gen_level)
    var hl = sp * 0.22
    var gap = sp * 0.34
    var l = 1
    var pd = gen_d
    for i in 4 + min(3, gen_level / 2):
        pd += gap + hl
        if i > 0:
            l = clamp(l + randi_range(-1, 1), 0, 2)
        var px = (l - 1) * LW
        var o = put("platform", px, -0.3, pd)
        o.scale = Vector3(1.25, 1, hl / 1.6)
        plats.append({"d": pd, "x": px, "hl": hl})
        safes.append(pd)
        for c in range(-1, 2):
            coin(l, pd + hl + gap / 2 + c * 1.1, 2.6 - abs(c) * 0.3)
        pd += hl
    var d0 = gen_d
    gen_d = ceil((pd + gap) / LW) * LW
    var c = d0
    while c < gen_d:
        for s in [-1, 1]:
            put("cloud", s * randf_range(5, 10), randf_range(-3, -1), c, randf_range(1.2, 2.5))
        put("cloud", randf_range(-4, 4), randf_range(-6, -4), c, randf_range(1.2, 2.3))
        c += 2.5

func path():
    var sp = speed(gen_level)
    var d0 = gen_d
    var n = int(ceil(sp * 3.3 / (LW * 4)))
    for i in n:
        put("dirt", 0, 0, gen_d + LW * 2).scale.z = LW * 4 / 8.8
        box(Vector3(7.5, 0.7, LW * 4), Vector3(0, -0.37, -(gen_d + LW * 2)), "6b9a30", world)
        nodes.append([gen_d + LW * 4, world.get_child(world.get_child_count() - 1)])
        for r in 4:
            rows[floori(gen_d / LW + 0.01)] = [1, 1, 1]
            gen_d += LW
    var pd = d0 + sp * 0.9
    while pd < gen_d - 4:
        coin(1, pd)
        pd += 1.6
    items.append({"k": "gate", "d": d0 + 2.5, "level": gen_level})
    safes.append(d0 + 1)
    scenery(d0, gen_d, 3.48)

func scenery(d0, d1, edge):
    for s in [-1, 1]:
        var bank = box(Vector3(24, 0.8, d1 - d0), Vector3(s * (edge + 12), -0.55, -(d0 + d1) / 2), "2c7a33", world)
        nodes.append([d1, bank])
        var pd = d0
        while pd < d1:
            put("bush", s * (edge + 0.5), -0.1, pd, 0.6, randf() * TAU)
            put(["plantA", "plantB", "fern", "brom", "daisy", "tuft"].pick_random(), s * (edge + randf_range(1, 1.9)), 0, pd + 0.8, 1.0, randf() * TAU)
            pd += 1.8
        pd = d0 + 2
        while pd < d1:
            put(["palmA", "palmB", "monst", "hib"].pick_random(), s * (edge + randf_range(2.3, 3.6)), 0, pd, 1.0, PI if s > 0 else 0.0)
            put(["treeA", "treeB"].pick_random(), s * (edge + randf_range(6, 12)), 0, pd + 3, 1.0, randf() * TAU)
            pd += 7
    var q = d0 + 8
    while q < d1:
        put("vine", 0, 0, q)
        q += 28

func generate():
    tiles()
    chasm()
    if gen_level > 1:
        tiles()
        chasm()
    path()
    gen_level += 1

func on_ground():
    for dd in [0.0, 0.35, -0.35]:
        var i = floori((d + dd) / LW)
        if rows.has(i):
            for dx in [0.0, 0.3, -0.3]:
                if rows[i][clamp(roundi((x + dx) / LW) + 1, 0, 2)]:
                    return true
    for p in plats:
        if abs(d - p.d) < p.hl + 0.35 and abs(x - p.x) < 2.15:
            return true
    return false

func jump():
    if ground or (air < 0.1 and jumps == 0):
        vy = 12.2
        jumps = 1
        ground = false
    elif jumps < 2:
        vy = 11.0
        jumps = 2

func hurt():
    lives -= 1
    inv = 1.7
    v = speed(level) * 0.55
    hud()
    if lives <= 0:
        over()

func fell():
    lives -= 1
    hud()
    if lives <= 0:
        over()
        return
    var target = d + 100
    for s in safes:
        if s > d - 0.5 and s < target:
            target = s
    d = target
    for p in plats:
        if abs(p.d - d) < 0.1:
            lane = roundi(p.x / LW) + 1
    x = (lane - 1) * LW
    y = 2.9; vy = 0.0; v = 0.0; inv = 1.7

func over():
    state = "over"
    if int(d) > best:
        best = int(d)
        FileAccess.open("user://rekor", FileAccess.WRITE).store_32(best)
    menu("Yine dene!\nMesafe: %d m\nAltın: %d\nRekor: %d m" % [int(d), coins, best], "Tekrar oyna")

func _unhandled_input(e):
    if state != "run":
        down = false
        return
    if e is InputEventScreenTouch:
        if e.pressed:
            down = true
            swiped = false
            start_pos = e.position
        elif down:
            down = false
            if not swiped:
                jump()
    elif e is InputEventScreenDrag and down and not swiped:
        var f = e.position - start_pos
        if f.length() < 30:
            return
        swiped = true
        if abs(f.x) > abs(f.y):
            lane = clamp(lane + int(sign(f.x)), 0, 2)
        elif f.y < 0:
            jump()
        elif not ground:
            vy = -20.0

func update_game(dt):
    t += dt
    v = min(speed(level), v + dt * 9)
    if y > -0.75:
        d += v * dt
    x = move_toward(x, (lane - 1) * LW, 13.5 * dt)
    vy -= G * dt
    var ny = y + vy * dt
    if vy <= 0 and ny <= 0 and y >= -0.75 and on_ground():
        y = 0.0; vy = 0.0; ground = true; air = 0.0; jumps = 0
    else:
        y = ny; ground = false; air += dt
    inv -= dt
    if y < -7:
        fell()
        return
    for i in items:
        var near = d - i.d
        if i.k == "coin":
            if i.o.visible and abs(near) < 0.85 and abs(i.x - x) < 1.0 and abs(i.y - y - 0.75) < 1.15:
                i.o.visible = false
                coins += 1
                hud()
        elif i.k == "gate":
            if near > 0 and not i.has("done"):
                i["done"] = true
                level = i.level + 1
                hud()
        elif i.k == "spike":
            if inv <= 0 and abs(near) < 0.72 and y < 0.55:
                for l in i.lanes:
                    if inv <= 0 and abs(x - (l - 1) * LW) < 1.15:
                        hurt()
        else:
            var ang = i.a + i.w * t
            i.o.rotation.y = ang
            if inv > 0:
                continue
            var px = x - i.x
            var pz = i.d - d
            pz = -pz
            var hit = px * px + pz * pz < 0.62 and y < 1.15
            if y < 0.88 and y + 1.3 > 0.56:
                for k in i.n:
                    var a = ang + k * TAU / i.n
                    var along = px * cos(a) + pz * sin(a)
                    if along > 0 and along < i.len + 0.15 and abs(pz * cos(a) - px * sin(a)) < 0.46:
                        hit = true
            if hit:
                hurt()

func cleanup():
    while nodes.size() > 0:
        var keep = []
        for n in nodes:
            if n[0] < d - 25:
                n[1].queue_free()
            else:
                keep.append(n)
        nodes = keep
        break
    items = items.filter(func(i): return i.d > d - 10)
    plats = plats.filter(func(p): return p.d > d - 10)

func _process(delta):
    var dt = min(delta, 0.033)
    if state == "run":
        update_game(dt)
        if gen_d - d < 90:
            cleanup()
            generate()
        for i in items:
            if i.k == "coin":
                i.o.rotation.y += dt * 4
    world.position.z = d
    hero.position = Vector3(x, y + (abs(sin(t * 12)) * 0.12 if ground else 0.0), 0)
    hero.rotation.z = (x - (lane - 1) * LW) * 0.12
    hero.visible = inv <= 0 or int(inv * 14) % 2 == 0
    cam.position = Vector3(x * 0.72, 4.05 + max(0.0, y) * 0.3, 7.1)
    cam.look_at(Vector3(x * 0.72, 1.0, -5))
