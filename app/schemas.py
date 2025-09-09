from pydantic import BaseModel, Field, field_validator, EmailStr
from datetime import date, datetime
import re

MATRICULA_RE = re.compile(r"^[0-9]{4}[A-Z]{3}$")

# --------- Entidades sencillas (solo lo necesario para el formulario) ----------
class EmpresaOut(BaseModel):
    id_empresa: int
    entidad: str

class VehiculoOut(BaseModel):
    id_vehiculo: int
    modelo: str
    matricula: str

class VehiculoIn(BaseModel):
    id_empresa: int
    marca: str | None = None
    modelo: str
    matricula: str
    kms: int | None = None

    @field_validator("matricula")
    @classmethod
    def _chk_matricula(cls, v):
        if not MATRICULA_RE.match(v):
            raise ValueError("Formato de matrícula no válido")
        return v

class ClienteIn(BaseModel):
    nombre: str
    apellido: str | None = None
    dni: str | None = None
    domicilio: str | None = None
    poblacion: str | None = None
    provincia: str | None = None
    cp: str | None = None
    telefono: str | None = None
    email: str | None = None

class ClienteOut(ClienteIn):
    id_cliente: int

class ContratoCreate(BaseModel):
    id_empresa: int
    id_cliente: int
    id_vehiculo: int
    id_empleado: int | None = None
    fecha_inicio: date
    fecha_prevfin: date

    @field_validator("fecha_prevfin")
    @classmethod
    def _chk_fechas(cls, v, info):
        # Fast check; Postgres también tiene CHECK
        if "fecha_inicio" in info.data and v < info.data["fecha_inicio"]:
            raise ValueError("fecha_prevfin debe ser >= fecha_inicio")
        return v

class ContratoOut(BaseModel):
    id_contrato: int
    id_empresa: int
    id_cliente: int
    id_vehiculo: int
    fecha_inicio: date
    fecha_prevfin: date
    fecha_realfin: date | None = None

class DevolucionUpdate(BaseModel):
    fecha_realfin: date
    kms_devolucion: int | None = None

class ContratoImagenOut(BaseModel):
    id_imagen: int
    id_contrato: int
    tipo_imagen: str
    filename: str
    descripcion: str | None = None
    creado_en: str

class ContratoImagenUpload(BaseModel):
    tipo_imagen: str = Field(..., description="Tipo de imagen: antes, despues, danos, general")
    descripcion: str | None = None

    @field_validator("tipo_imagen")
    @classmethod
    def _chk_tipo_imagen(cls, v):
        if v not in ["antes", "despues", "danos", "general"]:
            raise ValueError("tipo_imagen debe ser: antes, despues, danos, general")
        return v

# --------- Authentication Schemas ----------
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)

class LoginResponse(BaseModel):
    success: bool
    message: str
    token: str | None = None
    user: dict | None = None

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    nombre: str = Field(..., min_length=1, max_length=100)
    apellido: str | None = Field(None, max_length=100)
    rol: str = Field("user", pattern="^(admin|user)$")

class UserOut(BaseModel):
    id_usuario: int
    username: str
    email: str
    nombre: str
    apellido: str | None
    rol: str
    activo: bool
    ultimo_login: datetime | None
    creado_en: datetime

class UserUpdate(BaseModel):
    email: EmailStr | None = None
    nombre: str | None = Field(None, min_length=1, max_length=100)
    apellido: str | None = Field(None, max_length=100)
    rol: str | None = Field(None, pattern="^(admin|user)$")
    activo: bool | None = None

class PasswordChange(BaseModel):
    current_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6)

class SessionInfo(BaseModel):
    user: UserOut
    expires_at: datetime
