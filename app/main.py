from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Form, Request, Cookie, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, HTMLResponse, FileResponse
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, List, Optional
import base64
import json
import os
import requests
import uuid
import shutil
from pathlib import Path
from PIL import Image

# Handle both relative and absolute imports
try:
    from .db import Base, engine, get_db
    from . import models, crud
    from .schemas import (
        EmpresaOut, VehiculoOut, ClienteIn, ClienteOut, VehiculoIn,
        ContratoCreate, ContratoOut, DevolucionUpdate, ContratoImagenOut, ContratoImagenUpload,
        LoginRequest, LoginResponse, UserCreate, UserOut, UserUpdate, SessionInfo
    )
    from .pdf_generator import ContractPDFGenerator
    from .auth import AuthService
except ImportError:
    # Fallback to absolute imports when running directly
    from db import Base, engine, get_db
    import models, crud
    from schemas import (
        EmpresaOut, VehiculoOut, ClienteIn, ClienteOut, VehiculoIn,
        ContratoCreate, ContratoOut, DevolucionUpdate, ContratoImagenOut, ContratoImagenUpload,
        LoginRequest, LoginResponse, UserCreate, UserOut, UserUpdate, SessionInfo
    )
    from pdf_generator import ContractPDFGenerator
    from auth import AuthService

import os

# Crear tablas si no existen (útil en piloto; en prod usar migraciones)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Contratos Vehículo de Cortesía")

# CORS
origins = ["http://localhost", "http://localhost:80", "http://127.0.0.1", "http://127.0.0.1:80"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    allow_credentials=True,
)

# ------ Authentication Dependencies ------

async def get_current_user(
    request: Request, 
    db: Session = Depends(get_db),
    auth_token: Optional[str] = Cookie(None, alias="auth_token")
) -> models.Usuario:
    """Get current authenticated user"""
    if not auth_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No authentication token provided"
        )
    
    user = AuthService.get_current_user(db, auth_token)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token"
        )
    
    return user

async def get_admin_user(current_user: models.Usuario = Depends(get_current_user)) -> models.Usuario:
    """Get current user and verify admin role"""
    if current_user.rol != 'admin':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    return current_user

# ------ Authentication Endpoints ------

@app.post("/auth/login", response_model=LoginResponse)
def login(login_data: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    """Authenticate user and create session"""
    try:
        # Get client IP and user agent
        ip_address = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")
        
        # Authenticate user
        result = AuthService.authenticate_user(db, login_data, ip_address, user_agent)
        if not result:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials"
            )
        
        user, token = result
        
        # Set authentication cookie (7 days expiry)
        response.set_cookie(
            key="auth_token",
            value=token,
            max_age=7 * 24 * 60 * 60,  # 7 days in seconds
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax"
        )
        
        # Return response
        login_response = LoginResponse(
            success=True,
            message="Login successful",
            token=token,
            user={
                "id_usuario": user.id_usuario,
                "username": user.username,
                "nombre": user.nombre,
                "apellido": user.apellido,
                "rol": user.rol
            }
        )
        
        return login_response
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Login failed")

@app.post("/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db), auth_token: Optional[str] = Cookie(None, alias="auth_token")):
    """Logout user and invalidate session"""
    if auth_token:
        AuthService.logout_user(db, auth_token)
    
    # Clear authentication cookie
    response.delete_cookie(key="auth_token", path="/")
    
    return {"success": True, "message": "Logged out successfully"}

@app.get("/auth/me", response_model=UserOut)
def get_current_user_info(current_user: models.Usuario = Depends(get_current_user)):
    """Get current user information"""
    return current_user

@app.post("/auth/users", response_model=UserOut)
def create_user(user_data: UserCreate, admin_user: models.Usuario = Depends(get_admin_user), db: Session = Depends(get_db)):
    """Create new user (admin only)"""
    try:
        new_user = AuthService.create_user(db, user_data)
        return new_user
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@app.get("/auth/users", response_model=List[UserOut])
def list_users(admin_user: models.Usuario = Depends(get_admin_user), db: Session = Depends(get_db)):
    """List all users (admin only)"""
    return AuthService.get_all_users(db)

@app.patch("/auth/users/{user_id}/toggle")
def toggle_user_status(user_id: int, admin_user: models.Usuario = Depends(get_admin_user), db: Session = Depends(get_db)):
    """Toggle user active status (admin only)"""
    user = AuthService.toggle_user_status(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return {"success": True, "user": user}

@app.delete("/auth/users/{user_id}")
def delete_user(user_id: int, admin_user: models.Usuario = Depends(get_admin_user), db: Session = Depends(get_db)):
    """Delete user (admin only)"""
    if AuthService.delete_user(db, user_id):
        return {"success": True, "message": "User deleted successfully"}
    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete user")

# ------ Health Check Endpoint ------

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "cortesia-api"}

# ------ Static File Routes ------

@app.get("/static/{filename}")
def serve_static(filename: str):
    """Serve static files"""
    file_path = f"misc/{filename}"
    if os.path.exists(file_path):
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="File not found")

