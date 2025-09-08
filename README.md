# 🚗 Cortesia Vehicle Management System

A complete, production-ready vehicle courtesy contract management system built with FastAPI, PostgreSQL, and modern web technologies.

## 🎯 Quick Start Options

### Option 1: 🐳 Docker (Recommended)
```bash
# One-click deployment
.\docker-deploy.bat

# Manual Docker commands
docker compose up --build -d

# Access: http://localhost
```

### Option 2: 🛠️ Manual Installation
```bash
# Backend
cd app
pip install -r requirements.txt
uvicorn main:app --reload

# Frontend
cd frontend
python -m http.server 8080

# Access: http://localhost:8080
```

## 🏗️ System Architecture

### **Components**
- **🐍 FastAPI Backend** - REST API with auto-validation
- **🐘 PostgreSQL Database** - Robust data storage with constraints
- **🌍 Nginx Reverse Proxy** - Production-ready web server
- **📱 Modern Web Frontend** - Clean, responsive interface

### **Key Features**
- ✅ **Contract Management** - Create, track, and close vehicle contracts
- ✅ **PDF Generation** - Professional contract documents with digital signatures
- ✅ **Digital Signatures** - HTML5 canvas signature pad with visual overlay
- ✅ **Vehicle Fleet** - Register and manage vehicle availability
- ✅ **Client Database** - Customer information management
- ✅ **Automatic Status** - Vehicles auto-update availability
- ✅ **Business Logic** - Prevents double-booking and validates data
- ✅ **Professional UI** - Clean interface for sales teams

## 📋 Business Features

### **For Sales Teams**
- 🔥 **Fast Contract Creation** - Under 2 minutes per contract
- 📄 **Instant PDF Generation** - Professional contract documents
- ✍️ **Digital Signatures** - Canvas signature pad with visual overlay
- 🎯 **One-Screen Interface** - All tools in one place
- 📱 **Mobile Responsive** - Works on tablets and phones
- ⚡ **Real-time Validation** - Prevents errors automatically
- 🔍 **Vehicle Availability** - See available cars instantly

### **For Management**
- 📊 **Fleet Overview** - Track all vehicles and contracts
- 🎯 **Business Rules** - Automatic validation and constraints
- 📈 **Scalable Architecture** - Ready to grow with business
- 🔒 **Data Integrity** - Database-level validation
- 🌍 **Multi-Company** - Support multiple business entities

## 🗂️ Database Schema

### **Core Entities**
- `entidades` - Companies/Organizations
- `clientes` - Customers/Clients  
- `vehiculos` - Vehicle fleet
- `contratos` - Courtesy contracts
- `empleados` - Company employees
- `incidencias` - Incident tracking

### **Demo Data**
⚠️ **Note**: The system includes example demo data for testing purposes. All company names, addresses, and contact information in the seed data are fictional examples only.

### **Business Logic**
- **Vehicle Status** - Automatically managed (disponible/no disponible)
- **Date Validation** - End date ≥ start date constraints
- **License Plates** - Spanish format validation (1234ABC)
- **Active Contracts** - Only one per vehicle at a time
- **Data Integrity** - Foreign keys and check constraints

## 🚀 API Endpoints

```
GET    /empresas                    # List active companies
GET    /vehiculos/disponibles       # Available vehicles
POST   /vehiculos                   # Register new vehicle
POST   /clientes                    # Create new client
POST   /contratos                   # Create new contract
PATCH  /contratos/{id}/devolver      # Return vehicle
GET    /contratos/{id}/pdf          # Generate contract PDF
GET    /contratos/{id}/signature    # Digital signature pad
POST   /contratos/{id}/signature    # Save digital signature
GET    /health                      # Health check
GET    /docs                        # API documentation
```

## 🔧 Configuration

### **Environment Variables**
```env
DATABASE_URL=postgresql://user:pass@host:5432/cortesia
ALLOWED_ORIGINS=http://localhost,https://yourdomain.com
DEBUG=true
LOG_LEVEL=info
```

