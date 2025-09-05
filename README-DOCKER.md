# 🚀 Cortesia Vehicle Management System - Docker Edition

## Quick Start (Recommended)

### Prerequisites
- **Docker Desktop** installed and running
- **Git** (optional)

### 🎯 One-Click Deployment
```bash
# Clone and deploy
git clone <your-repo>
cd cortesia
.\docker-deploy.bat
```

**That's it!** Your system will be available at:
- **🌐 Frontend**: http://localhost
- **🔧 API**: http://localhost/api  
- **📊 API Documentation**: http://localhost/api/docs

## 🏗️ Architecture

### Services
- **🐘 PostgreSQL Database** (port 5432)
  - Persistent data storage
  - Auto-initialization with demo data
  - Health checks enabled

- **🐍 FastAPI Backend** (internal port 8000)
  - REST API with auto-reload
  - Database integration
  - Comprehensive validation

- **🌍 Nginx Reverse Proxy** (port 80)
  - Serves frontend static files
  - Proxies API requests
  - CORS handling
  - Security headers

### 📁 Project Structure
```
cortesia/
├── docker-compose.yml      # Service orchestration
├── Dockerfile             # Python API container
├── docker-deploy.bat      # One-click deployment
├── .dockerignore          # Build optimization
├── app/                   # FastAPI backend
├── frontend/              # Web interface
├── nginx/                 # Reverse proxy config
└── db/                    # Database initialization
    └── init/              # Auto-run SQL scripts
```

## 🔧 Development Commands

```bash
# Start all services
docker compose up --build

# Start in background
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down

# Rebuild specific service
docker compose build api
docker compose up api

# Database access
docker exec -it cortesia-db psql -U cortesia_user -d cortesia
```

## 📊 Features

### ✅ Ready for Production
- **Container Isolation**: Each service in separate container
- **Data Persistence**: Database data survives container restarts  
- **Health Checks**: Auto-restart failed services
- **Security**: Non-root users, minimal attack surface
- **Scalability**: Easy horizontal scaling

### ✅ Developer Friendly
- **Hot Reload**: Code changes reflected immediately
- **Easy Debugging**: Direct container access
- **Consistent Environment**: Same setup for all developers
- **One-Click Setup**: No complex installation

### ✅ Business Ready
- **Professional Interface**: Clean, modern web UI
- **Fast Performance**: Nginx caching and optimization
- **Reliable Database**: PostgreSQL with proper indexing
- **Complete API**: Full CRUD operations with documentation

## 🎯 Perfect for MVP

This Docker setup gives you:
- ⚡ **Instant deployment** on any machine with Docker
- 🔒 **Production-ready** architecture from day one  
- 📈 **Easy scaling** as your business grows
- 🛠️ **Zero environment issues** - everything containerized

Your salesmen get a professional, fast, reliable system that works everywhere! 🚀

## 🔄 Next Steps

1. **Customize branding** in `frontend/` files
2. **Add more features** in `app/` backend  
3. **Configure production** settings in `docker-compose.prod.yml`
4. **Deploy to cloud** (AWS, Digital Ocean, etc.)

---

**Ready for immediate business use!** 📊