@app.get("/", response_class=HTMLResponse)
def main_page():
    """Serve the main application page"""
    try:
        with open("frontend/index.html", "r", encoding="utf-8") as file:
            return HTMLResponse(content=file.read(), status_code=200)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Main page not found")

@app.get("/app.js")
def serve_app_js():
    """Serve the main application JavaScript"""
    try:
        return FileResponse("frontend/app.js", media_type="application/javascript")
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="App JavaScript not found")

# ------ Endpoints básicos para el formulario ------

@app.get("/empresas", response_model=list[EmpresaOut])
def listar_empresas(db: Session = Depends(get_db)):
    q = db.query(models.Entidad.id_empresa, models.Entidad.entidad).filter(models.Entidad.activo == True)
    return [{"id_empresa": r[0], "entidad": r[1]} for r in q.all()]

@app.get("/vehiculos/disponibles/{id_empresa}", response_model=list[VehiculoOut])
def vehiculos_disponibles_empresa(id_empresa: int, db: Session = Depends(get_db)):
    # Get vehicles that belong to the company and are available
    available_vehicles = []
    vehicles = db.query(models.Vehiculo).filter(
        models.Vehiculo.id_empresa == id_empresa,
        models.Vehiculo.estado == 'disponible'
    ).all()
    
    for v in vehicles:
        # Check if vehicle has active contracts
        active_contract = db.query(models.Contrato).filter(
            models.Contrato.id_vehiculo == v.id_vehiculo,
            models.Contrato.fecha_realfin == None
        ).first()
        
        if not active_contract:
            available_vehicles.append(v)
    
    return [{"id_vehiculo": v.id_vehiculo, "modelo": v.modelo, "matricula": v.matricula} for v in available_vehicles]

@app.get("/vehiculos/disponibles", response_model=list[VehiculoOut])
def vehiculos_disponibles_todos(db: Session = Depends(get_db)):
    rows = crud.vehiculos_disponibles(db)
    return [{"id_vehiculo": v.id_vehiculo, "modelo": v.modelo, "matricula": v.matricula} for v in rows]

@app.get("/vehiculos")
def listar_todos_vehiculos(db: Session = Depends(get_db)):
    # Get all vehicles with their contract status and company info
    query = db.query(
        models.Vehiculo.id_vehiculo,
        models.Vehiculo.id_empresa,
        models.Vehiculo.marca,
        models.Vehiculo.modelo,
        models.Vehiculo.matricula,
        models.Vehiculo.estado,
        models.Vehiculo.kms,
        models.Vehiculo.creado_en
    ).all()
    
    vehiculos = []
    for v in query:
        # Get company info
        empresa = db.query(models.Entidad).filter(models.Entidad.id_empresa == v.id_empresa).first()
        
        # Check if vehicle has active contracts
        contrato_activo = db.query(models.Contrato).filter(
            models.Contrato.id_vehiculo == v.id_vehiculo,
            models.Contrato.fecha_realfin == None
        ).first()
        
        vehiculo_data = {
            "id_vehiculo": v.id_vehiculo,
            "id_empresa": v.id_empresa,
            "empresa": empresa.entidad if empresa else "N/A",
            "marca": v.marca,
            "modelo": v.modelo,
            "matricula": v.matricula,
            "estado": v.estado,
            "kms": v.kms,
            "creado_en": v.creado_en.isoformat() if v.creado_en else None,
            "en_uso": contrato_activo is not None,
            "contrato_activo": None
        }
        
        if contrato_activo:
            # Get client and company info for active contract
            cliente = db.query(models.Cliente).filter(models.Cliente.id_cliente == contrato_activo.id_cliente).first()
            empresa_contrato = db.query(models.Entidad).filter(models.Entidad.id_empresa == contrato_activo.id_empresa).first()
            
            vehiculo_data["contrato_activo"] = {
                "id_contrato": contrato_activo.id_contrato,
                "cliente": f"{cliente.nombre} {cliente.apellido or ''}".strip() if cliente else "N/A",
                "empresa": empresa_contrato.entidad if empresa_contrato else "N/A",
                "fecha_inicio": contrato_activo.fecha_inicio.isoformat() if contrato_activo.fecha_inicio else None,
                "fecha_prevfin": contrato_activo.fecha_prevfin.isoformat() if contrato_activo.fecha_prevfin else None
            }
        
        vehiculos.append(vehiculo_data)
    
    return vehiculos

