"""
PDF Contract Generator for Cortesia Vehicle Management System
Generates professional vehicle rental contracts with visual signatures using pypdf overlay
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.lib.colors import black, blue, red
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from pypdf import PdfReader, PdfWriter
from io import BytesIO
import base64
from datetime import datetime, date
from PIL import Image as PILImage
import tempfile

class ContractPDFGenerator:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self.setup_custom_styles()
    
    def setup_custom_styles(self):
        """Setup custom paragraph styles for the contract"""
        self.title_style = ParagraphStyle(
            'ContractTitle',
            parent=self.styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=TA_CENTER,
            textColor=blue
        )
        
        self.header_style = ParagraphStyle(
            'SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=14,
            spaceAfter=12,
            textColor=black,
            borderWidth=1,
            borderColor=colors.grey,
            backColor=colors.lightgrey,
            leftIndent=10,
            rightIndent=10
        )
        
        self.normal_style = ParagraphStyle(
            'ContractNormal',
            parent=self.styles['Normal'],
            fontSize=10,
            spaceAfter=6,
            leftIndent=10
        )
        
        self.signature_style = ParagraphStyle(
            'Signature',
            parent=self.styles['Normal'],
            fontSize=10,
            alignment=TA_CENTER,
            spaceAfter=20
        )

    def create_company_seal(self):
        """Create a simple company seal/stamp image"""
        try:
            from reportlab.graphics.shapes import Drawing, Circle, String
            from reportlab.graphics import renderPDF
            
            # Create a drawing for the seal
            d = Drawing(100, 100)
            
            # Outer circle
            d.add(Circle(50, 50, 40, fillColor=None, strokeColor=blue, strokeWidth=2))
            
            # Inner circle
            d.add(Circle(50, 50, 30, fillColor=None, strokeColor=blue, strokeWidth=1))
            
            # Company name (curved text would be better, but this is simpler)
            d.add(String(50, 60, 'CORTESIA', textAnchor='middle', fontSize=8, fillColor=blue))
            d.add(String(50, 45, 'VEHICLE', textAnchor='middle', fontSize=6, fillColor=blue))
            d.add(String(50, 35, 'MANAGEMENT', textAnchor='middle', fontSize=6, fillColor=blue))
            
            # Save as image buffer
            from reportlab.graphics import renderPM
            img_buffer = BytesIO()
            renderPM.drawToFile(d, img_buffer, fmt='PNG')
            img_buffer.seek(0)
            return img_buffer
        except Exception as e:
            print(f"Error creating company seal: {e}")
            return None

    def create_certificate(self):
        """Create a self-signed certificate for PDF signing"""
        try:
            from cryptography.hazmat.primitives import serialization, hashes
            from cryptography.hazmat.primitives.asymmetric import rsa
            from cryptography import x509
            from cryptography.x509.oid import NameOID
            import datetime
            
            # Check if certificate already exists
            cert_path = "/var/signatures/cortesia.pfx"
            if os.path.exists(cert_path):
                return cert_path
                
            # Generate private key
            private_key = rsa.generate_private_key(
                public_exponent=65537,
                key_size=2048,
            )
            
            # Create certificate
            subject = issuer = x509.Name([
                x509.NameAttribute(NameOID.COUNTRY_NAME, "ES"),
                x509.NameAttribute(NameOID.STATE_OR_PROVINCE_NAME, "Madrid"),
                x509.NameAttribute(NameOID.LOCALITY_NAME, "Madrid"),
                x509.NameAttribute(NameOID.ORGANIZATION_NAME, "Cortesia Vehicle Management"),
                x509.NameAttribute(NameOID.COMMON_NAME, "Cortesia Digital Signature"),
            ])
            
            cert = x509.CertificateBuilder().subject_name(
                subject
            ).issuer_name(
                issuer
            ).public_key(
                private_key.public_key()
            ).serial_number(
                x509.random_serial_number()
            ).not_valid_before(
                datetime.datetime.utcnow()
            ).not_valid_after(
                datetime.datetime.utcnow() + datetime.timedelta(days=3650)
            ).add_extension(
                x509.SubjectAlternativeName([
                    x509.DNSName("localhost"),
                ]),
                critical=False,
            ).sign(private_key, hashes.SHA256())
            
            # Save as PFX
            from cryptography.hazmat.primitives.serialization import pkcs12
            
            pfx_data = pkcs12.serialize_key_and_certificates(
                name=b"Cortesia Certificate",
                key=private_key,
                cert=cert,
                cas=None,
                encryption_algorithm=serialization.BestAvailableEncryption(b"cortesia2024")
            )
            
            os.makedirs("/var/signatures", exist_ok=True)
            with open(cert_path, "wb") as f:
                f.write(pfx_data)
                
            print(f"Certificate created at: {cert_path}")
            return cert_path
            
        except Exception as e:
            print(f"Error creating certificate: {e}")
            return None

    def digitally_sign_pdf(self, pdf_buffer, client_signature_data=None):
        """
        Apply digital signature to PDF using pyHanko
        
        Args:
            pdf_buffer: BytesIO containing the PDF content
            client_signature_data: Dictionary with client signature info
            
        Returns:
            BytesIO with digitally signed PDF
        """
        try:
            # Create certificate if it doesn't exist
            cert_path = self.create_certificate()
            if not cert_path:
                print("Could not create certificate, returning unsigned PDF")
                return pdf_buffer
            
            # Load the signer
            signer = signers.SimpleSigner.load_pkcs12(
                pfx_file=cert_path, 
                passphrase=b'cortesia2024'
            )
            
            # Prepare PDF for signing
            pdf_buffer.seek(0)
            reader = PdfFileReader(pdf_buffer)
            writer = IncrementalPdfFileWriter(pdf_buffer)
            
            # Create signature metadata
            signature_meta = signers.PdfSignatureMetadata(
                field_name='CorteSignature',
                location='Madrid, Spain',
                reason='Vehicle rental contract signature',
                name='Cortesia Vehicle Management'
            )
            
            # Sign the PDF
            signed_pdf = signers.sign_pdf(
                writer,
                signature_meta,
                signer=signer
            )
            
            # Return signed PDF as BytesIO
            result_buffer = BytesIO()
            result_buffer.write(signed_pdf.getvalue())
            result_buffer.seek(0)
            
            print("PDF digitally signed successfully")
            return result_buffer
            
        except Exception as e:
            print(f"Error signing PDF: {e}")
            # Return original PDF if signing fails
            pdf_buffer.seek(0)
            return pdf_buffer
        from PIL import Image, ImageDraw, ImageFont
        
        # Create a circular seal image
        size = (120, 120)
        img = PILImage.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Draw outer circle
        draw.ellipse([5, 5, 115, 115], outline='navy', width=3)
        draw.ellipse([10, 10, 110, 110], outline='navy', width=1)
        
        # Add company text (we'll use default font)
        try:
            # Try to get a font, fallback to default if not available
            font = ImageFont.load_default()
        except:
            font = None
            
        # Company name
        draw.text((60, 35), "CORTESIA", fill='navy', anchor='mm', font=font)
        draw.text((60, 50), "RENTAL", fill='navy', anchor='mm', font=font)
        draw.text((60, 85), "OFICIAL", fill='red', anchor='mm', font=font)
        
        # Save to BytesIO
        img_buffer = BytesIO()
        img.save(img_buffer, format='PNG')
        img_buffer.seek(0)
        
        return img_buffer

    def add_signature_overlay_to_pdf(self, pdf_buffer, signature_image_path, x=100, y=120, width=200, height=60, page_num=0):
        """
        Add a visual signature to PDF using pypdf overlay method
        
        Args:
            pdf_buffer: BytesIO buffer containing the original PDF
            signature_image_path: Path to the signature PNG file
            x, y: Position coordinates (points, bottom-left origin)
            width, height: Signature dimensions in points
            page_num: Page number to add signature (0-indexed)
        
        Returns:
            BytesIO buffer with signature overlay applied
        """
        try:
            # Create temporary files
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_base:
                temp_base.write(pdf_buffer.getvalue())
                temp_base_path = temp_base.name
            
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_overlay:
                temp_overlay_path = temp_overlay.name
            
            # Create signature overlay PDF
            c = canvas.Canvas(temp_overlay_path, pagesize=A4)
            c.drawImage(signature_image_path, x, y, width=width, height=height, mask='auto')
            c.showPage()
            c.save()
            
            # Merge overlay with original PDF
            reader_base = PdfReader(temp_base_path)
            reader_overlay = PdfReader(temp_overlay_path)
            writer = PdfWriter()
            
            for i, page in enumerate(reader_base.pages):
                page_out = page
                if i == page_num and len(reader_overlay.pages) > 0:
                    # Apply signature overlay to specified page
                    page_out.merge_page(reader_overlay.pages[0])
                writer.add_page(page_out)
            
            # Write result to buffer
            result_buffer = BytesIO()
            writer.write(result_buffer)
            result_buffer.seek(0)
            
            # Clean up temp files
            try:
                os.unlink(temp_base_path)
                os.unlink(temp_overlay_path)
            except:
                pass
            
            return result_buffer
            
        except Exception as e:
            print(f"Error applying signature overlay: {e}")
            import traceback
            traceback.print_exc()
            return pdf_buffer

    def generate_contract_pdf(self, contract_data, include_client_signature=False, client_signature_data=None, digitally_sign=False):
        """
        Generate a complete rental contract PDF with optional signature overlay
        
        Args:
            contract_data: Dictionary containing contract information
            include_client_signature: Boolean - whether to apply signature overlay
            client_signature_data: Dictionary with signature info (if available)  
            digitally_sign: Boolean - whether to apply digital signature (legacy)
        
        Returns:
            BytesIO object containing the PDF (with signature overlay if requested)
        """
        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=2*cm,
            leftMargin=2*cm,
            topMargin=2*cm,
            bottomMargin=2*cm
        )
        
        # Build the story (content)
        story = []
        
        # Title
        story.append(Paragraph("CONTRATO DE CESIÓN DE VEHÍCULO", self.title_style))
        story.append(Spacer(1, 20))
        
        # Contract number and date
        contract_info = f"""
        <b>Número de Contrato:</b> {contract_data.get('id_contrato', 'N/A')}<br/>
        <b>Fecha de Creación:</b> {datetime.now().strftime('%d/%m/%Y')}<br/>
        <b>Fecha de Inicio:</b> {contract_data.get('fecha_inicio', 'N/A')}<br/>
        <b>Fecha de Fin Prevista:</b> {contract_data.get('fecha_prevfin', 'N/A')}
        """
        story.append(Paragraph(contract_info, self.normal_style))
        story.append(Spacer(1, 20))
        
        # Company section
        story.append(Paragraph("DATOS DE LA EMPRESA CEDENTE", self.header_style))
        company_data = f"""
        <b>Empresa:</b> {contract_data.get('empresa', 'N/A')}<br/>
        <b>CIF:</b> {contract_data.get('empresa_cif', 'N/A')}<br/>
        <b>Dirección:</b> {contract_data.get('empresa_direccion', 'N/A')}<br/>
        <b>Teléfono:</b> {contract_data.get('empresa_telefono', 'N/A')}<br/>
        <b>Email:</b> {contract_data.get('empresa_email', 'N/A')}
        """
        story.append(Paragraph(company_data, self.normal_style))
        story.append(Spacer(1, 15))
        
        # Client section
        story.append(Paragraph("DATOS DEL CLIENTE", self.header_style))
        client_data = f"""
        <b>Nombre Completo:</b> {contract_data.get('cliente_nombre', '')} {contract_data.get('cliente_apellido', '')}<br/>
        <b>DNI:</b> {contract_data.get('cliente_dni', 'N/A')}<br/>
        <b>Domicilio:</b> {contract_data.get('cliente_domicilio', 'N/A')}<br/>
        <b>Población:</b> {contract_data.get('cliente_poblacion', 'N/A')}<br/>
        <b>Provincia:</b> {contract_data.get('cliente_provincia', 'N/A')}<br/>
        <b>Código Postal:</b> {contract_data.get('cliente_cp', 'N/A')}<br/>
        <b>Teléfono:</b> {contract_data.get('cliente_telefono', 'N/A')}<br/>
        <b>Email:</b> {contract_data.get('cliente_email', 'N/A')}
        """
        story.append(Paragraph(client_data, self.normal_style))
        story.append(Spacer(1, 15))
        
        # Vehicle section
        story.append(Paragraph("DATOS DEL VEHÍCULO", self.header_style))
        vehicle_data = f"""
        <b>Marca:</b> {contract_data.get('vehiculo_marca', 'N/A')}<br/>
        <b>Modelo:</b> {contract_data.get('vehiculo_modelo', 'N/A')}<br/>
        <b>Matrícula:</b> {contract_data.get('vehiculo_matricula', 'N/A')}<br/>
        <b>Kilómetros Iniciales:</b> {contract_data.get('vehiculo_kms', 'N/A')} km<br/>
        <b>Estado:</b> {contract_data.get('vehiculo_estado', 'N/A')}
        """
        story.append(Paragraph(vehicle_data, self.normal_style))
        story.append(Spacer(1, 20))
        
        # Terms and conditions
        story.append(Paragraph("TÉRMINOS Y CONDICIONES", self.header_style))
        terms = """
        <b>1.</b> El vehículo se cede en perfecto estado de funcionamiento y conservación.<br/>
        <b>2.</b> El cliente se compromete a devolver el vehículo en las mismas condiciones.<br/>
        <b>3.</b> El cliente es responsable de cualquier daño ocasionado durante el período de cesión.<br/>
        <b>4.</b> Se prohíbe el uso del vehículo para actividades comerciales sin autorización expresa.<br/>
        <b>5.</b> El cliente debe respetar todas las normas de tráfico y será responsable de las multas.<br/>
        <b>6.</b> En caso de accidente, el cliente debe comunicarlo inmediatamente a la empresa.<br/>
        <b>7.</b> El contrato puede ser rescindido unilateralmente por incumplimiento de términos.<br/>
        <b>8.</b> Cualquier modificación debe ser acordada por escrito.
        """
        story.append(Paragraph(terms, self.normal_style))
        story.append(Spacer(1, 30))
        
        # Signature section - simplified without embedded images
        story.append(Paragraph("FIRMAS", self.header_style))
        
        # Determine signature status for display
        signature_status = "PENDIENTE"
        if include_client_signature and client_signature_data:
            signature_type = client_signature_data.get('signature_type', 'canvas')
            if signature_type == 'docuseal':
                signature_status = "FIRMADO DIGITALMENTE (DOCUSEAL)"
            elif signature_type == 'canvas':
                signature_status = "FIRMADO DIGITALMENTE"
        
        # Create simplified signature table
        signature_data = [
            ['EMPRESA CEDENTE', 'CLIENTE'],
            ['CORTESIA VEHICLE MANAGEMENT', f'Estado: {signature_status}'],
            ['', ''],
            [f'Fecha: {datetime.now().strftime("%d/%m/%Y")}', f'Fecha: {datetime.now().strftime("%d/%m/%Y")}'],
            ['Firma y Sello', 'Firma Digital']
        ]
        
        signature_table = Table(signature_data, colWidths=[8*cm, 8*cm])
        signature_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('ROWBACKGROUNDS', (0, 0), (-1, 0), [colors.lightgrey]),
            ('BACKGROUND', (0, 1), (0, 2), colors.lightblue),
            ('BACKGROUND', (1, 1), (1, 2), colors.lightyellow if signature_status == "PENDIENTE" else colors.lightgreen),
        ]))
        
        story.append(signature_table)
        story.append(Spacer(1, 20))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        
        # Apply signature overlay if canvas signature is available
        if include_client_signature and client_signature_data:
            signature_type = client_signature_data.get('signature_type', 'canvas')
            if signature_type == 'canvas' and client_signature_data.get('signature_image_path'):
                signature_path = client_signature_data['signature_image_path']
                if os.path.exists(signature_path):
                    print(f"DEBUG: Applying signature overlay from {signature_path}")
                    # Apply signature overlay to the signature area (approximate coordinates)
                    buffer = self.add_signature_overlay_to_pdf(
                        buffer, 
                        signature_path, 
                        x=350,  # Right side of signature table
                        y=100,  # Approximate signature area height
                        width=150, 
                        height=50, 
                        page_num=0  # First page
                    )
                else:
                    print(f"DEBUG: Signature file not found: {signature_path}")
        
        return buffer
        
        # Add company seal placeholder
        try:
            seal_buffer = self.create_company_seal()
            story.append(Paragraph("SELLO OFICIAL DE LA EMPRESA:", self.signature_style))
            # Note: In a real implementation, you'd add the actual seal image here
            story.append(Spacer(1, 10))
        except Exception as e:
            print(f"Could not create company seal: {e}")
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        
        # Apply digital signature if requested
        if digitally_sign:
            try:
                signed_buffer = self.digitally_sign_pdf(buffer, client_signature_data)
                return signed_buffer
            except Exception as e:
                print(f"Error applying digital signature: {e}")
                # Return unsigned PDF if signing fails
                buffer.seek(0)
                return buffer
        
        return buffer

    def generate_signature_pad_html(self, contract_id):
        """Generate HTML for digital signature pad"""
        signature_html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Firma Digital - Contrato #{contract_id}</title>
            <script src="https://cdn.jsdelivr.net/npm/signature_pad@4.0.0/dist/signature_pad.umd.min.js"></script>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .signature-container {{
                    border: 2px solid #ccc;
                    border-radius: 10px;
                    padding: 20px;
                    text-align: center;
                    margin: 20px 0;
                }}
                #signature-pad {{
                    border: 1px solid #ccc;
                    border-radius: 5px;
                    cursor: crosshair;
                }}
                .buttons {{
                    margin: 15px 0;
                }}
                .btn {{
                    padding: 10px 20px;
                    margin: 0 10px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 14px;
                }}
                .btn-primary {{ background: #007bff; color: white; }}
                .btn-secondary {{ background: #6c757d; color: white; }}
                .btn-success {{ background: #28a745; color: white; }}
                .contract-info {{
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 5px;
                    margin-bottom: 20px;
                }}
            </style>
        </head>
        <body>
            <h1>Firma Digital del Contrato #{contract_id}</h1>
            
            <div class="contract-info">
                <h3>Información del Contrato</h3>
                <p><strong>Número:</strong> {contract_id}</p>
                <p><strong>Fecha:</strong> {datetime.now().strftime('%d/%m/%Y %H:%M')}</p>
                <p>Por favor, firme en el recuadro inferior para completar el contrato.</p>
            </div>
            
            <div class="signature-container">
                <h3>Área de Firma</h3>
                <canvas id="signature-pad" width="600" height="200"></canvas>
                
                <div class="buttons">
                    <button class="btn btn-secondary" onclick="clearSignature()">Limpiar</button>
                    <button class="btn btn-primary" onclick="saveSignature()">Guardar Firma</button>
                </div>
                
                <div id="signature-result" style="display: none;">
                    <h4>Firma Capturada:</h4>
                    <img id="signature-image" style="border: 1px solid #ccc; max-width: 300px;"/>
                    <br><br>
                    <button class="btn btn-success" onclick="confirmContract()">Confirmar Contrato</button>
                </div>
            </div>
            
            <script>
                const canvas = document.getElementById('signature-pad');
                const signaturePad = new SignaturePad(canvas, {{
                    backgroundColor: 'rgba(255, 255, 255, 0)',
                    penColor: 'rgb(0, 0, 0)'
                }});
                
                function clearSignature() {{
                    signaturePad.clear();
                    document.getElementById('signature-result').style.display = 'none';
                }}
                
                function saveSignature() {{
                    if (signaturePad.isEmpty()) {{
                        alert('Por favor, firme antes de guardar.');
                        return;
                    }}
                    
                    const dataURL = signaturePad.toDataURL();
                    document.getElementById('signature-image').src = dataURL;
                    document.getElementById('signature-result').style.display = 'block';
                }}
                
                function confirmContract() {{
                    if (signaturePad.isEmpty()) {{
                        alert('Por favor, firme antes de confirmar.');
                        return;
                    }}
                    
                    const signatureData = signaturePad.toDataURL();
                    
                    // Send signature to backend
                    fetch('/api/contratos/{contract_id}/signature', {{
                        method: 'POST',
                        headers: {{
                            'Content-Type': 'application/json',
                        }},
                        body: JSON.stringify({{
                            signature: signatureData,
                            timestamp: new Date().toISOString()
                        }})
                    }})
                    .then(response => response.json())
                    .then(data => {{
                        if (data.success) {{
                            alert('¡Contrato firmado exitosamente! Esta ventana se cerrará automáticamente.');
                            
                            // Close window after a brief delay to allow user to see the message
                            setTimeout(() => {{
                                // Try to close the window
                                if (window.opener) {{
                                    window.close();
                                }} else {{
                                    // If window.opener is not available, try alternative methods
                                    window.close();
                                    // If all else fails, redirect to a closing page
                                    window.location.replace('about:blank');
                                }}
                            }}, 2000); // 2 second delay
                        }} else {{
                            alert('Error al guardar la firma: ' + data.message);
                        }}
                    }})
                    .catch(error => {{
                        console.error('Error:', error);
                        alert('Error de conexión al guardar la firma.');
                    }});
                }}
                
                // Auto-resize canvas
                function resizeCanvas() {{
                    const ratio = Math.max(window.devicePixelRatio || 1, 1);
                    canvas.width = canvas.offsetWidth * ratio;
                    canvas.height = canvas.offsetHeight * ratio;
                    canvas.getContext("2d").scale(ratio, ratio);
                    signaturePad.clear();
                }}
                
                window.addEventListener("resize", resizeCanvas);
                resizeCanvas();
            </script>
        </body>
        </html>
        """
        return signature_html
