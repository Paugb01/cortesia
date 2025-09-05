# Cortesia Vehicle Management System

A simple, fast-to-deploy contract management system for vehicle courtesy services.

## Quick Start (MVP Deployment)

### Prerequisites
- Python 3.8+ installed
- PostgreSQL database running
- Git (optional)

### 1. Database Setup
Create a PostgreSQL database and run the SQL script:
```sql
-- Run the contents of db/creation.sql in your PostgreSQL database
```

### 2. Launch the System
1. Double-click `launch.bat` 
2. Edit the `.env` file with your database credentials when prompted
3. The system will start automatically

**That's it!** Your salesmen can now access:
- **Frontend**: http://localhost:8080 
- **API**: http://localhost:8000

## System Features ✅

### For Salesmen:
- ✅ **Quick Contract Creation** - Create contracts with client registration in one flow
- ✅ **Vehicle Registration** - Add new vehicles to the fleet
- ✅ **Clean Interface** - Simple, professional design
- ✅ **Real-time Validation** - Spanish license plate format, date validation
- ✅ **Mobile Friendly** - Works on tablets and phones

### Technical Features:
- ✅ **Automatic Vehicle Status Management** - Vehicles automatically become unavailable when contracted
- ✅ **Duplicate Prevention** - Prevents double-booking of vehicles
- ✅ **Data Integrity** - Database constraints and API validation
- ✅ **Fast Deployment** - Single-click startup
- ✅ **CORS Enabled** - Ready for different domain deployments

## File Structure
```
cortesia/
├── app/                    # Backend (FastAPI)
│   ├── main.py            # API endpoints
│   ├── models.py          # Database models
│   ├── crud.py           # Business logic
│   ├── schemas.py        # API validation
│   └── requirements.txt  # Python dependencies
├── frontend/             # Frontend (HTML/JS)
│   ├── index.html       # Main interface
│   └── app.js           # Application logic
├── db/
│   └── creation.sql     # Database schema
├── launch.bat          # One-click startup
└── README.md          # This file
```

## Manual Installation (Alternative)

### Backend:
```bash
cd app
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend:
```bash
cd frontend
python -m http.server 8080
```

## API Endpoints

- `GET /empresas` - List active companies
- `GET /vehiculos/disponibles` - Get available vehicles  
- `POST /vehiculos` - Register new vehicle
- `POST /clientes` - Create new client
- `POST /contratos` - Create new contract
- `PATCH /contratos/{id}/devolver` - Return vehicle

## Next Steps (Post-MVP)

- [ ] Contract listing and search
- [ ] Vehicle return interface
- [ ] Reporting dashboard
- [ ] User authentication
- [ ] Email notifications
- [ ] Document generation (PDF contracts)

---

**Ready for immediate use!** Your salesmen can start creating contracts right away.