@app.post("/vehiculos", response_model=VehiculoOut, status_code=201)
def crear_vehiculo(dto: VehiculoIn, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    vehiculo = crud.crear_vehiculo(db, dto)
    return VehiculoOut(
        id_vehiculo=vehiculo.id_vehiculo,
        modelo=vehiculo.modelo,
        matricula=vehiculo.matricula
    )

@app.patch("/vehiculos/{id_vehiculo}/vender")
def marcar_vehiculo_vendido(id_vehiculo: int, db: Session = Depends(get_db)):
    # Check if vehicle exists
    vehiculo = db.query(models.Vehiculo).filter(models.Vehiculo.id_vehiculo == id_vehiculo).first()
    if not vehiculo:
        raise HTTPException(status_code=404, detail="Vehículo no encontrado")
    
    # Check if vehicle has active contracts
    contrato_activo = db.query(models.Contrato).filter(
        models.Contrato.id_vehiculo == id_vehiculo,
        models.Contrato.fecha_realfin == None
    ).first()
    
    if contrato_activo:
        raise HTTPException(status_code=400, detail="No se puede vender un vehículo con contrato activo")
    
    # Update vehicle status to sold
    vehiculo.estado = "vendido"
    db.commit()
    db.refresh(vehiculo)
    
    return {
        "message": "Vehículo marcado como vendido",
        "id_vehiculo": vehiculo.id_vehiculo,
        "matricula": vehiculo.matricula,
        "estado": vehiculo.estado
    }

@app.post("/clientes", response_model=ClienteOut, status_code=201)
def crear_cliente(dto: ClienteIn, db: Session = Depends(get_db)):
    cli = crud.crear_cliente(db, dto)
    return ClienteOut(id_cliente=cli.id_cliente, **dto.model_dump())

@app.post("/contratos", response_model=ContratoOut, status_code=201)
def crear_contrato(dto: ContratoCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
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
    c = crud.devolver_contrato(db, id_contrato, body.fecha_realfin, body.kms_devolucion)
    return ContratoOut(
        id_contrato=c.id_contrato,
        id_empresa=c.id_empresa,
        id_cliente=c.id_cliente,
        id_vehiculo=c.id_vehiculo,
        fecha_inicio=c.fecha_inicio,
        fecha_prevfin=c.fecha_prevfin,
        fecha_realfin=c.fecha_realfin,
    )

@app.get("/contratos/activos")
def listar_contratos_activos(db: Session = Depends(get_db)):
    """Get all active contracts with detailed information"""
    contratos_activos = db.query(models.Contrato).filter(
        models.Contrato.fecha_realfin == None
    ).all()
    
    result = []
    for c in contratos_activos:
        # Get related data
        cliente = db.query(models.Cliente).filter(models.Cliente.id_cliente == c.id_cliente).first()
        vehiculo = db.query(models.Vehiculo).filter(models.Vehiculo.id_vehiculo == c.id_vehiculo).first()
        empresa = db.query(models.Entidad).filter(models.Entidad.id_empresa == c.id_empresa).first()
        empleado = None
        if c.id_empleado:
            empleado = db.query(models.Empleado).filter(models.Empleado.id_empleado == c.id_empleado).first()
        
        contract_data = {
            "id_contrato": c.id_contrato,
            "fecha_inicio": c.fecha_inicio,
            "fecha_prevfin": c.fecha_prevfin,
            "cliente": {
                "nombre": cliente.nombre,
                "apellido": cliente.apellido,
                "telefono": cliente.telefono,
                "email": cliente.email
            } if cliente else None,
            "vehiculo": {
                "id_vehiculo": vehiculo.id_vehiculo,
                "modelo": vehiculo.modelo,
                "matricula": vehiculo.matricula,
                "marca": vehiculo.marca,
                "kms": vehiculo.kms
            } if vehiculo else None,
            "empresa": {
                "entidad": empresa.entidad
            } if empresa else None,
            "empleado": {
                "nombre": empleado.nombre,
                "apellido": empleado.apellido
            } if empleado else None,
            "dias_activo": (datetime.now().date() - c.fecha_inicio).days,
            "dias_restantes": (c.fecha_prevfin - datetime.now().date()).days
        }
        result.append(contract_data)
    
    return result

@app.patch("/contratos/{id_contrato}/extender")
def extender_contrato(id_contrato: int, nueva_fecha: dict, db: Session = Depends(get_db)):
    """Extend contract end date"""
    nueva_fecha_fin = nueva_fecha.get('nueva_fecha_fin')
    
    if not nueva_fecha_fin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="nueva_fecha_fin es requerida"
        )
    
    # Find the contract
    contrato = db.query(models.Contrato).filter(
        models.Contrato.id_contrato == id_contrato,
        models.Contrato.fecha_realfin == None  # Only active contracts
    ).first()
    
    if not contrato:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contrato activo no encontrado"
        )
    
    # Validate new date is in the future
    try:
        nueva_fecha_obj = datetime.strptime(nueva_fecha_fin, '%Y-%m-%d').date()
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de fecha inválido. Use YYYY-MM-DD"
        )
    
    if nueva_fecha_obj <= contrato.fecha_prevfin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La nueva fecha debe ser posterior a la fecha actual de fin"
        )
    
    # Update the contract
    contrato.fecha_prevfin = nueva_fecha_obj
    db.commit()
    db.refresh(contrato)
    
    return {
        "id_contrato": contrato.id_contrato,
        "id_empresa": contrato.id_empresa,
        "id_cliente": contrato.id_cliente,
        "id_vehiculo": contrato.id_vehiculo,
        "fecha_inicio": contrato.fecha_inicio,
        "fecha_prevfin": contrato.fecha_prevfin,
        "fecha_realfin": contrato.fecha_realfin
    }

