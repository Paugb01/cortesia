from sqlalchemy import (
    BigInteger, Boolean, CheckConstraint, Column, Date, Enum, ForeignKey,
    Integer, Text, UniqueConstraint, TIMESTAMP, text, String, DateTime
)
from sqlalchemy.orm import relationship, Mapped, mapped_column
from datetime import datetime

# Handle both relative and absolute imports
try:
    from .db import Base
except ImportError:
    from db import Base

import enum

class ContratoAccion(str, enum.Enum):
    CREADO = "CREADO"
    MODIFICADO = "MODIFICADO"
    DEVUELTO = "DEVUELTO"
    ANULADO = "ANULADO"

class Entidad(Base):
    __tablename__ = "entidades"
    id_empresa: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    entidad:    Mapped[str] = mapped_column(Text, nullable=False)
    cif:        Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    direccion:  Mapped[str | None] = mapped_column(Text)
    telefono:   Mapped[str | None] = mapped_column(Text)
    email:      Mapped[str | None] = mapped_column(Text)
    activo:     Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("true"))
    creado_en:  Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

class Cliente(Base):
    __tablename__ = "clientes"
    id_cliente: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    nombre:     Mapped[str] = mapped_column(Text, nullable=False)
    apellido:   Mapped[str | None] = mapped_column(Text)
    dni:        Mapped[str | None] = mapped_column(Text, unique=True)
    domicilio:  Mapped[str | None] = mapped_column(Text)
    poblacion:  Mapped[str | None] = mapped_column(Text)
    provincia:  Mapped[str | None] = mapped_column(Text)
    cp:         Mapped[str | None] = mapped_column(Text)
    telefono:   Mapped[str | None] = mapped_column(Text)
    email:      Mapped[str | None] = mapped_column(Text)
    creado_en:  Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

class Empleado(Base):
    __tablename__ = "empleados"
    id_empleado: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_empresa:  Mapped[int] = mapped_column(ForeignKey("entidades.id_empresa"), nullable=False)
    nombre:      Mapped[str] = mapped_column(Text, nullable=False)
    apellido:    Mapped[str | None] = mapped_column(Text)
    puesto:      Mapped[str | None] = mapped_column(Text)
    activo:      Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("true"))
    creado_en:   Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

    empresa = relationship("Entidad")

class Vehiculo(Base):
    __tablename__ = "vehiculos"
    id_vehiculo: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_empresa:  Mapped[int] = mapped_column(ForeignKey("entidades.id_empresa"), nullable=False)
    marca:    Mapped[str | None] = mapped_column(Text)
    modelo:   Mapped[str] = mapped_column(Text, nullable=False)
    matricula:Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    estado:   Mapped[str] = mapped_column(Text, nullable=False, server_default=text("'disponible'"))
    kms:      Mapped[int | None] = mapped_column(Integer)
    creado_en:Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))
    __table_args__ = (
        CheckConstraint("estado in ('disponible','no disponible','vendido')", name="chk_estado"),
        CheckConstraint("matricula ~ '^[0-9]{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$'", name="chk_matricula_es"),
    )
    
    empresa = relationship("Entidad")

class Contrato(Base):
    __tablename__ = "contratos"
    id_contrato: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_empresa:  Mapped[int] = mapped_column(ForeignKey("entidades.id_empresa"), nullable=False)
    id_cliente:  Mapped[int] = mapped_column(ForeignKey("clientes.id_cliente"), nullable=False)
    id_vehiculo: Mapped[int] = mapped_column(ForeignKey("vehiculos.id_vehiculo"), nullable=False)
    id_empleado: Mapped[int | None] = mapped_column(ForeignKey("empleados.id_empleado"))
    fecha_inicio:  Mapped[str] = mapped_column(Date, nullable=False)
    fecha_prevfin: Mapped[str] = mapped_column(Date, nullable=False)
    fecha_realfin: Mapped[str | None] = mapped_column(Date)
    creado_en:     Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

    empresa    = relationship("Entidad")
    cliente    = relationship("Cliente")
    vehiculo   = relationship("Vehiculo")
    empleado   = relationship("Empleado")

class TipoIncidencia(Base):
    __tablename__ = "tipo_incidencias"
    id_tipo:     Mapped[int] = mapped_column(BigInteger, primary_key=True)
    descripcion: Mapped[str] = mapped_column(Text, nullable=False, unique=True)

class Incidencia(Base):
    __tablename__ = "incidencias"
    id_incidencia: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_contrato:   Mapped[int] = mapped_column(ForeignKey("contratos.id_contrato"), nullable=False)
    id_tipo:       Mapped[int] = mapped_column(ForeignKey("tipo_incidencias.id_tipo"), nullable=False)
    comentarios:   Mapped[str | None] = mapped_column(Text)
    creado_en:     Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

    contrato  = relationship("Contrato")
    tipo      = relationship("TipoIncidencia")

class ContratoImagen(Base):
    __tablename__ = "contrato_imagenes"
    id_imagen:    Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_contrato:  Mapped[int] = mapped_column(ForeignKey("contratos.id_contrato"), nullable=False)
    tipo_imagen:  Mapped[str] = mapped_column(Text, nullable=False)  # 'antes', 'despues', 'danos', 'general'
    filename:     Mapped[str] = mapped_column(Text, nullable=False)
    descripcion:  Mapped[str | None] = mapped_column(Text)
    creado_en:    Mapped[str] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))
    
    __table_args__ = (
        CheckConstraint("tipo_imagen in ('antes','despues','danos','general')", name="chk_tipo_imagen"),
    )

    contrato = relationship("Contrato")

class Usuario(Base):
    __tablename__ = "usuarios"
    id_usuario:     Mapped[int] = mapped_column(BigInteger, primary_key=True)
    username:       Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    email:          Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    password_hash:  Mapped[str] = mapped_column(String(255), nullable=False)
    nombre:         Mapped[str] = mapped_column(String(100), nullable=False)
    apellido:       Mapped[str | None] = mapped_column(String(100))
    rol:            Mapped[str] = mapped_column(String(20), nullable=False, server_default=text("'user'"))
    activo:         Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("true"))
    ultimo_login:   Mapped[datetime | None] = mapped_column(TIMESTAMP(timezone=True))
    creado_en:      Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))
    actualizado_en: Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))

    __table_args__ = (
        CheckConstraint("rol in ('admin','user')", name="chk_usuario_rol"),
    )

class Sesion(Base):
    __tablename__ = "sesiones"
    id_sesion:  Mapped[int] = mapped_column(BigInteger, primary_key=True)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario", ondelete="CASCADE"), nullable=False)
    token:      Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    expira_en:  Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), nullable=False)
    creado_en:  Mapped[datetime] = mapped_column(TIMESTAMP(timezone=True), server_default=text("now()"))
    ip_address: Mapped[str | None] = mapped_column(Text)
    user_agent: Mapped[str | None] = mapped_column(Text)

    usuario = relationship("Usuario")
