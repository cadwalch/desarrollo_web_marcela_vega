import os, uuid, re, datetime
from werkzeug.utils import secure_filename
from flask import Flask, abort, render_template, request, redirect, url_for, flash, jsonify
from models import SessionLocal, AvisoAdopcion, Foto, ContactarPor, Comuna, get_comentarios_de_aviso, crear_comentario, serialize_aviso, get_last_adoptions, get_regiones, get_comunas_por_region, get_adoptions_page, get_adoption_by_id, stats_line_por_dia, stats_totales_por_tipo, stats_mensual_gatos_perros

app = Flask(__name__)

app.secret_key = "mish"  
app.config["UPLOAD_FOLDER"] = os.path.join("static", "uploads")
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1000 * 1000

@app.route("/")
def index():
    avisos = get_last_adoptions(limit=5)
    adops = [serialize_aviso(a) for a in avisos][:5]
    return render_template("index.html", adops=adops)


@app.route("/api/regiones", methods=["GET"], endpoint="api_regiones")
def api_regiones_view():
    regs = [{"id": r.id, "nombre": r.nombre} for r in get_regiones()]
    return jsonify(regs)

@app.route("/api/comunas", methods=["GET"], endpoint="api_comunas")
def api_comunas_view():
    region_id = request.args.get("region_id", type=int)
    if not region_id:
        return jsonify([])
    coms = [{"id": c.id, "nombre": c.nombre} for c in get_comunas_por_region(region_id)]
    return jsonify(coms)

@app.route("/crear-aviso", methods=["POST"])
def crear_aviso():
    form = request.form
    files = request.files.getlist("foto[]")
    errors = []

    def req(name): 
        v = (form.get(name) or "").strip()
        if not v: errors.append(f"Falta {name}")
        return v

    nombre = req("nombre")
    email = req("email")
    region_id = req("select-region")
    comuna_id = req("select-comuna")
    sector = (form.get("sector") or "").strip()

    tipo = req("tipo")
    cantidad = req("cantidad")
    edad = req("edad")
    udm_web = req("udm")
    fecha_entrega_str = req("Fecha")
    descripcion = (form.get("Descripcion") or "").strip()
    social_nombre = (form.get("select-social") or "").strip() 
    social_id = (form.get("comments") or "").strip()

    if not re.fullmatch(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}", email):
        errors.append("Email inválido")

    celular = (form.get("phone") or "").strip()
    if celular and not re.fullmatch(r"\+569\.\d{8}", celular):
        errors.append("Teléfono inválido (+569.XXXXXXXX)")

    if not (3 <= len(nombre) <= 200): errors.append("Nombre 3..200")
    if len(sector) > 100: errors.append("Sector máx 100")

    def int_ge1(s, label):
        try:
            n = int(s)
            if n < 1: raise ValueError()
            return n
        except: 
            errors.append(f"{label} debe ser entero ≥ 1")
            return None

    cantidad_n = int_ge1(cantidad, "Cantidad")
    edad_n = int_ge1(edad, "Edad")

    if tipo not in ("gato", "perro"): errors.append("Tipo inválido")
    udm_map = {"meses": "m", "años": "a", "m": "m", "a": "a"}
    unidad_medida = udm_map.get(udm_web)
    if not unidad_medida: errors.append("Unidad de medida inválida")

    try:
        fecha_entrega = datetime.datetime.strptime(fecha_entrega_str, "%Y-%m-%dT%H:%M")
    except ValueError:
        errors.append("Fecha de entrega inválida")

    session = SessionLocal()
    try:
        comuna = session.query(Comuna).get(int(comuna_id)) if comuna_id.isdigit() else None
        if not comuna:
            errors.append("Comuna inexistente")
    except:
        comuna = None
        errors.append("Comuna inexistente")

    fotos_validas = [f for f in files if getattr(f, "filename", "")]
    if not (1 <= len(fotos_validas) <= 5):
        errors.append("Debes subir entre 1 y 5 fotos")
    for f in fotos_validas:
        if not f.mimetype.startswith("image/"):
            errors.append("Solo se permiten imágenes")
            break

    enum_contacto = {"whatsapp","telegram","X","instagram","tiktok","otra"}
    if social_nombre or social_id:
        if social_nombre not in enum_contacto:
            errors.append("Medio de contacto inválido")
        if not (1 <= len(social_id) <= 150):
            errors.append("Identificador de contacto inválido")

    if errors:
        session.close()
        return render_template("formulario.html", server_errors=errors), 400

    try:
        aviso = AvisoAdopcion(
            fecha_ingreso=datetime.datetime.now(),
            comuna_id=comuna.id,
            sector=sector or None,
            nombre=nombre,
            email=email,
            celular=celular or None,
            tipo=tipo,
            cantidad=cantidad_n,
            edad=edad_n,
            unidad_medida=unidad_medida,
            fecha_entrega=fecha_entrega,
            descripcion=descripcion or None,
        )
        session.add(aviso)
        session.commit() 

        subdir = os.path.join(app.config["UPLOAD_FOLDER"], f"aviso_{aviso.id}")
        os.makedirs(subdir, exist_ok=True)

        for f in fotos_validas:
            base = secure_filename(f.filename)
            name = f"{uuid.uuid4().hex}_{base}"
            f.save(os.path.join(subdir, name))
            session.add(Foto(
                ruta_archivo=f"uploads/aviso_{aviso.id}", 
                nombre_archivo=name,
                actividad_id=aviso.id
            ))

        if social_nombre and social_id:
            session.add(ContactarPor(
                nombre=social_nombre,
                identificador=social_id,
                actividad_id=aviso.id
            ))

        session.commit()
    finally:
        session.close()

    flash("Aviso creado!!!")
    return redirect(url_for("index"))