# Initialize PDF generator
pdf_generator = ContractPDFGenerator()

@app.get("/contratos/{contrato_id}/pdf")
def generate_contract_pdf(contrato_id: int, signed: bool = False, db: Session = Depends(get_db)):
    """Generate PDF contract for a specific contract, optionally with digital signature"""
    
    # Get contract with all related data
    contrato = db.query(models.Contrato)\
        .filter(models.Contrato.id_contrato == contrato_id)\
        .first()
    
    if not contrato:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contrato no encontrado"
        )
    
    # Get related entities
    empresa = db.query(models.Entidad)\
        .filter(models.Entidad.id_empresa == contrato.id_empresa)\
        .first()
    
    cliente = db.query(models.Cliente)\
        .filter(models.Cliente.id_cliente == contrato.id_cliente)\
        .first()
    
    vehiculo = db.query(models.Vehiculo)\
        .filter(models.Vehiculo.id_vehiculo == contrato.id_vehiculo)\
        .first()
    
    # Prepare contract data for PDF
    contract_data = {
        'id_contrato': contrato.id_contrato,
        'fecha_inicio': contrato.fecha_inicio.strftime('%d/%m/%Y') if contrato.fecha_inicio else 'N/A',
        'fecha_prevfin': contrato.fecha_prevfin.strftime('%d/%m/%Y') if contrato.fecha_prevfin else 'N/A',
        
        # Company data
        'empresa': empresa.entidad if empresa else 'N/A',
        'empresa_cif': empresa.cif if empresa else 'N/A',
        'empresa_direccion': empresa.direccion if empresa else 'N/A',
        'empresa_telefono': empresa.telefono if empresa else 'N/A',
        'empresa_email': empresa.email if empresa else 'N/A',
        
        # Client data
        'cliente_nombre': cliente.nombre if cliente else 'N/A',
        'cliente_apellido': cliente.apellido if cliente else '',
        'cliente_dni': cliente.dni if cliente else 'N/A',
        'cliente_domicilio': cliente.domicilio if cliente else 'N/A',
        'cliente_poblacion': cliente.poblacion if cliente else 'N/A',
        'cliente_provincia': cliente.provincia if cliente else 'N/A',
        'cliente_cp': cliente.cp if cliente else 'N/A',
        'cliente_telefono': cliente.telefono if cliente else 'N/A',
        'cliente_email': cliente.email if cliente else 'N/A',
        
        # Vehicle data
        'vehiculo_marca': vehiculo.marca if vehiculo else 'N/A',
        'vehiculo_modelo': vehiculo.modelo if vehiculo else 'N/A',
        'vehiculo_matricula': vehiculo.matricula if vehiculo else 'N/A',
        'vehiculo_kms': vehiculo.kms if vehiculo else 'N/A',
        'vehiculo_estado': vehiculo.estado if vehiculo else 'N/A'
    }
    
    # Always check for client signature - include it in both signed and unsigned PDFs
    client_signature_data = None
    has_signature = False
    signature_type = None
    
    # Check for canvas signature
    canvas_signature_file = f"/var/signatures/contract_{contrato_id}_signature.png"
    docuseal_signature_file = f"/var/signatures/contract_{contrato_id}_docuseal.json"
    
    if os.path.exists(docuseal_signature_file):
        has_signature = True
        signature_type = "docuseal"
        # For DocuSeal, we don't need image path since it's handled by DocuSeal
        client_signature_data = {
            'signature_type': 'docuseal',
            'signed_at': datetime.now().isoformat()
        }
        print(f"Found DocuSeal signature: {docuseal_signature_file}")
    elif os.path.exists(canvas_signature_file):
        has_signature = True
        signature_type = "canvas"
        client_signature_data = {
            'signature_type': 'canvas',
            'signature_image_path': canvas_signature_file,
            'signed_at': datetime.now().isoformat()
        }
        print(f"Found canvas signature: {canvas_signature_file}")
    else:
        print(f"No signature found for contract {contrato_id}")
    
    # Don't allow signed PDF generation if no signature exists
    if signed and not has_signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede generar PDF firmado - el cliente aún no ha firmado el contrato"
        )
    
    # Generate PDF
    try:
        pdf_buffer = pdf_generator.generate_contract_pdf(
            contract_data, 
            include_client_signature=has_signature,  # Always include signature if it exists
            client_signature_data=client_signature_data,
            digitally_sign=signed  # Apply digital signature only if explicitly requested
        )
        
        # Determine filename
        filename = f"contrato_{contrato_id}{'_firmado' if signed and has_signature else ''}.pdf"
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generando PDF: {str(e)}"
        )

