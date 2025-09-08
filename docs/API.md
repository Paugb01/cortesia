# 🔌 API Documentation

## Base URL
- **Development**: `http://localhost:8000`
- **Production**: `https://yourdomain.com/api`

## Authentication
Currently, no authentication is required. All endpoints are publicly accessible.

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

### Error Response
```json
{
  "detail": "Error description",
  "status_code": 400
}
```

## 📋 Core Entities

### Company (Entidad)
```json
{
  "id_empresa": 1,
  "entidad": "Empresa Ejemplo S.L.",
  "cif": "B12345678",
  "direccion": "Calle Ejemplo 123",
  "telefono": "+34 123 456 789",
  "email": "info@ejemplo.com"
}
```

### Client (Cliente)
```json
{
  "id_cliente": 1,
  "nombre": "Juan",
  "apellido": "Pérez",
  "dni": "12345678A",
  "telefono": "+34 600 123 456",
  "email": "juan@example.com",
  "domicilio": "Calle Cliente 456",
  "poblacion": "Madrid",
  "provincia": "Madrid",
  "cp": "28001"
}
```

### Vehicle (Vehículo)
```json
{
  "id_vehiculo": 1,
  "id_empresa": 1,
  "marca": "Seat",
  "modelo": "Ibiza",
  "matricula": "1234ABC",
  "estado": "disponible",
  "kms": 50000,
  "en_uso": false
}
```

### Contract (Contrato)
```json
{
  "id_contrato": 1,
  "id_empresa": 1,
  "id_cliente": 1,
  "id_vehiculo": 1,
  "fecha_inicio": "2024-01-15",
  "fecha_prevfin": "2024-02-15",
  "fecha_realfin": null,
  "dias_activo": 25,
  "dias_restantes": 5
}
```

## 🏢 Company Endpoints

### GET /empresas
Get list of active companies.

**Response:**
```json
[
  {
    "id_empresa": 1,
    "entidad": "Empresa Ejemplo S.L."
  }
]
```

## 🚗 Vehicle Endpoints

### GET /vehiculos
Get all vehicles with status information.

**Response:**
```json
[
  {
    "id_vehiculo": 1,
    "empresa": "Empresa Ejemplo S.L.",
    "marca": "Seat",
    "modelo": "Ibiza",
    "matricula": "1234ABC",
    "estado": "disponible",
    "en_uso": false,
    "contrato_activo": null
  }
]
```

### GET /vehiculos/disponibles
Get all available vehicles.

**Response:**
```json
[
  {
    "id_vehiculo": 1,
    "modelo": "Ibiza",
    "matricula": "1234ABC"
  }
]
```

### GET /vehiculos/disponibles/{id_empresa}
Get available vehicles for specific company.

**Parameters:**
- `id_empresa` (int): Company ID

**Response:**
```json
[
  {
    "id_vehiculo": 1,
    "modelo": "Ibiza", 
    "matricula": "1234ABC"
  }
]
```

### POST /vehiculos
Register new vehicle.

**Request Body:**
```json
{
  "id_empresa": 1,
  "marca": "Seat",
  "modelo": "Ibiza",
  "matricula": "1234ABC",
  "kms": 0
}
```

**Response:**
```json
{
  "id_vehiculo": 1,
  "modelo": "Ibiza",
  "matricula": "1234ABC"
}
```

### PATCH /vehiculos/{id_vehiculo}/vender
Mark vehicle as sold.

**Parameters:**
- `id_vehiculo` (int): Vehicle ID

**Response:**
```json
{
  "message": "Vehículo marcado como vendido",
  "id_vehiculo": 1,
  "matricula": "1234ABC",
  "estado": "vendido"
}
```

**Errors:**
- `404`: Vehicle not found
- `400`: Vehicle has active contract

## 👤 Client Endpoints

### POST /clientes
Create new client.

**Request Body:**
```json
{
  "nombre": "Juan",
  "apellido": "Pérez",
  "dni": "12345678A",
  "telefono": "+34 600 123 456",
  "email": "juan@example.com",
  "domicilio": "Calle Cliente 456",
  "poblacion": "Madrid",
  "provincia": "Madrid",
  "cp": "28001"
}
```

**Response:**
```json
{
  "id_cliente": 1,
  "nombre": "Juan",
  "apellido": "Pérez",
  "dni": "12345678A",
  "telefono": "+34 600 123 456",
  "email": "juan@example.com",
  "domicilio": "Calle Cliente 456",
  "poblacion": "Madrid",
  "provincia": "Madrid",
  "cp": "28001"
}
```

## 📋 Contract Endpoints

### POST /contratos
Create new contract.

**Request Body:**
```json
{
  "id_empresa": 1,
  "id_cliente": 1,
  "id_vehiculo": 1,
  "fecha_inicio": "2024-01-15",
  "fecha_prevfin": "2024-02-15"
}
```

