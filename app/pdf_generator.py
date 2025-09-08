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
            print(f"DEBUG: Starting signature overlay process")
            print(f"DEBUG: Signature image path: {signature_image_path}")
            print(f"DEBUG: Signature exists: {os.path.exists(signature_image_path)}")
            
            if not os.path.exists(signature_image_path):
                print(f"ERROR: Signature file does not exist: {signature_image_path}")
                return pdf_buffer
            
            # Check file size
            file_size = os.path.getsize(signature_image_path)
            print(f"DEBUG: Signature file size: {file_size} bytes")
            
            # Create temporary files
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_base:
                temp_base.write(pdf_buffer.getvalue())
                temp_base_path = temp_base.name
            
            with tempfile.NamedTemporaryFile(suffix='.pdf', delete=False) as temp_overlay:
                temp_overlay_path = temp_overlay.name
            
            print(f"DEBUG: Creating overlay PDF at coordinates x={x}, y={y}, w={width}, h={height}")
            
            # Create signature overlay PDF with better positioning
            c = canvas.Canvas(temp_overlay_path, pagesize=A4)
            
            # Add a test rectangle to see positioning
            c.setStrokeColor(colors.red)
            c.setLineWidth(2)
            c.rect(x-5, y-5, width+10, height+10)
            
            # Add the signature image
            c.drawImage(signature_image_path, x, y, width=width, height=height, mask='auto', preserveAspectRatio=True)
            
            # Add text label for debugging
            c.setFont("Helvetica", 8)
            c.setFillColor(colors.blue)
            c.drawString(x, y-15, "SIGNATURE OVERLAY")
            
            c.showPage()
            c.save()
            
            print(f"DEBUG: Overlay PDF created successfully")
            
            # Merge overlay with original PDF
            reader_base = PdfReader(temp_base_path)
            reader_overlay = PdfReader(temp_overlay_path)
            writer = PdfWriter()
            
            print(f"DEBUG: Base PDF pages: {len(reader_base.pages)}")
            print(f"DEBUG: Overlay PDF pages: {len(reader_overlay.pages)}")
            
            for i, page in enumerate(reader_base.pages):
                page_out = page
                if i == page_num and len(reader_overlay.pages) > 0:
                    # Apply signature overlay to specified page
                    print(f"DEBUG: Applying overlay to page {i}")
                    page_out.merge_page(reader_overlay.pages[0])
                writer.add_page(page_out)
            
            # Write result to buffer
            result_buffer = BytesIO()
            writer.write(result_buffer)
            result_buffer.seek(0)
            
            print(f"DEBUG: Final PDF buffer size: {len(result_buffer.getvalue())} bytes")
            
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
                    # Apply signature overlay to page 1 (first page, 0-indexed)
                    buffer = self.add_signature_overlay_to_pdf(
                        buffer, 
                        signature_path, 
                        x=400,  # Right side position
                        y=20,   # Bottom area
                        width=150, 
                        height=50, 
                        page_num=0  # Page 1 (0-indexed)
                    )
                    # Apply signature overlay to page 2 (second page, 0-indexed)
                    buffer = self.add_signature_overlay_to_pdf(
                        buffer, 
                        signature_path, 
                        x=350,  # Center-right position
                        y=560,  # Top area
                        width=150, 
                        height=50, 
                        page_num=1  # Page 2 (0-indexed)
                    )
                else:
                    print(f"DEBUG: Signature file not found: {signature_path}")
        
        return buffer

    def generate_signature_pad_html(self, contract_id):
        """Generate HTML for canvas signature pad (legacy)"""
        signature_html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Firma Digital - Contrato #{contract_id}</title>
            <script src="https://cdn.jsdelivr.net/npm/signature_pad@4.0.0/dist/signature_pad.umd.min.js"></script>
            <style>
                body {{ font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }}
                .signature-container {{ border: 2px solid #ccc; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0; }}
                #signature-pad {{ border: 1px solid #ccc; border-radius: 5px; cursor: crosshair; }}
                .btn {{ padding: 10px 20px; margin: 0 10px; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; }}
                .btn-primary {{ background: #007bff; color: white; }}
                .btn-secondary {{ background: #6c757d; color: white; }}
                .btn-success {{ background: #28a745; color: white; }}
            </style>
        </head>
        <body>
            <h1>Firma Digital del Contrato #{contract_id}</h1>
            <div class="signature-container">
                <p>Por favor, firme en el espacio de abajo:</p>
                <canvas id="signature-pad" width="600" height="200"></canvas>
                <div class="buttons">
                    <button type="button" class="btn btn-secondary" onclick="clearSignature()">Limpiar</button>
                    <button type="button" class="btn btn-success" onclick="saveSignature()">Guardar Firma</button>
                </div>
            </div>
            <script>
                const canvas = document.getElementById('signature-pad');
                const signaturePad = new SignaturePad(canvas);
                
                function clearSignature() {{ signaturePad.clear(); }}
                
                function saveSignature() {{
                    if (signaturePad.isEmpty()) {{
                        alert('Por favor, proporcione una firma antes de guardar.');
                        return;
                    }}
                    
                    const dataURL = signaturePad.toDataURL();
                    fetch(`/api/contratos/{contract_id}/signature`, {{
                        method: 'POST',
                        headers: {{ 'Content-Type': 'application/json' }},
                        body: JSON.stringify({{ signature: dataURL }})
                    }})
                    .then(response => response.json())
                    .then(data => {{
                        if (data.success) {{
                            alert('Firma guardada correctamente.');
                            setTimeout(() => {{ window.close(); }}, 2000);
                        }} else {{
                            alert('Error al guardar la firma: ' + data.message);
                        }}
                    }})
                    .catch(error => {{
                        console.error('Error saving signature:', error);
                        alert('Error al guardar la firma.');
                    }});
                }}
                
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
                
                window.addEventListener("resize", resizeCanvas);
                resizeCanvas();
            </script>
        </body>
        </html>
        """
        return signature_html