@app.get("/contratos/{contrato_id}/signature", response_class=HTMLResponse)
def show_signature_pad(contrato_id: int, db: Session = Depends(get_db)):
    """Show digital signature pad for contract signing"""
    
    # Verify contract exists
    contrato = db.query(models.Contrato)\
        .filter(models.Contrato.id_contrato == contrato_id)\
        .first()
    
    if not contrato:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contrato no encontrado"
        )
    
    # Generate signature pad HTML
    signature_html = pdf_generator.generate_signature_pad_html(contrato_id)
    
    return HTMLResponse(content=signature_html, status_code=200)

@app.get("/contratos/{contrato_id}/signature-status")
async def get_contract_signature_status(contrato_id: int, db: Session = Depends(get_db)):
    """Check if a contract has a client signature (canvas or DocuSeal)"""
    contrato = db.query(models.Contrato).filter(models.Contrato.id_contrato == contrato_id).first()
    if not contrato:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contrato no encontrado"
        )
    
    # Check for canvas signature file
    canvas_signature_file = f"/var/signatures/contract_{contrato_id}_signature.png"
    has_canvas_signature = os.path.exists(canvas_signature_file)
    
    # Check for DocuSeal signature file
    docuseal_signature_file = f"/var/signatures/contract_{contrato_id}_docuseal.json"
    has_docuseal_signature = os.path.exists(docuseal_signature_file)
    
    has_signature = has_canvas_signature or has_docuseal_signature
    signature_type = None
    signature_file = None
    
    if has_docuseal_signature:
        signature_type = "docuseal"
        signature_file = docuseal_signature_file
    elif has_canvas_signature:
        signature_type = "canvas"
        signature_file = canvas_signature_file
    
    return {
        "contract_id": contrato_id,
        "has_signature": has_signature,
        "signature_type": signature_type,
        "signature_file": signature_file,
        "has_canvas_signature": has_canvas_signature,
        "has_docuseal_signature": has_docuseal_signature
    }