**Response:**
```json
{
  "id_contrato": 1,
  "id_empresa": 1,
  "id_cliente": 1,
  "id_vehiculo": 1,
  "fecha_inicio": "2024-01-15",
  "fecha_prevfin": "2024-02-15",
  "fecha_realfin": null
}
```

**Business Rules:**
- Vehicle must be available
- End date must be after start date
- Client and company must exist

### GET /contratos/activos
Get all active contracts with full details.

**Response:**
```json
[
  {
    "id_contrato": 1,
    "fecha_inicio": "2024-01-15",
    "fecha_prevfin": "2024-02-15",
    "cliente": {
      "nombre": "Juan",
      "apellido": "Pérez",
      "telefono": "+34 600 123 456",
      "email": "juan@example.com"
    },
    "vehiculo": {
      "modelo": "Ibiza",
      "matricula": "1234ABC",
      "marca": "Seat"
    },
    "empresa": {
      "entidad": "Empresa Ejemplo S.L."
    },
    "dias_activo": 25,
    "dias_restantes": 5
  }
]
```

### PATCH /contratos/{id_contrato}/devolver
Return vehicle and close contract.

**Parameters:**
- `id_contrato` (int): Contract ID

**Request Body:**
```json
{
  "fecha_realfin": "2024-02-10",
  "kms_devolucion": 52000
}
```

**Response:**
```json
{
  "id_contrato": 1,
  "id_empresa": 1,
  "id_cliente": 1,
  "id_vehiculo": 1,
  "fecha_inicio": "2024-01-15",
  "fecha_prevfin": "2024-02-15",
  "fecha_realfin": "2024-02-10"
}
```

### PATCH /contratos/{id_contrato}/extender
Extend contract end date.

**Parameters:**
- `id_contrato` (int): Contract ID

**Request Body:**
```json
{
  "nueva_fecha_fin": "2024-03-15"
}
```

**Response:**
```json
{
  "id_contrato": 1,
  "fecha_inicio": "2024-01-15",
  "fecha_prevfin": "2024-03-15",
  "fecha_realfin": null
}
```

**Validation:**
- New date must be after current end date
- Contract must be active

## 📄 PDF & Signature Endpoints

### GET /contratos/{contrato_id}/pdf
Generate contract PDF.

**Parameters:**
- `contrato_id` (int): Contract ID
- `signed` (bool, optional): Include signature overlay (default: false)

**Response:**
- Content-Type: `application/pdf`
- File download with contract content

**Examples:**
- `/contratos/1/pdf` - Regular PDF
- `/contratos/1/pdf?signed=true` - PDF with signature overlay

### GET /contratos/{contrato_id}/signature
Display signature pad for digital signing.

**Parameters:**
- `contrato_id` (int): Contract ID

**Response:**
- Content-Type: `text/html`
- Interactive signature pad interface

### POST /contratos/{contrato_id}/signature
Save digital signature for contract.

**Parameters:**
- `contrato_id` (int): Contract ID

**Request Body:**
```json
{
  "signature": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "timestamp": "2024-01-15T10:30:00"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Firma guardada exitosamente",
  "contract_id": 1,
  "timestamp": "2024-01-15T10:30:00",
  "signature_file": "contract_1_signature.png"
}
```

### GET /contratos/{contrato_id}/signature-status
Check if contract has been digitally signed.

**Parameters:**
- `contrato_id` (int): Contract ID

**Response:**
```json
{
  "contract_id": 1,
  "has_signature": true,
  "signature_type": "canvas",
  "signature_file": "/tmp/signatures/contract_1_signature.png"
}
```

## 🏥 Health Check

### GET /health
System health check.

**Response:**
```json
{
  "status": "healthy",
  "service": "cortesia-api"
}
```

## ❌ Error Codes

### Common HTTP Status Codes

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation error
- `500 Internal Server Error` - Server error

### Business Logic Errors

**Vehicle already in use:**
```json
{
  "detail": "El vehículo ya está asignado a otro contrato activo",
  "status_code": 400
}
```

**Invalid date range:**
```json
{
  "detail": "La fecha de fin debe ser posterior a la fecha de inicio",
  "status_code": 400
}
```

**Contract not found:**
```json
{
  "detail": "Contrato no encontrado",
  "status_code": 404
}
```

## 🔧 Development Notes

### Database Relationships
- Contracts have foreign keys to companies, clients, and vehicles
- Vehicles are automatically marked as unavailable when in active contracts
- Closing a contract marks the vehicle as available again

### Business Logic
- Only one active contract per vehicle allowed
- Date validation prevents illogical contract periods
- Automatic status management for vehicles

### Performance
- Database indexes on foreign keys and date columns
- Efficient queries with proper joins
- Connection pooling for database access

---

*Full interactive API documentation available at `/docs` (Swagger UI) when running the application.*
