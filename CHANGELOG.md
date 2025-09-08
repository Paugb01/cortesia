# 📋 Changelog

All notable changes to the Cortesia Vehicle Management System will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned Features
- [ ] Database storage for signatures
- [ ] Multiple signature types support
- [ ] Signature verification system
- [ ] PDF encryption for signed documents
- [ ] User authentication and authorization
- [ ] Audit trail for contract changes

## [2.0.0] - 2025-09-08

### Added - PDF & Digital Signature System
- **PDF Generation System**: Complete PyPDF + ReportLab integration
  - Professional contract document generation
  - Multi-page PDF support with proper formatting
  - Company, client, and vehicle information sections
  - Terms and conditions with signature areas

- **Digital Signature Capture**: HTML5 Canvas signature pad
  - Real-time signature drawing interface
  - Base64 encoding for signature storage
  - Signature validation and cleanup
  - Mobile-responsive signature pad

- **Visual Signature Overlay**: PyPDF signature embedding
  - Multi-page signature placement (Page 1: bottom-right, Page 2: top-right)
  - Visual debugging with red borders and blue labels
  - Configurable positioning system (x, y coordinates)
  - Automatic signature file detection and validation

- **Enhanced API Endpoints**:
  - `GET /contratos/{id}/pdf` - Generate contract PDFs
  - `GET /contratos/{id}/pdf?signed=true` - Generate PDFs with signature overlay
  - `GET /contratos/{id}/signature` - Display signature pad
  - `POST /contratos/{id}/signature` - Save digital signatures
  - `GET /contratos/{id}/signature-status` - Check signature status

- **Frontend Integration**:
  - Contract creation success modal with PDF options
  - "Firmar Digitalmente" button for signature capture
  - Automatic signature status checking
  - PDF download buttons for signed/unsigned versions

### Changed
- **Docker Configuration**: Added signature storage volume mounting
- **File Storage**: Signature files stored in `/tmp/signatures/` for Docker compatibility
- **Container Security**: Proper permissions for signature file operations
- **API Response**: Always include signatures in PDFs when they exist

### Technical Details
- **Dependencies Added**: 
  - `pypdf` for PDF manipulation
  - `reportlab` for PDF generation  
  - `Pillow` for image processing
- **Coordinate System**: Bottom-left origin (PDF standard)
- **Signature Format**: PNG images with transparency support
- **Debug Logging**: Comprehensive signature overlay process tracking

### Fixed
- Permission denied errors in Docker containers
- Signature storage path consistency between save and retrieval
- Frontend endpoint URL corrections for signature operations
- Model reference corrections (id vs id_contrato)

## [1.0.0] - 2024-08-20

### Added - Core System Launch
- **Complete Vehicle Management System**
  - FastAPI backend with PostgreSQL database
  - Modern responsive web interface
  - Docker containerization with nginx reverse proxy

- **Core Business Features**:
  - Company/Entity management
  - Vehicle fleet registration and tracking
  - Client information management
  - Contract creation and lifecycle management
  - Vehicle return and contract closure
  - Contract extension functionality

- **Database Architecture**:
  - Robust PostgreSQL schema with proper constraints
  - Foreign key relationships and data integrity
  - Automatic initialization with demo data
  - Indexes for optimal query performance

- **API System**:
  - RESTful API with OpenAPI/Swagger documentation
  - Input validation using Pydantic schemas
  - Comprehensive error handling
  - CORS configuration for cross-origin requests

- **Frontend Interface**:
  - Single-page application with vanilla JavaScript
  - Responsive design with Tailwind CSS
  - Real-time form validation
  - Professional UI components

- **DevOps & Deployment**:
  - Complete Docker compose setup
  - Health check endpoints
  - Environment variable configuration
  - One-click deployment scripts
  - Production-ready configuration

### Business Logic Features
- **Vehicle Status Management**: Automatic availability tracking
- **Date Validation**: Prevents illogical contract periods  
- **License Plate Validation**: Spanish format validation (1234ABC)
- **Double-booking Prevention**: One active contract per vehicle
- **Company Separation**: Multi-entity support with proper isolation

### Security Features
- **Non-root Containers**: Security isolation
- **SQL Injection Protection**: Parameterized queries via SQLAlchemy
- **Input Sanitization**: Comprehensive validation on all endpoints
- **Error Handling**: Safe error responses without sensitive data exposure

### Performance Features
- **Database Optimization**: Proper indexing and query optimization
- **Connection Pooling**: Efficient database connection management
- **Static File Serving**: Nginx for optimal frontend delivery
- **Resource Management**: Docker container resource limits

## [0.1.0] - 2024-08-01

### Added - Initial Project Setup
- Project initialization and repository setup
- Basic FastAPI application structure
- PostgreSQL database connection
- Initial Docker configuration
- Basic HTML interface

### Development Infrastructure
- Git version control setup
- License and documentation structure
- Development environment configuration
- Basic CI/CD pipeline considerations

---

## Migration Notes

### Upgrading from 1.0.0 to 2.0.0

**Database Changes:**
- No database schema changes required
- Existing contracts are fully compatible

**Docker Changes:**
- New signature storage volume added automatically
- Restart containers to apply new signature system

**API Changes:**
- All existing endpoints remain functional
- New PDF and signature endpoints added
- No breaking changes to existing functionality

**Dependencies:**
- New Python packages added (pypdf, reportlab, Pillow)
- No conflicts with existing dependencies

**Configuration:**
- No environment variable changes required
- Optional: Configure signature storage path if needed

### Development Workflow Changes

**PDF Development:**
- Signature positions configurable in `app/pdf_generator.py`
- Debug mode includes visual indicators (red borders, blue text)
- Signature files stored temporarily in container filesystem

**Testing Signatures:**
1. Create a contract
2. Use "Firmar Digitalmente" button
3. Draw signature on canvas pad
4. Click "Guardar Firma"
5. Download PDF to see signature overlay

**Troubleshooting:**
- Check Docker logs for signature processing debug info
- Verify signature files exist in `/tmp/signatures/` within container
- Ensure proper coordinate positioning for signature placement

---

*For technical details about specific features, see the documentation in the `/docs` folder.*