@app.get("/contratos/{contrato_id}/docuseal")
async def create_docuseal_template_disabled(contrato_id: int, db: Session = Depends(get_db)):
    """DocuSeal template creation - DISABLED, using pypdf instead"""
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="DocuSeal integration disabled - using pypdf signature overlay instead"
    )
    
    try:
        # Generate base contract PDF (unsigned version)
        contract_data = {
            'id_contrato': contrato.id,
            'fecha_inicio': contrato.fecha_inicio.strftime('%d/%m/%Y'),
            'fecha_fin': contrato.fecha_fin.strftime('%d/%m/%Y'),
            'cliente_nombre': f"{contrato.cliente.nombre} {contrato.cliente.apellidos}",
            'cliente_dni': contrato.cliente.dni,
            'cliente_email': contrato.cliente.email,
            'cliente_telefono': contrato.cliente.telefono,
            'empresa_nombre': contrato.empresa.nombre,
            'empresa_cif': contrato.empresa.cif,
            'empresa_telefono': contrato.empresa.telefono,
            'empresa_email': contrato.empresa.email,
            'vehiculo_marca': contrato.vehiculo.marca if contrato.vehiculo else 'N/A',
            'vehiculo_modelo': contrato.vehiculo.modelo if contrato.vehiculo else 'N/A',
            'vehiculo_matricula': contrato.vehiculo.matricula if contrato.vehiculo else 'N/A',
            'vehiculo_año': str(contrato.vehiculo.año) if contrato.vehiculo else 'N/A',
            'vehiculo_kms': contrato.vehiculo.kms if contrato.vehiculo else 'N/A',
            'vehiculo_estado': contrato.vehiculo.estado if contrato.vehiculo else 'N/A'
        }
        
        # Generate unsigned PDF for DocuSeal template
        pdf_generator = ContractPDFGenerator()
        pdf_buffer = pdf_generator.generate_contract_pdf(
            contract_data, 
            include_client_signature=False,  # DocuSeal will handle signatures
            client_signature_data=None,
            digitally_sign=False  # DocuSeal will handle digital signing
        )
        
        # Save PDF temporarily for DocuSeal upload
        import tempfile
        import base64
        
        with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_file:
            temp_file.write(pdf_buffer.getvalue())
            temp_file_path = temp_file.name
        
        # For now, return the template configuration
        # In a real implementation, you would upload this to DocuSeal API
        return {
            "success": True,
            "contract_id": contrato_id,
            "template_url": f"https://docuseal.com/template/{contrato_id}",  # Mock URL
            "client_info": {
                "name": contract_data['cliente_nombre'],
                "email": contract_data['cliente_email']
            },
            "temp_pdf_path": temp_file_path
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating DocuSeal template: {str(e)}"
        )

@app.post("/contratos/{contrato_id}/docuseal-complete")
async def handle_docuseal_complete_disabled(contrato_id: int, completion_data: Dict, db: Session = Depends(get_db)):
    """DocuSeal completion handler - DISABLED, using pypdf instead"""
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="DocuSeal integration disabled - using pypdf signature overlay instead"
    )
    
    try:
        print(f"DEBUG DOCUSEAL: Processing signature completion for contract {contrato_id}")
        print(f"DEBUG DOCUSEAL: Completion data: {completion_data}")
        
        # Save DocuSeal signature information
        signature_info = {
            "contract_id": contrato_id,
            "docuseal_data": completion_data,
            "completed_at": datetime.now().isoformat(),
            "signed": True
        }
        
        # Create a flag file to indicate the contract has been signed via DocuSeal
        signatures_dir = "/var/signatures"
        os.makedirs(signatures_dir, exist_ok=True)
        
        docuseal_flag_file = os.path.join(signatures_dir, f"contract_{contrato_id}_docuseal.json")
        with open(docuseal_flag_file, 'w') as f:
            json.dump(signature_info, f)
        
        print(f"DEBUG DOCUSEAL: Signature info saved to {docuseal_flag_file}")
        
        return {
            "success": True,
            "message": "Firma DocuSeal procesada exitosamente",
            "contract_id": contrato_id,
            "completed_at": signature_info["completed_at"]
        }
        
    except Exception as e:
        print(f"ERROR DOCUSEAL: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error procesando firma DocuSeal: {str(e)}"
        )

