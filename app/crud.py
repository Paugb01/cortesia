from sqlalchemy.orm import Session
from sqlalchemy import select, and_
try:
    from . import models
    from .schemas import ClienteIn, ContratoCreate, VehiculoIn
except ImportError:
    import models
    from schemas import ClienteIn, ContratoCreate, VehiculoIn
from fastapi import HTTPException, status

def crear_cliente(db: Session, dto: ClienteIn) -> models.Cliente:
    obj = models.Cliente(**dto.model_dump())
    db.add(obj); db.commit(); db.refresh(obj)
    return obj

def crear_vehiculo(db: Session, dto: VehiculoIn) -> models.Vehiculo:
    # Check if matricula already exists
    existing = db.scalar(
        select(models.Vehiculo).where(models.Vehiculo.matricula == dto.matricula).limit(1)
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un vehículo con esa matrícula"
        )
    
    vehiculo = models.Vehiculo(
        id_empresa=dto.id_empresa,
        marca=dto.marca,
        modelo=dto.modelo,
        matricula=dto.matricula,
        kms=dto.kms,
        estado="disponible"
    )
    db.add(vehiculo)
    db.commit()
    db.refresh(vehiculo)
    return vehiculo

def vehiculos_disponibles(db: Session):
    # disponibles y sin contrato activo
    subq = select(models.Contrato.id_vehiculo).where(models.Contrato.fecha_realfin.is_(None))
    q = select(models.Vehiculo).where(
        models.Vehiculo.estado == "disponible",
        models.Vehiculo.id_vehiculo.not_in(subq)
    )
    return db.scalars(q).all()

def crear_contrato(db: Session, dto: ContratoCreate) -> models.Contrato:
    # 1) comprobar empresa/cliente/vehículo existen
    for model, id_, name in [
        (models.Entidad, dto.id_empresa, "empresa"),
        (models.Cliente, dto.id_cliente, "cliente"),
        (models.Vehiculo, dto.id_vehiculo, "vehiculo"),
    ]:
        if not db.get(model, id_):
            raise HTTPException(status_code=404, detail=f"{name} no encontrada")

    # 2) comprobar que el vehículo está disponible y sin contrato activo
    vehiculo = db.get(models.Vehiculo, dto.id_vehiculo)
    if vehiculo.estado != "disponible":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El vehículo no está disponible"
        )
    
    ya_activo = db.scalar(
        select(models.Contrato)
        .where(and_(models.Contrato.id_vehiculo == dto.id_vehiculo,
                    models.Contrato.fecha_realfin.is_(None)))
        .limit(1)
    )
    if ya_activo:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El vehículo ya tiene un contrato activo"
        )

    contrato = models.Contrato(**dto.model_dump())
    db.add(contrato)

    # 3) marcar vehículo como no disponible
    vehiculo.estado = "no disponible"

    db.commit(); db.refresh(contrato)
    return contrato

def crear_contrato_con_vehiculo(db: Session, dto: ContratoCreate, vehiculo_dto: VehiculoIn = None) -> models.Contrato:
    """
    Create a contract and optionally create a new vehicle if it doesn't exist.
    If vehiculo_dto is provided and the vehicle doesn't exist, it will be created.
    """
    # 1) comprobar empresa/cliente existen
    for model, id_, name in [
        (models.Entidad, dto.id_empresa, "empresa"),
        (models.Cliente, dto.id_cliente, "cliente"),
    ]:
        if not db.get(model, id_):
            raise HTTPException(status_code=404, detail=f"{name} no encontrada")

    # 2) comprobar si el vehículo existe
    vehiculo = db.get(models.Vehiculo, dto.id_vehiculo)
    
    # Si no existe el vehículo y tenemos datos para crearlo
    if not vehiculo and vehiculo_dto:
        vehiculo = crear_vehiculo(db, vehiculo_dto)
        dto.id_vehiculo = vehiculo.id_vehiculo
    elif not vehiculo:
        raise HTTPException(status_code=404, detail="vehiculo no encontrado")

    # 3) comprobar que el vehículo está disponible y sin contrato activo
    if vehiculo.estado != "disponible":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El vehículo no está disponible"
        )
    
    ya_activo = db.scalar(
        select(models.Contrato)
        .where(and_(models.Contrato.id_vehiculo == vehiculo.id_vehiculo,
                    models.Contrato.fecha_realfin.is_(None)))
        .limit(1)
    )
    if ya_activo:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El vehículo ya tiene un contrato activo"
        )

    # 4) crear contrato
    contrato = models.Contrato(**dto.model_dump())
    db.add(contrato)

    # 5) marcar vehículo como no disponible
    vehiculo.estado = "no disponible"

    db.commit(); db.refresh(contrato)
    return contrato

def devolver_contrato(db: Session, id_contrato: int, fecha_realfin, kms_devolucion: int | None = None):
    contrato = db.get(models.Contrato, id_contrato)
    if not contrato:
        raise HTTPException(404, "Contrato no encontrado")
    if contrato.fecha_realfin is not None:
        raise HTTPException(409, "El contrato ya fue devuelto")

    if fecha_realfin < contrato.fecha_inicio:
        raise HTTPException(400, "fecha_realfin no puede ser anterior a fecha_inicio")

    contrato.fecha_realfin = fecha_realfin
    
    # liberar vehículo - marcar como disponible
    vehiculo = db.get(models.Vehiculo, contrato.id_vehiculo)
    vehiculo.estado = "disponible"
    
    # actualizar kilómetros si se proporciona
    if kms_devolucion is not None:
        vehiculo.kms = kms_devolucion

    db.commit(); db.refresh(contrato)
    return contrato
