import secrets
import hashlib
from datetime import datetime, timedelta
from typing import Optional
import bcrypt
from sqlalchemy.orm import Session
from sqlalchemy import and_

from models import Usuario, Sesion
from schemas import LoginRequest, UserCreate, UserOut

class AuthService:
    
    @staticmethod
    def hash_password(password: str) -> str:
        """Hash a password using bcrypt"""
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')
    
    @staticmethod
    def verify_password(password: str, password_hash: str) -> bool:
        """Verify a password against its hash"""
        return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))
    
    @staticmethod
    def generate_token() -> str:
        """Generate a secure random token"""
        return secrets.token_urlsafe(32)
    
    @staticmethod
    def create_user(db: Session, user_data: UserCreate) -> Usuario:
        """Create a new user"""
        # Check if username or email already exists
        existing_user = db.query(Usuario).filter(
            (Usuario.username == user_data.username) | 
            (Usuario.email == user_data.email)
        ).first()
        
        if existing_user:
            if existing_user.username == user_data.username:
                raise ValueError("El nombre de usuario ya existe")
            else:
                raise ValueError("El email ya está registrado")
        
        # Hash password
        password_hash = AuthService.hash_password(user_data.password)
        
        # Create user
        db_user = Usuario(
            username=user_data.username,
            email=user_data.email,
            password_hash=password_hash,
            nombre=user_data.nombre,
            apellido=user_data.apellido,
            rol=user_data.rol
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    
    @staticmethod
    def authenticate_user(db: Session, login_data: LoginRequest, ip_address: str = None, user_agent: str = None) -> Optional[tuple[Usuario, str]]:
        """Authenticate user and create session"""
        # Find user by username
        user = db.query(Usuario).filter(
            and_(
                Usuario.username == login_data.username,
                Usuario.activo == True
            )
        ).first()
        
        if not user or not AuthService.verify_password(login_data.password, user.password_hash):
            return None
        
        # Update last login
        user.ultimo_login = datetime.utcnow()
        
        # Clean up old sessions for this user
        db.query(Sesion).filter(Sesion.id_usuario == user.id_usuario).delete()
        
        # Create new session
        token = AuthService.generate_token()
        expiry = datetime.utcnow() + timedelta(days=7)  # Token expires in 7 days
        
        session = Sesion(
            id_usuario=user.id_usuario,
            token=token,
            expira_en=expiry,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        db.add(session)
        db.commit()
        
        return user, token
    
    @staticmethod
    def get_current_user(db: Session, token: str) -> Optional[Usuario]:
        """Get current user from session token"""
        session = db.query(Sesion).filter(
            and_(
                Sesion.token == token,
                Sesion.expira_en > datetime.utcnow()
            )
        ).first()
        
        if not session:
            return None
        
        return db.query(Usuario).filter(
            and_(
                Usuario.id_usuario == session.id_usuario,
                Usuario.activo == True
            )
        ).first()
    
    @staticmethod
    def logout_user(db: Session, token: str) -> bool:
        """Logout user by removing session"""
        deleted = db.query(Sesion).filter(Sesion.token == token).delete()
        db.commit()
        return deleted > 0
    
    @staticmethod
    def cleanup_expired_sessions(db: Session) -> int:
        """Clean up expired sessions"""
        deleted = db.query(Sesion).filter(Sesion.expira_en <= datetime.utcnow()).delete()
        db.commit()
        return deleted
    
    @staticmethod
    def get_all_users(db: Session) -> list[Usuario]:
        """Get all users (admin only)"""
        return db.query(Usuario).order_by(Usuario.creado_en.desc()).all()
    
    @staticmethod
    def toggle_user_status(db: Session, user_id: int) -> Optional[Usuario]:
        """Toggle user active status (admin only)"""
        user = db.query(Usuario).filter(Usuario.id_usuario == user_id).first()
        if user:
            user.activo = not user.activo
            user.actualizado_en = datetime.utcnow()
            db.commit()
            db.refresh(user)
        return user
    
    @staticmethod
    def delete_user(db: Session, user_id: int) -> bool:
        """Delete user (admin only)"""
        user = db.query(Usuario).filter(Usuario.id_usuario == user_id).first()
        if user and user.rol != 'admin':  # Can't delete admin users
            # Delete user sessions first
            db.query(Sesion).filter(Sesion.id_usuario == user_id).delete()
            db.delete(user)
            db.commit()
            return True
        return False