@app.post("/contratos/{contrato_id}/signature")
def save_contract_signature(contrato_id: int, signature_data: Dict, db: Session = Depends(get_db)):
    """Save client's digital signature for contract"""
    
    # Verify contract exists
    contrato = db.query(models.Contrato)\
        .filter(models.Contrato.id_contrato == contrato_id)\
        .first()
    
    if not contrato:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contrato no encontrado"
        )
    
    try:
        # Extract signature image data (base64)
        signature_base64 = signature_data.get('signature', '')
        timestamp = signature_data.get('timestamp', datetime.now().isoformat())
        
        print(f"DEBUG: Saving signature for contract {contrato_id}")
        print(f"DEBUG: Signature data length: {len(signature_base64)}")
        
        # Save signature to file system (using var signatures directory)
        import os
        import base64
        
        # Create signatures directory in var (writable by appuser)
        signatures_dir = "/var/signatures"
        print(f"DEBUG: Creating directory: {signatures_dir}")
        os.makedirs(signatures_dir, exist_ok=True)
        
        # Save signature as PNG file
        signature_filename = f"contract_{contrato_id}_signature.png"
        signature_path = os.path.join(signatures_dir, signature_filename)
        print(f"DEBUG: Saving signature to: {signature_path}")
        
        # Decode base64 signature and save as image
        if signature_base64.startswith('data:image/png;base64,'):
            signature_base64 = signature_base64.replace('data:image/png;base64,', '')
        
        with open(signature_path, 'wb') as f:
            f.write(base64.b64decode(signature_base64))
        
        print(f"DEBUG: Signature saved successfully to {signature_path}")
        
        # Verify file was created
        if os.path.exists(signature_path):
            file_size = os.path.getsize(signature_path)
            print(f"DEBUG: Signature file created, size: {file_size} bytes")
        else:
            print(f"DEBUG: ERROR - Signature file was not created!")
        
        # Store signature info (could be enhanced with a signatures table)
        signature_info = {
            "contract_id": contrato_id,
            "signature_file": signature_path,
            "timestamp": timestamp,
            "signed": True
        }
        
        # You could store this in database here
        
        return {
            "success": True,
            "message": "Firma guardada exitosamente",
            "contract_id": contrato_id,
            "timestamp": timestamp,
            "signature_file": signature_filename,
            "debug_path": signature_path
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"Error al guardar la firma: {str(e)}"
        }

@app.get("/contratos/{contrato_id}/signed-pdf")
def generate_signed_contract_pdf(contrato_id: int, db: Session = Depends(get_db)):
    """Generate final signed PDF contract"""
    
    # This endpoint would combine the original contract PDF with saved signatures
    # For demo purposes, this returns the same PDF as the unsigned version
    return generate_contract_pdf(contrato_id, db)

# ------ Contract Image Management Endpoints ------

def validate_image_file(file: UploadFile) -> bool:
    """Validate if the uploaded file is a valid image"""
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    max_size = 10 * 1024 * 1024  # 10MB
    
    if file.content_type not in allowed_types:
        return False
    
    if file.size and file.size > max_size:
        return False
        
    return True

def save_contract_image(contract_id: int, file: UploadFile, image_type: str, description: str = None) -> str:
    """Save uploaded image to contract images directory"""
    
    # Create contract-specific directory
    contract_dir = Path(f"/var/contract_images/contract_{contract_id}")
    contract_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    file_extension = Path(file.filename).suffix.lower()
    if not file_extension:
        file_extension = ".jpg"  # default extension
    
    unique_filename = f"{image_type}_{uuid.uuid4()}{file_extension}"
    file_path = contract_dir / unique_filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Optimize image if it's too large
    try:
        with Image.open(file_path) as img:
            # Convert to RGB if necessary
            if img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            
            # Resize if too large (max 1920x1920)
            if img.width > 1920 or img.height > 1920:
                img.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
                img.save(file_path, optimize=True, quality=85)
    except Exception as e:
        # If image processing fails, keep original file
        print(f"Warning: Could not process image {file_path}: {e}")
    
    return unique_filename

@app.post("/contratos/{contrato_id}/images", response_model=ContratoImagenOut)
async def upload_contract_image(
    contrato_id: int,
    file: UploadFile = File(...),
    tipo_imagen: str = Form(...),
    descripcion: str = Form(None),
    db: Session = Depends(get_db)
):
    """Upload an image for a contract"""
    
    # Validate contract exists
    contrato = db.query(models.Contrato).filter(models.Contrato.id_contrato == contrato_id).first()
    if not contrato:
        raise HTTPException(status_code=404, detail="Contrato no encontrado")
    
    # Validate image type
    if tipo_imagen not in ["antes", "despues", "danos", "general"]:
        raise HTTPException(status_code=400, detail="tipo_imagen debe ser: antes, despues, danos, general")
    
    # Validate file
    if not validate_image_file(file):
        raise HTTPException(
            status_code=400, 
            detail="Archivo no válido. Solo se permiten imágenes JPEG, PNG o WebP menores a 10MB"
        )
    
    try:
        # Save image file
        filename = save_contract_image(contrato_id, file, tipo_imagen, descripcion)
        
        # Save record in database
        imagen_record = models.ContratoImagen(
            id_contrato=contrato_id,
            tipo_imagen=tipo_imagen,
            filename=filename,
            descripcion=descripcion
        )
        db.add(imagen_record)
        db.commit()
        db.refresh(imagen_record)
        
        return ContratoImagenOut(
            id_imagen=imagen_record.id_imagen,
            id_contrato=imagen_record.id_contrato,
            tipo_imagen=imagen_record.tipo_imagen,
            filename=imagen_record.filename,
            descripcion=imagen_record.descripcion,
            creado_en=imagen_record.creado_en.isoformat()
        )
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al subir la imagen: {str(e)}")