@app.route("/formulario", methods=["GET"])
def formulario():
    regs = get_regiones()
    comunas_map = {
        r.id: [{"id": c.id, "nombre": c.nombre} for c in get_comunas_por_region(r.id)]
        for r in regs
    }
    return render_template("formulario.html", regiones=regs, comunas_map=comunas_map)


@app.route("/adoptions")
def adoptions():
    page = request.args.get("page", 1, type=int)
    per_page = 5
    avisos, total = get_adoptions_page(page=page, per_page=per_page)
    data = [serialize_aviso(a) for a in avisos]

    total_pages = (total + per_page - 1) // per_page
    return render_template(
        "adoptions.html",
        avisos=data,
        page=page,
        total_pages=total_pages,
        has_prev=page > 1,
        has_next=page < total_pages,
    )

@app.route("/aviso/<int:aviso_id>")
def aviso_detalle(aviso_id):
    aviso = get_adoption_by_id(aviso_id)
    if not aviso:
        abort(404)
    data = serialize_aviso(aviso)
    return render_template("aviso.html", a=data)

@app.route("/stats")
def stats():
    return render_template("stats.html")



@app.route("/get-stats-data", methods=["GET"])
def get_stats_data():
    return jsonify(stats_line_por_dia())

@app.route("/get-stats-pie", methods=["GET"])
def get_stats_pie():
    return jsonify(stats_totales_por_tipo())

@app.route("/get-stats-monthly", methods=["GET"])
def get_stats_monthly():
    return jsonify(stats_mensual_gatos_perros())

#parte 2 tarea 3

def _validar_comentario(nombre: str, texto: str):
    errors = []
    nombre = (nombre or "").strip()
    texto  = (texto or "").strip()
    if not (3 <= len(nombre) <= 80):
        errors.append("Nombre debe tener entre 3 y 80 caracteres.")
    if len(texto) < 5:
        errors.append("El comentario debe tener al menos 5 caracteres.")
    return errors, nombre, texto

@app.route("/api/avisos/<int:aviso_id>/comments", methods=["GET"])
def api_listar_comentarios(aviso_id):
    data = get_comentarios_de_aviso(aviso_id)
    return jsonify({"ok": True, "data": data})

@app.route("/api/avisos/<int:aviso_id>/comments", methods=["POST"])
def api_agregar_comentario(aviso_id):
    if not get_adoption_by_id(aviso_id):
        return jsonify({"ok": False, "errors": ["Aviso no existe"]}), 404

    payload = request.get_json(silent=True) or {}
    nombre = payload.get("nombre")
    texto  = payload.get("texto")

    errors, nombre, texto = _validar_comentario(nombre, texto)
    if errors:
        return jsonify({"ok": False, "errors": errors}), 400

    c = crear_comentario(aviso_id, nombre, texto)
    return jsonify({"ok": True, "data": c}), 201


if __name__ == "__main__":
    app.run(debug=True)


