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
var golge: MeshInstance3D
var parca = {}
var govde = Node3D.new()
var anim: AnimationPlayer
var basladi = false
var kaydi = false

func _ready():
    var kamera = Camera3D.new()
    kamera.position = Vector3(0, 3.5, 4.8)
    kamera.rotation_degrees.x = -22
    add_child(kamera)
    var isik = DirectionalLight3D.new()
    isik.rotation_degrees = Vector3(-55, 30, 0)
    isik.shadow_enabled = true
    isik.light_energy = 0.75
    isik.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
    isik.directional_shadow_max_distance = 30.0
    add_child(isik)
    orman_hazirla()
    var ortam = WorldEnvironment.new()
    ortam.environment = Environment.new()
    ortam.environment.background_mode = Environment.BG_COLOR
    ortam.environment.background_color = Color("7cc8e0")
    ortam.environment.fog_enabled = true
    ortam.environment.fog_light_color = Color("7cc8e0")
    ortam.environment.fog_density = 0.014
    ortam.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    ortam.environment.ambient_light_color = Color("c8d8e8")
    ortam.environment.ambient_light_energy = 0.35
    add_child(ortam)
    for i in 30:
        var sira = Node3D.new()
        sira.position.z = 6 - i * 2.0
        for s in [-1, 0, 1]:
            var renk = "e0a820" if (i + s) % 2 == 0 else "549a2c"
            kutu(sira, Vector3(1.55, 0.4, 1.95), Vector3(s * SERIT, -0.2, 0), renk)
        for yan in [-1, 1]:
            kutu(sira, Vector3(2, 0.8, 2), Vector3(yan * 3.4, -0.3, 0), "2c6e40")
            kutu(sira, Vector3(40, 0.8, 2), Vector3(yan * 24.4, -0.4, 0), "275f38")
            orman(sira, yan)
        add_child(sira)
        nesneler.append({"d": sira, "tur": "yol"})
    for i in 6:
        engel(-18.0 - i * 10.0)
    add_child(oyuncu)
    oyuncu.add_child(govde)
    govde.rotation.y = PI
    var daire = CylinderMesh.new()
    daire.top_radius = 0.55
    daire.bottom_radius = 0.55
    daire.height = 0.01
    golge = boya(daire, Vector3(0, 0.02, 0), "000000", self)
    daire.material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
    daire.material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
    daire.material.albedo_color.a = 0.35
    if ResourceLoader.exists("res://karakter.glb"):
        var model = load("res://karakter.glb").instantiate()
        model.rotation_degrees.y = 180
        model.scale = Vector3.ONE * 0.8
        govde.add_child(model)
        var a = model.find_child("AnimationPlayer", true, false)
        if a and a.has_animation("Running"):
            anim = a
            a.get_animation("Running").loop_mode = Animation.LOOP_LINEAR
    else:
        kure(govde, 0.6, Vector3(0, 0.8, 0), "10cfe0")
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

func yap(m, renk):
    var mat = StandardMaterial3D.new()
    mat.albedo_color = Color(renk)
    m.material = mat
    return m

func top_mesh(r, h, renk):
    var m = SphereMesh.new()
    m.radius = r
    m.height = h
    m.radial_segments = 8
    m.rings = 4
    return yap(m, renk)

func orman_hazirla():
    var g = CylinderMesh.new()
    g.top_radius = 0.18
    g.bottom_radius = 0.3
    g.height = 2.6
    g.radial_segments = 6
    g.rings = 1
    parca["govde"] = yap(g, "7a4928")
    parca["tac"] = top_mesh(1.3, 2.2, "2d7d3e")
    parca["cali"] = top_mesh(0.6, 0.9, "4aa84a")
    parca["cicek"] = top_mesh(0.25, 0.3, "ff69b4")
    if ResourceLoader.exists("res://palmiye.png"):
        var sh = Shader.new()
        sh.code = "shader_type spatial; render_mode unshaded, cull_disabled; uniform sampler2D t : source_color; void fragment(){ vec4 c = texture(t, UV); if (c.a < 0.5 || min(c.r, min(c.g, c.b)) > 0.85) discard; ALBEDO = c.rgb; }"
        var mat = ShaderMaterial.new()
        mat.shader = sh
        mat.set_shader_parameter("t", load("res://palmiye.png"))
        var q = QuadMesh.new()
        q.size = Vector2(4, 4)
        q.material = mat
        parca["palmiye"] = q