@app.get("/contratos/{contrato_id}/images", response_model=List[ContratoImagenOut])
def get_contract_images(contrato_id: int, tipo_imagen: str = None, db: Session = Depends(get_db)):
    """Get all images for a contract, optionally filtered by type"""
    
    # Validate contract exists
    contrato = db.query(models.Contrato).filter(models.Contrato.id_contrato == contrato_id).first()
    if not contrato:
        raise HTTPException(status_code=404, detail="Contrato no encontrado")
    
    # Build query
    query = db.query(models.ContratoImagen).filter(models.ContratoImagen.id_contrato == contrato_id)
    
    if tipo_imagen:
        if tipo_imagen not in ["antes", "despues", "danos", "general"]:
            raise HTTPException(status_code=400, detail="tipo_imagen debe ser: antes, despues, danos, general")
        query = query.filter(models.ContratoImagen.tipo_imagen == tipo_imagen)
    
    imagenes = query.order_by(models.ContratoImagen.creado_en.desc()).all()
    
    return [
        ContratoImagenOut(
            id_imagen=img.id_imagen,
            id_contrato=img.id_contrato,
            tipo_imagen=img.tipo_imagen,
            filename=img.filename,
            descripcion=img.descripcion,
            creado_en=img.creado_en.isoformat()
        )
        for img in imagenes
    ]

@app.get("/contratos/{contrato_id}/images/{image_id}")
def get_contract_image(contrato_id: int, image_id: int, db: Session = Depends(get_db)):
    """Serve a contract image file"""
    
    # Get image record
    imagen = db.query(models.ContratoImagen).filter(
        models.ContratoImagen.id_imagen == image_id,
        models.ContratoImagen.id_contrato == contrato_id
    ).first()
    
    if not imagen:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    # Build file path
    file_path = Path(f"/var/contract_images/contract_{contrato_id}/{imagen.filename}")
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Archivo de imagen no encontrado")
    
    return FileResponse(
        path=str(file_path),
        media_type="image/jpeg",
        filename=imagen.filename
    )

@app.delete("/contratos/{contrato_id}/images/{image_id}")
def delete_contract_image(contrato_id: int, image_id: int, db: Session = Depends(get_db)):
    """Delete a contract image"""
    
    # Get image record
    imagen = db.query(models.ContratoImagen).filter(
        models.ContratoImagen.id_imagen == image_id,
        models.ContratoImagen.id_contrato == contrato_id
    ).first()
    
    if not imagen:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    try:
        # Delete file from filesystem
        file_path = Path(f"/var/contract_images/contract_{contrato_id}/{imagen.filename}")
        if file_path.exists():
            file_path.unlink()
        
        # Delete record from database
        db.delete(imagen)
        db.commit()
        
        return {"success": True, "message": "Imagen eliminada correctamente"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al eliminar la imagen: {str(e)}")

@app.put("/contratos/{contrato_id}/images/{image_id}", response_model=ContratoImagenOut)
def update_contract_image(
    contrato_id: int, 
    image_id: int, 
    tipo_imagen: str = Form(...),
    descripcion: str = Form(None),
    db: Session = Depends(get_db)
):
    """Update contract image metadata (type and description)"""
    
    # Validate image type
    if tipo_imagen not in ["antes", "despues", "danos", "general"]:
        raise HTTPException(status_code=400, detail="tipo_imagen debe ser: antes, despues, danos, general")
    
    # Get image record
    imagen = db.query(models.ContratoImagen).filter(
        models.ContratoImagen.id_imagen == image_id,
        models.ContratoImagen.id_contrato == contrato_id
    ).first()
    
    if not imagen:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    try:
        # Update fields
        imagen.tipo_imagen = tipo_imagen
        imagen.descripcion = descripcion
        
        db.commit()
        db.refresh(imagen)
        
        return ContratoImagenOut(
            id_imagen=imagen.id_imagen,
            id_contrato=imagen.id_contrato,
            tipo_imagen=imagen.tipo_imagen,
            filename=imagen.filename,
            descripcion=imagen.descripcion,
            creado_en=imagen.creado_en.isoformat()
        )
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar la imagen: {str(e)}")
