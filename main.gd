extends Node3D

const SERIT = 1.6
var hiz = 9.0
var serit = 0
var dikey = 0.0
var egilme = 0.0
var puan = 0
var bitti = false
var basma = Vector2.ZERO
var oyuncu = Node3D.new()
var nesneler = []
var yazi = Label.new()

func _ready():
    var kamera = Camera3D.new()
    kamera.position = Vector3(0, 4.2, 6)
    kamera.rotation_degrees.x = -22
    add_child(kamera)
    var isik = DirectionalLight3D.new()
    isik.rotation_degrees = Vector3(-55, 30, 0)
    add_child(isik)
    var ortam = WorldEnvironment.new()
    ortam.environment = Environment.new()
    ortam.environment.background_mode = Environment.BG_COLOR
    ortam.environment.background_color = Color("9fdcea")
    ortam.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    ortam.environment.ambient_light_color = Color.WHITE
    ortam.environment.ambient_light_energy = 0.5
    add_child(ortam)
    for i in 30:
        var sira = Node3D.new()
        sira.position.z = 6 - i * 2.0
        for s in [-1, 0, 1]:
            var renk = "f4c83c" if (i + s) % 2 == 0 else "79c043"
            kutu(sira, Vector3(1.55, 0.4, 1.95), Vector3(s * SERIT, -0.2, 0), renk)
        for yan in [-1, 1]:
            kutu(sira, Vector3(2, 0.8, 2), Vector3(yan * 3.4, -0.3, 0), "3f8f5a")
            if i % 3 == 0:
                agac(sira, yan * 3.6)
        add_child(sira)
        nesneler.append({"d": sira, "tur": "yol"})
    for i in 6:
        engel(-18.0 - i * 10.0)
    add_child(oyuncu)
    if ResourceLoader.exists("res://karakter.glb"):
        var model = load("res://karakter.glb").instantiate()
        model.rotation_degrees.y = 180
        model.scale = Vector3.ONE * 0.8
        oyuncu.add_child(model)
        var a = model.find_child("AnimationPlayer", true, false)
        if a and a.has_animation("Running"):
            a.get_animation("Running").loop_mode = Animation.LOOP_LINEAR
            a.play("Running")
    else:
        kure(oyuncu, 0.6, Vector3(0, 0.8, 0), "10cfe0")
    var katman = CanvasLayer.new()
    yazi.position = Vector2(30, 60)
    yazi.add_theme_font_size_override("font_size", 48)
    katman.add_child(yazi)
    add_child(katman)

func boya(m, konum, renk, ust):
    var n = MeshInstance3D.new()
    var mat = StandardMaterial3D.new()
    mat.albedo_color = Color(renk)
    m.material = mat
    n.mesh = m
    n.position = konum
    ust.add_child(n)
    return n

func kutu(ust, boyut, konum, renk):
    var m = BoxMesh.new()
    m.size = boyut
    return boya(m, konum, renk, ust)

func kure(ust, r, konum, renk):
    var m = SphereMesh.new()
    m.radius = r
    m.height = r * 2
    return boya(m, konum, renk, ust)

func agac(ust, x):
    if ResourceLoader.exists("res://palmiye.png"):
        var n = MeshInstance3D.new()
        var q = QuadMesh.new()
        q.size = Vector2(4, 4)
        var sh = Shader.new()
        sh.code = "shader_type spatial; render_mode unshaded, cull_disabled; uniform sampler2D t : source_color; void fragment(){ vec4 c = texture(t, UV); if (c.a < 0.5 || min(c.r, min(c.g, c.b)) > 0.85) discard; ALBEDO = c.rgb; }"
        var mat = ShaderMaterial.new()
        mat.shader = sh
        mat.set_shader_parameter("t", load("res://palmiye.png"))
        q.material = mat
        n.mesh = q
        n.position = Vector3(x, 2.0, 0)
        ust.add_child(n)
    else:
        kutu(ust, Vector3(0.3, 2.4, 0.3), Vector3(x, 1.2, 0), "8a5530")
        kure(ust, 0.9, Vector3(x, 2.8, 0), "4fb52a")

func engel(z):
    var d = Node3D.new()
    add_child(d)
    var o = {"d": d, "tur": ""}
    nesneler.append(o)
    yerlestir(o, z)

func yerlestir(o, z):
    var d = o["d"]
    for c in d.get_children():
        c.queue_free()
    o["tur"] = ["diken", "cubuk", "para", "para"].pick_random()
    o["serit"] = [-1, 0, 1].pick_random()
    d.position = Vector3(o["serit"] * SERIT, 0, z)
    if o["tur"] == "para":
        var m = CylinderMesh.new()
        m.top_radius = 0.4
        m.bottom_radius = 0.4
        m.height = 0.1
        boya(m, Vector3(0, 0.9, 0), "ffd21f", d).rotation_degrees.x = 90
    elif o["tur"] == "diken":
        for i in 3:
            var m = CylinderMesh.new()
            m.top_radius = 0.0
            m.bottom_radius = 0.22
            m.height = 0.7
            boya(m, Vector3((i - 1) * 0.45, 0.35, 0), "e53b30", d)
    else:
        kutu(d, Vector3(1.5, 0.3, 0.3), Vector3(0, 1.45, 0), "ec3f9c")
        for x in [-0.75, 0.75]:
            kutu(d, Vector3(0.12, 1.5, 0.12), Vector3(x, 0.75, 0), "777777")

func _unhandled_input(e):
    if e is InputEventScreenTouch:
        if e.pressed:
            basma = e.position
            return
        if bitti:
            get_tree().reload_current_scene()
            return
        var f = e.position - basma
        if f.length() < 40:
            return
        if abs(f.x) > abs(f.y):
            serit = clamp(serit + int(sign(f.x)), -1, 1)
        elif f.y < 0 and oyuncu.position.y <= 0:
            dikey = 9.0
        elif f.y > 0:
            egilme = 0.7
            dikey = -9.0

func _process(dt):
    if bitti:
        return
    hiz += dt * 0.15
    dikey -= 24.0 * dt
    oyuncu.position.y = max(0.0, oyuncu.position.y + dikey * dt)
    oyuncu.position.x = lerp(oyuncu.position.x, serit * SERIT, min(1.0, dt * 12))
    egilme -= dt
    oyuncu.scale.y = 0.5 if egilme > 0 else 1.0
    for o in nesneler:
        var d = o["d"]
        var eski = d.position.z
        d.position.z += hiz * dt
        if o["tur"] == "yol":
            if d.position.z > 8:
                d.position.z -= 60
            continue
        if o["tur"] == "para":
            d.rotation.y += dt * 4
        if eski < 0 and d.position.z >= 0 and abs(oyuncu.position.x - o["serit"] * SERIT) < 0.8:
            if o["tur"] == "para" and oyuncu.position.y < 1.4:
                puan += 1
                d.position.z = 9
            elif o["tur"] == "diken" and oyuncu.position.y < 0.7:
                bitti = true
            elif o["tur"] == "cubuk" and egilme <= 0:
                bitti = true
        if d.position.z > 8:
            yerlestir(o, d.position.z - 60)
    yazi.text = "Para: %d" % puan
    if bitti:
        yazi.text += "\nYandın! Dokun"