func koy(ust, ad, konum, olcek):
    var n = MeshInstance3D.new()
    n.mesh = parca[ad]
    n.position = konum
    n.scale = Vector3.ONE * olcek
    n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    ust.add_child(n)

func orman(ust, yan):
    var x2 = yan * randf_range(5.5, 8.0)
    var z2 = randf_range(-0.9, 0.9)
    var o2 = randf_range(1.0, 1.7)
    koy(ust, "govde", Vector3(x2, 1.3 * o2, z2), o2)
    koy(ust, "tac", Vector3(x2, 3.0 * o2, z2), o2)
    koy(ust, "cali", Vector3(yan * randf_range(4.5, 6.5), 0.3, randf_range(-0.9, 0.9)), randf_range(1.0, 1.8))
    # büyük ağaç ya da palmiye
    var x = yan * randf_range(4.2, 7.0)
    var z = randf_range(-0.9, 0.9)
    var o = randf_range(0.8, 1.5)
    if parca.has("palmiye") and randf() < 0.4:
        koy(ust, "palmiye", Vector3(x, 1.9 * o, z), o)
    else:
        koy(ust, "govde", Vector3(x, 1.3 * o, z), o)
        koy(ust, "tac", Vector3(x, 3.0 * o, z), o)
    # arka sıra
    koy(ust, "tac", Vector3(yan * randf_range(8.0, 14.0), randf_range(0.8, 2.5), z), randf_range(1.2, 2.2))
    koy(ust, "cali", Vector3(yan * randf_range(3.0, 5.0), 0.3, randf_range(-0.9, 0.9)), randf_range(0.7, 1.4))
    if randf() < 0.5:
        koy(ust, "cicek", Vector3(yan * randf_range(3.0, 4.2), 0.55, randf_range(-0.9, 0.9)), randf_range(0.8, 1.4))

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
            kaydi = false
        elif bitti:
            get_tree().reload_current_scene()
        elif not basladi:
            basladi = true
            if anim:
                anim.play("Running")
    elif e is InputEventScreenDrag and basladi and not bitti and not kaydi:
        var f = e.position - basma
        if f.length() < 30:
            return
        kaydi = true
        if abs(f.x) > abs(f.y):
            serit = clamp(serit + int(sign(f.x)), -1, 1)
        elif f.y < 0 and oyuncu.position.y <= 0:
            egilme = 0.0
            dikey = 9.0
        elif f.y > 0:
            egilme = 0.7
            dikey = -12.0

func _process(dt):
    if bitti:
        return
    if not basladi:
        yazi.text = "Başlamak için dokun"
        return
    hiz += dt * 0.15
    dikey -= 24.0 * dt
    oyuncu.position.y = max(0.0, oyuncu.position.y + dikey * dt)
    oyuncu.position.x = lerp(oyuncu.position.x, serit * SERIT, min(1.0, dt * 22))
    egilme -= dt
    golge.position.x = oyuncu.position.x
    var k = min(1.0, dt * 16)
    var kayiyor = egilme > 0
    govde.rotation.y = lerp_angle(govde.rotation.y, 0.0, min(1.0, dt * 12))
    govde.rotation.x = lerp(govde.rotation.x, 1.1 if kayiyor else 0.0, k)
    govde.position.y = lerp(govde.position.y, 0.25 if kayiyor else 0.0, k)
    govde.rotation.z = clamp((oyuncu.position.x - serit * SERIT) * 0.22, -0.35, 0.35)
    if anim:
        anim.speed_scale = 0.0 if kayiyor else 1.0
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
