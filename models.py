from sqlalchemy import (create_engine, Column, Integer, String, Text, DateTime, Enum, ForeignKey)
from sqlalchemy.orm import sessionmaker, declarative_base, relationship, joinedload

DB_NAME = "tarea2"
DB_USERNAME = "cc5002"
DB_PASSWORD = "programacionweb"
DB_HOST = "localhost"
DB_PORT = 3306

DATABASE_URL = (
    f"mysql+pymysql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}?charset=utf8mb4"
)

engine = create_engine(DATABASE_URL, echo=False, future=True)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)
Base = declarative_base()

class Region(Base):
    __tablename__ = "region"
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(String(200), nullable=False)

def get_regiones():
    with SessionLocal() as session:
        return session.query(Region).order_by(Region.nombre.asc()).all()

def get_comunas_por_region(region_id: int):
    with SessionLocal() as session:
        return (
            session.query(Comuna)
            .filter(Comuna.region_id == region_id)
            .order_by(Comuna.nombre.asc())
            .all()
        )


class Comuna(Base):
    __tablename__ = "comuna"
    id = Column(Integer, primary_key=True, autoincrement=False)
    region_id = Column(Integer, nullable=False) 
    nombre = Column(String(100), nullable=False)

    avisos = relationship("AvisoAdopcion", back_populates="comuna")

class AvisoAdopcion(Base):
    __tablename__ = "aviso_adopcion"

    id = Column(Integer, primary_key=True, autoincrement=True)
    fecha_ingreso = Column(DateTime, nullable=False)
    comuna_id = Column(Integer, ForeignKey("comuna.id"), nullable=False)
    sector = Column(String(100))
    nombre = Column(String(200), nullable=False)
    email = Column(String(100), nullable=False)
    celular = Column(String(15))
    tipo = Column(Enum("gato", "perro", name="tipo_animal"), nullable=False)
    cantidad = Column(Integer, nullable=False)
    edad = Column(Integer, nullable=False)
    unidad_medida = Column(Enum("a", "m", name="unidad_medida"), nullable=False)
    fecha_entrega = Column(DateTime, nullable=False)
    descripcion = Column(Text)

    comuna = relationship("Comuna", back_populates="avisos")
    fotos = relationship("Foto", back_populates="aviso", cascade="all, delete-orphan")
    contactos = relationship("ContactarPor", back_populates="aviso", cascade="all, delete-orphan")


class Foto(Base):
    __tablename__ = "foto"
    id = Column(Integer, primary_key=True, autoincrement=True)
    ruta_archivo = Column(String(300), nullable=False)
    nombre_archivo = Column(String(300), nullable=False)
    actividad_id = Column(Integer, ForeignKey("aviso_adopcion.id"), primary_key=True, nullable=False)
    aviso = relationship("AvisoAdopcion", back_populates="fotos")


class ContactarPor(Base):
    __tablename__ = "contactar_por"
    id = Column(Integer, primary_key=True, autoincrement=True)
    nombre = Column(Enum("whatsapp", "telegram", "X", "instagram", "tiktok", "otra",
                         name="medio_contacto"), nullable=False)
    identificador = Column(String(150), nullable=False)
    actividad_id = Column(Integer, ForeignKey("aviso_adopcion.id"), primary_key=True, nullable=False)

    aviso = relationship("AvisoAdopcion", back_populates="contactos")

def get_last_adoptions(limit=5):
    with SessionLocal() as session:
        return (
            session.query(AvisoAdopcion)
            .options(joinedload(AvisoAdopcion.comuna), joinedload(AvisoAdopcion.fotos))
            .order_by(AvisoAdopcion.fecha_ingreso.desc())
            .limit(limit)
            .all()
        )

def get_adoptions_page(page=1, per_page=5):
    with SessionLocal() as session:
        q = (
            session.query(AvisoAdopcion)
            .options(joinedload(AvisoAdopcion.comuna), joinedload(AvisoAdopcion.fotos))
            .order_by(AvisoAdopcion.fecha_ingreso.desc())
        )
        total = q.count()
        avisos = q.offset((page - 1) * per_page).limit(per_page).all()
        return avisos, total

def get_adoption_by_id(aviso_id: int):
    with SessionLocal() as session:
        return (
            session.query(AvisoAdopcion)
            .options(
                joinedload(AvisoAdopcion.comuna),
                joinedload(AvisoAdopcion.fotos),
                joinedload(AvisoAdopcion.contactos),
            )
            .filter(AvisoAdopcion.id == aviso_id)
            .first()
        )


def serialize_aviso(aviso: AvisoAdopcion):
    def plural(cant, tipo):
        return f"1 {tipo}" if cant == 1 else f"{cant} {'gatos' if tipo=='gato' else 'perros'}"

    def edad_fmt(edad, u):
        if u == "a":
            return "1 año" if edad == 1 else f"{edad} años"
        return "1 mes" if edad == 1 else f"{edad} meses"

    first_photo = aviso.fotos[0] if aviso.fotos else None
    img_url = None
    if first_photo:
        img_url = f"/static/{first_photo.ruta_archivo.strip('/')}/{first_photo.nombre_archivo}"

    return {
        "id": aviso.id,
        "fecha": aviso.fecha_ingreso,
        "fecha_entrega": aviso.fecha_entrega,
        "comuna": aviso.comuna.nombre if aviso.comuna else "",
        "sector": aviso.sector or "",
        "cantidad_tipo": plural(aviso.cantidad, aviso.tipo),
        "edad_fmt": edad_fmt(aviso.edad, aviso.unidad_medida),
        "img_url": img_url,
        "nombre_contacto": aviso.nombre,
        "email": aviso.email,
        "celular": aviso.celular or "",
        "descripcion": aviso.descripcion or "",
        "fotos": [
            f"/static/{f.ruta_archivo.strip('/')}/{f.nombre_archivo}" for f in aviso.fotos
        ],
    }