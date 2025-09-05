from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

# Handle both relative and absolute imports
try:
    from .db import Base, engine, get_db
    from . import models, crud
    from .schemas import (
        EmpresaOut, VehiculoOut, ClienteIn, ClienteOut, VehiculoIn,
        ContratoCreate, ContratoOut, DevolucionUpdate
    )
except ImportError:
    # Fallback to absolute imports when running directly
    from db import Base, engine, get_db
    import models, crud
    from schemas import (
        EmpresaOut, VehiculoOut, ClienteIn, ClienteOut, VehiculoIn,
        ContratoCreate, ContratoOut, DevolucionUpdate
    )

import os

# Crear tablas si no existen (útil en piloto; en prod usar migraciones)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Contratos Vehículo de Cortesía")

# CORS
origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8080").split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["*"],
    allow_credentials=True,
)

# ------ Health Check Endpoint ------

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "cortesia-api"}

# ------ Endpoints básicos para el formulario ------

@app.get("/empresas", response_model=list[EmpresaOut])
def listar_empresas(db: Session = Depends(get_db)):
    q = db.query(models.Entidad.id_empresa, models.Entidad.entidad).filter(models.Entidad.activo == True)
    return [{"id_empresa": r[0], "entidad": r[1]} for r in q.all()]

@app.get("/vehiculos/disponibles", response_model=list[VehiculoOut])
def vehiculos_disponibles(db: Session = Depends(get_db)):
    rows = crud.vehiculos_disponibles(db)
    return [{"id_vehiculo": v.id_vehiculo, "modelo": v.modelo, "matricula": v.matricula} for v in rows]

@app.post("/vehiculos", response_model=VehiculoOut, status_code=201)
def crear_vehiculo(dto: VehiculoIn, db: Session = Depends(get_db)):
    vehiculo = crud.crear_vehiculo(db, dto)
    return VehiculoOut(
        id_vehiculo=vehiculo.id_vehiculo,
        modelo=vehiculo.modelo,
        matricula=vehiculo.matricula
    )

@app.post("/clientes", response_model=ClienteOut, status_code=201)
def crear_cliente(dto: ClienteIn, db: Session = Depends(get_db)):
    cli = crud.crear_cliente(db, dto)
    return ClienteOut(id_cliente=cli.id_cliente, **dto.model_dump())

@app.post("/contratos", response_model=ContratoOut, status_code=201)
def crear_contrato(dto: ContratoCreate, db: Session = Depends(get_db)):
    c = crud.crear_contrato(db, dto)
    return ContratoOut(
        id_contrato=c.id_contrato,
        id_empresa=c.id_empresa,
        id_cliente=c.id_cliente,
        id_vehiculo=c.id_vehiculo,
        fecha_inicio=c.fecha_inicio,
        fecha_prevfin=c.fecha_prevfin,
        fecha_realfin=c.fecha_realfin,
    )

@app.patch("/contratos/{id_contrato}/devolver", response_model=ContratoOut)
def devolver(id_contrato: int, body: DevolucionUpdate, db: Session = Depends(get_db)):
    c = crud.devolver_contrato(db, id_contrato, body.fecha_realfin)
    return ContratoOut(
        id_contrato=c.id_contrato,
        id_empresa=c.id_empresa,
        id_cliente=c.id_cliente,
        id_vehiculo=c.id_vehiculo,
        fecha_inicio=c.fecha_inicio,
        fecha_prevfin=c.fecha_prevfin,
        fecha_realfin=c.fecha_realfin,
    )