### **Docker Environment**
- All configuration handled in docker-compose.yml
- Automatic database initialization
- Health checks for all services
- Persistent data volumes

## 📁 Project Structure

```
cortesia/
├── 🐳 docker-compose.yml          # Development orchestration
├── 🐳 docker-compose.prod.yml     # Production configuration
├── 🏗️ Dockerfile                   # API container definition
├── 🚀 docker-deploy.bat           # One-click deployment
├── 📚 docs/                       # Documentation
│   ├── API.md                    # API documentation
│   ├── PDF_SYSTEM.md             # PDF & signature system
│   └── DEPLOYMENT.md             # Deployment guide
├── 
├── app/                           # 🐍 FastAPI Backend
│   ├── main.py                   # API application
│   ├── models.py                 # Database models
│   ├── crud.py                   # Business logic
│   ├── schemas.py                # API validation
│   ├── db.py                     # Database connection
│   ├── pdf_generator.py          # PDF & signature system
│   └── requirements.txt          # Python dependencies
│
├── frontend/                     # 🌐 Web Interface
│   ├── index.html                # Main application
│   └── app.js                    # Frontend logic
│
├── nginx/                        # 🌍 Reverse Proxy
│   ├── nginx.conf                # Web server config
│   └── Dockerfile                # Nginx container
│
└── db/                           # 🗄️ Database Setup
    ├── creation.sql              # Legacy schema
    └── init/                     # Auto-initialization
        ├── 01-create-schema.sql  # Database setup
        ├── 02-create-tables.sql  # Table definitions
        └── 03-seed-data.sql      # Demo data
```

## 🎯 Deployment Options

### **Development**
```bash
docker compose up --build
# - Hot reload enabled
# - Debug logging
# - Local file mounts
```

### **Production** 
```bash
docker compose -f docker-compose.prod.yml up -d
# - Optimized builds
# - Security hardening
# - Resource limits
# - SSL ready
```

### **Cloud Deployment**
- **AWS ECS** - Container service
- **Digital Ocean** - App platform
- **Railway** - Simple deployment
- **Google Cloud Run** - Serverless containers

## 🔒 Security Features

- **Non-root containers** - Security isolation
- **SQL injection protection** - Parameterized queries
- **CORS configured** - Controlled cross-origin access
- **Health checks** - Service monitoring
- **Data validation** - Input sanitization
- **Error handling** - Safe error responses

## 📈 Performance & Scaling

- **Database indexes** - Optimized queries
- **Connection pooling** - Efficient DB connections
- **Nginx caching** - Static file optimization
- **Container limits** - Resource management
- **Horizontal scaling** - Multiple API instances
- **Load balancing** - Nginx upstream

## 🛠️ Development

### **Adding Features**
1. **Database** - Add tables in `db/init/`
2. **Models** - Define in `app/models.py`
3. **API** - Create endpoints in `app/main.py`
4. **Frontend** - Update `frontend/app.js`

### **Testing**
```bash
# API tests
cd app
python -m pytest

# Frontend tests  
cd frontend
# Open in browser, check console
```

## 📊 Business Benefits

### **Immediate Value**
- 🎯 **Ready Today** - Deploy and use immediately
- ⚡ **Fast Operations** - Streamlined contract creation
- 🔒 **Data Safety** - Robust database with constraints
- 📱 **Modern Interface** - Professional appearance

### **Long-term Benefits**
- 📈 **Scalable** - Grows with your business
- 🔧 **Maintainable** - Clean, documented code
- 🌍 **Deployable** - Works anywhere Docker runs
- 🚀 **Extensible** - Easy to add features

---

## 🎉 **Ready for Production!**

Your vehicle courtesy management system is complete and ready for immediate business use. Sales teams get a professional tool, management gets reliable data, and IT gets a maintainable system.

**Deploy once, use everywhere!** 🚀
