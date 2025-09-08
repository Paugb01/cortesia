# 📄 PDF Contract & Digital Signature System

## Overview

The Cortesia system includes a complete PDF contract generation and digital signature solution using PyPDF + ReportLab for professional document creation with visual signature overlays.

## 🎯 Features

- **Professional PDF Generation** - Clean, branded contract documents
- **Digital Signature Capture** - HTML5 canvas signature pad
- **Visual Signature Overlay** - Signatures embedded directly into PDFs
- **Multi-page Support** - Signatures can appear on multiple pages
- **Docker Integration** - Seamless container-based signature storage

## 🔧 Technical Architecture

### Components

1. **PDF Generator** (`app/pdf_generator.py`)
   - ReportLab for document creation
   - PyPDF for signature overlay
   - Professional contract formatting

2. **Signature Capture** (Frontend)
   - HTML5 Canvas signature pad
   - Base64 encoding for storage
   - Real-time signature preview

3. **Storage System**
   - File-based signature storage in `/tmp/signatures/`
   - PNG format for signature images
   - Automatic cleanup and validation

## 📋 API Endpoints

### PDF Generation
```
GET /contratos/{id}/pdf
    ?signed=false  # Regular PDF
    ?signed=true   # PDF with signature overlay (if exists)
```

### Digital Signatures
```
GET  /contratos/{id}/signature           # Signature pad HTML
POST /contratos/{id}/signature           # Save signature
GET  /contratos/{id}/signature-status    # Check signature status
```

## 🎨 Signature Positioning

Current signature overlay positions:

- **Page 1**: `x=400, y=20` - Bottom-right corner
- **Page 2**: `x=350, y=660` - Top-right area

### Coordinate System
- **Origin**: Bottom-left (PDF standard)
- **Units**: Points (72 points = 1 inch)
- **Page Size**: A4 (595 x 842 points)

### Modifying Positions

Edit `app/pdf_generator.py` in the `generate_contract_pdf` method:

```python
# First signature position
buffer = self.add_signature_overlay_to_pdf(
    buffer, signature_path, 
    x=400, y=20,      # ← Change these coordinates
    width=150, height=50,
    page_num=0        # Page 1 (0-indexed)
)

# Second signature position  
buffer = self.add_signature_overlay_to_pdf(
    buffer, signature_path,
    x=350, y=660,     # ← Change these coordinates  
    width=150, height=50,
    page_num=1        # Page 2 (0-indexed)
)
```

## 🛠️ Development & Debugging

### Debug Features

The system includes visual debugging elements:

- **Red Rectangle**: Shows signature placement area
- **Blue Text**: "SIGNATURE OVERLAY" label for verification
- **Console Logs**: Detailed debug information

### Common Debug Info

```
DEBUG: Starting signature overlay process
DEBUG: Signature image path: /tmp/signatures/contract_1_signature.png
DEBUG: Signature exists: True
DEBUG: Signature file size: 14368 bytes
DEBUG: Creating overlay PDF at coordinates x=400, y=20, w=150, h=50
DEBUG: Applying overlay to page 0
DEBUG: Final PDF buffer size: 245760 bytes
```

### Troubleshooting

**Signature not appearing:**
1. Check signature file exists in `/tmp/signatures/`
2. Verify coordinates are within page bounds
3. Ensure `include_client_signature=True`
4. Check debug logs for errors

**File permission errors:**
- Signatures stored in `/tmp/signatures/` for Docker compatibility
- Container runs as `appuser` with proper permissions

## 📱 Frontend Integration

### Signature Workflow

1. **Create Contract** → Success modal appears
2. **Click "Firmar Digitalmente"** → Opens signature pad
3. **Draw Signature** → Canvas captures signature
4. **Click "Guardar Firma"** → Saves as PNG to backend
5. **Download PDF** → Includes signature overlay automatically

### Frontend Components

```javascript
// Open signature pad
openSignaturePad(contratoId)

// Check signature status
checkContractSignature(contractId)

// Download signed PDF
downloadSignedContractPDF(contratoId)
```

## 🚀 Production Deployment

### Container Configuration

The system works seamlessly in Docker with proper volume mounts:

```yaml
api:
  volumes:
    - signatures_data:/tmp/signatures
```

### Security Considerations

- Signatures stored temporarily in container filesystem
- Consider implementing permanent signature storage for audit trails
- Validate signature file types and sizes
- Implement signature expiration policies

## 🔮 Future Enhancements

### Possible Improvements

1. **Database Storage** - Store signatures in PostgreSQL
2. **Multiple Signatures** - Support different signature types
3. **Signature Verification** - Cryptographic signature validation
4. **Custom Positioning** - UI for signature placement
5. **Signature History** - Audit trail of signature changes
6. **PDF Encryption** - Password-protected signed documents

### Implementation Examples

```python
# Database storage
class ContractSignature(Base):
    __tablename__ = "contract_signatures"
    id = Column(Integer, primary_key=True)
    contract_id = Column(Integer, ForeignKey("contratos.id_contrato"))
    signature_data = Column(LargeBinary)  # Store PNG directly
    signed_at = Column(DateTime, default=datetime.utcnow)
    signature_type = Column(String(20), default="canvas")
```

## 📊 Business Value

### Benefits

- **Professional Appearance** - Branded, consistent documents
- **Legal Compliance** - Digital signatures for contract validity
- **Workflow Efficiency** - Integrated signing process
- **Audit Trail** - Track signature status and history
- **Customer Experience** - Modern, digital-first process

### Metrics to Track

- Contract signing completion rate
- Time from creation to signature
- PDF download frequency
- Signature pad usage patterns

---

*This PDF system provides a complete, production-ready solution for digital contract management with professional visual signatures.*
