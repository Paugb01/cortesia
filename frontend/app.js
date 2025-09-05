// Configuration
const API_BASE = window.location.origin + '/api';

// Global state
let currentView = 'welcome';
let empresas = [];
let vehiculosDisponibles = [];

// Utility functions
function showNotification(title, message, type = 'info') {
    const modal = document.getElementById('notificationModal');
    const icon = document.getElementById('notificationIcon');
    const titleEl = document.getElementById('notificationTitle');
    const messageEl = document.getElementById('notificationMessage');
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    
    // Set icon based on type
    icon.className = type === 'success' ? 'fas fa-check-circle text-green-500' :
                     type === 'error' ? 'fas fa-exclamation-circle text-red-500' :
                     'fas fa-info-circle text-blue-500';
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function hideNotification() {
    const modal = document.getElementById('notificationModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
}

// Helper function for cancel buttons
function handleCancelButton(buttonType) {
    console.log(`🔙 [BUTTON CLICK] Cancel Button - User clicked "${buttonType}" cancel button`);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    console.log('   ↳ Returning to welcome screen from:', currentView);
    showWelcome();
}

// API calls
async function fetchData(endpoint) {
    console.log(`🌐 [API REQUEST] GET ${endpoint}`);
    try {
        const response = await fetch(`${API_BASE}${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log(`   ✅ GET ${endpoint} - Success:`, data.length ? `${data.length} records` : 'Data received');
        return data;
    } catch (error) {
        console.error(`   ❌ GET ${endpoint} - Error:`, error);
        showNotification('Error', 'Error al conectar con el servidor', 'error');
        return null;
    }
}

async function postData(endpoint, data) {
    console.log(`🌐 [API REQUEST] POST ${endpoint}`, data);
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log(`   ✅ POST ${endpoint} - Success:`, result);
        return result;
    } catch (error) {
        console.error(`   ❌ POST ${endpoint} - Error:`, error);
        showNotification('Error', error.message, 'error');
        return null;
    }
}

// Load initial data
async function loadInitialData() {
    try {
        const [empresasData, vehiculosData] = await Promise.all([
            fetchData('/empresas'),
            fetchData('/vehiculos/disponibles')
        ]);
        
        if (empresasData) {
            empresas = empresasData;
            document.getElementById('empresasActivas').textContent = empresas.length;
        }
        
        if (vehiculosData) {
            vehiculosDisponibles = vehiculosData;
            document.getElementById('vehiculosDisponibles').textContent = vehiculosDisponibles.length;
        }
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

// View renderers
function renderNewContractForm() {
    return `
        <div class="max-w-2xl mx-auto">
            <h2 class="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <i class="fas fa-file-contract mr-3 text-green-600"></i>
                Nuevo Contrato de Cortesía
            </h2>
            
            <form id="contratoForm" class="space-y-6">
                <!-- Empresa -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-building mr-2"></i>Empresa
                    </label>
                    <select id="empresa" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                        <option value="">Seleccionar empresa...</option>
                        ${empresas.map(emp => `<option value="${emp.id_empresa}">${emp.entidad}</option>`).join('')}
                    </select>
                </div>

                <!-- Cliente - Información Personal -->
                <div class="border-l-4 border-blue-500 pl-4 mb-4">
                    <h3 class="text-lg font-semibold text-gray-700 mb-3">
                        <i class="fas fa-user mr-2"></i>Datos del Cliente
                    </h3>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-user mr-2"></i>Nombre Cliente *
                        </label>
                        <input type="text" id="clienteNombre" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Apellidos</label>
                        <input type="text" id="clienteApellido" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-id-card mr-2"></i>DNI
                        </label>
                        <input type="text" id="clienteDni" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="12345678A">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-phone mr-2"></i>Teléfono
                        </label>
                        <input type="tel" id="clienteTelefono" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="971234567">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-1 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-envelope mr-2"></i>Email
                        </label>
                        <input type="email" id="clienteEmail" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="cliente@ejemplo.com">
                    </div>
                </div>

                <!-- Cliente - Dirección -->
                <div class="border-l-4 border-green-500 pl-4 mb-4 mt-6">
                    <h3 class="text-lg font-semibold text-gray-700 mb-3">
                        <i class="fas fa-map-marker-alt mr-2"></i>Dirección del Cliente
                    </h3>
                </div>

                <div class="grid grid-cols-1 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-home mr-2"></i>Domicilio
                        </label>
                        <input type="text" id="clienteDomicilio" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Calle Mayor, 123">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-city mr-2"></i>Población
                        </label>
                        <input type="text" id="clientePoblacion" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Palma">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-map mr-2"></i>Provincia
                        </label>
                        <input type="text" id="clienteProvincia" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Baleares">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-mail-bulk mr-2"></i>Código Postal
                        </label>
                        <input type="text" id="clienteCp" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="07001">
                    </div>
                </div>

                <!-- Vehículo -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-car mr-2"></i>Vehículo
                    </label>
                    <select id="vehiculo" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required disabled>
                        <option value="">Primero selecciona una empresa...</option>
                    </select>
                    <div id="vehiculoLoading" class="hidden mt-2 text-sm text-gray-500">
                        <i class="fas fa-spinner fa-spin mr-2"></i>Cargando vehículos...
                    </div>
                </div>

                <!-- Fechas -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-calendar-alt mr-2"></i>Fecha Inicio *
                        </label>
                        <input type="date" id="fechaInicio" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-calendar-check mr-2"></i>Fecha Prevista Fin *
                        </label>
                        <input type="date" id="fechaPrevFin" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                    </div>
                </div>

                <!-- Buttons -->
                <div class="flex gap-4 pt-6">
                    <button type="submit" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium">
                        <i class="fas fa-check mr-2"></i>Crear Contrato
                    </button>
                    <button type="button" onclick="handleCancelButton('Contract Form')" class="bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    `;
}

function renderNewVehicleForm() {
    return `
        <div class="max-w-2xl mx-auto">
            <h2 class="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <i class="fas fa-car-side mr-3 text-blue-600"></i>
                Registrar Nuevo Vehículo
            </h2>
            
            <form id="vehiculoForm" class="space-y-6">
                <!-- Empresa -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-building mr-2"></i>Empresa Propietaria *
                    </label>
                    <select id="vehiculoEmpresa" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                        <option value="">Seleccionar empresa...</option>
                        ${empresas.map(emp => `<option value="${emp.id_empresa}">${emp.entidad}</option>`).join('')}
                    </select>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-tag mr-2"></i>Marca
                        </label>
                        <input type="text" id="vehiculoMarca" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="ej: Toyota, Ford">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-car mr-2"></i>Modelo *
                        </label>
                        <input type="text" id="vehiculoModelo" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required placeholder="ej: Corolla, Focus">
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-license-plate mr-2"></i>Matrícula *
                        </label>
                        <input type="text" id="vehiculoMatricula" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required placeholder="1234ABC" maxlength="7" style="text-transform: uppercase;">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-tachometer-alt mr-2"></i>Kilómetros
                        </label>
                        <input type="number" id="vehiculoKms" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="0">
                    </div>
                </div>

                <!-- Buttons -->
                <div class="flex gap-4 pt-6">
                    <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium">
                        <i class="fas fa-plus mr-2"></i>Registrar Vehículo
                    </button>
                    <button type="button" onclick="handleCancelButton('Vehicle Form')" class="bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    `;
}

function renderActiveContracts(contratos = []) {
    if (!contratos || contratos.length === 0) {
        return `
            <div>
                <h2 class="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                    <i class="fas fa-list-alt mr-3 text-blue-600"></i>
                    Contratos Activos
                </h2>
                
                <div class="text-center py-12">
                    <i class="fas fa-inbox text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-600 text-lg mb-4">No hay contratos activos</p>
                    <button onclick="handleCancelButton('Active Contracts View')" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                        Volver al Inicio
                    </button>
                </div>
            </div>
        `;
    }

    return `
        <div>
            <h2 class="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <i class="fas fa-list-alt mr-3 text-blue-600"></i>
                Contratos Activos
                <span class="ml-3 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                    ${contratos.length} ${contratos.length === 1 ? 'contrato' : 'contratos'}
                </span>
            </h2>
            
            <!-- Summary Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                ${renderContractSummaryCards(contratos)}
            </div>

            <!-- Filters and Search -->
            <div class="bg-gray-50 p-4 rounded-lg mb-6">
                <div class="flex flex-wrap gap-4 items-center">
                    <div class="flex-1 min-w-64">
                        <input type="text" id="searchContracts" placeholder="Buscar por cliente, vehículo o empresa..." 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <select id="filterEmpresa" class="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Todas las empresas</option>
                        ${[...new Set(contratos.map(c => c.empresa.entidad))].map(empresa => 
                            `<option value="${empresa}">${empresa}</option>`
                        ).join('')}
                    </select>
                    <select id="filterStatus" class="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Todos los estados</option>
                        <option value="vence_pronto">Vence pronto (≤ 3 días)</option>
                        <option value="vencido">Vencido</option>
                        <option value="activo">En plazo</option>
                    </select>
                    <button onclick="clearContractFilters()" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">
                        <i class="fas fa-times mr-1"></i> Limpiar
                    </button>
                </div>
            </div>

            <!-- Contracts Table -->
            <div class="bg-white rounded-lg shadow overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="min-w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehículo</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fechas</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="contractsTableBody" class="bg-white divide-y divide-gray-200">
                            ${contratos.map(contrato => renderContractRow(contrato)).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-6 flex flex-wrap gap-4">
                <button onclick="handleCancelButton('Active Contracts View')" class="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg">
                    <i class="fas fa-arrow-left mr-2"></i> Volver al Inicio
                </button>
                <button onclick="exportActiveContracts()" class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg">
                    <i class="fas fa-download mr-2"></i> Exportar Lista
                </button>
                <button onclick="refreshActiveContracts()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                    <i class="fas fa-sync mr-2"></i> Actualizar
                </button>
            </div>
        </div>
    `;
}

function renderContractSummaryCards(contratos) {
    const overdue = contratos.filter(c => c.dias_restantes < 0).length;
    const expiringSoon = contratos.filter(c => c.dias_restantes >= 0 && c.dias_restantes <= 3).length;
    const totalActive = contratos.length;

    return `
        <div class="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
            <div class="flex items-center">
                <i class="fas fa-exclamation-triangle text-red-400 text-xl mr-3"></i>
                <div>
                    <p class="text-sm font-medium text-red-800">Contratos Vencidos</p>
                    <p class="text-2xl font-bold text-red-900">${overdue}</p>
                </div>
            </div>
        </div>
        <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
            <div class="flex items-center">
                <i class="fas fa-clock text-yellow-400 text-xl mr-3"></i>
                <div>
                    <p class="text-sm font-medium text-yellow-800">Vencen Pronto (≤3 días)</p>
                    <p class="text-2xl font-bold text-yellow-900">${expiringSoon}</p>
                </div>
            </div>
        </div>
        <div class="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
            <div class="flex items-center">
                <i class="fas fa-handshake text-blue-400 text-xl mr-3"></i>
                <div>
                    <p class="text-sm font-medium text-blue-800">Total Activos</p>
                    <p class="text-2xl font-bold text-blue-900">${totalActive}</p>
                </div>
            </div>
        </div>
    `;
}

function renderContractRow(contrato) {
    const isOverdue = contrato.dias_restantes < 0;
    const isExpiringSoon = contrato.dias_restantes >= 0 && contrato.dias_restantes <= 3;
    
    let statusClass = 'bg-green-100 text-green-800';
    let statusIcon = 'fas fa-check-circle';
    let statusText = 'En plazo';
    
    if (isOverdue) {
        statusClass = 'bg-red-100 text-red-800';
        statusIcon = 'fas fa-exclamation-triangle';
        statusText = `Vencido (${Math.abs(contrato.dias_restantes)} días)`;
    } else if (isExpiringSoon) {
        statusClass = 'bg-yellow-100 text-yellow-800';
        statusIcon = 'fas fa-clock';
        statusText = `Vence en ${contrato.dias_restantes} ${contrato.dias_restantes === 1 ? 'día' : 'días'}`;
    } else {
        statusText = `${contrato.dias_restantes} días restantes`;
    }

    const clienteName = `${contrato.cliente.nombre} ${contrato.cliente.apellido || ''}`.trim();
    const vehicleInfo = `${contrato.vehiculo.marca || ''} ${contrato.vehiculo.modelo}`.trim();
    const startDate = new Date(contrato.fecha_inicio).toLocaleDateString('es-ES');
    const endDate = new Date(contrato.fecha_prevfin).toLocaleDateString('es-ES');

    return `
        <tr class="hover:bg-gray-50 contract-row" 
            data-cliente="${clienteName.toLowerCase()}"
            data-vehiculo="${vehicleInfo.toLowerCase()}"
            data-empresa="${contrato.empresa.entidad.toLowerCase()}"
            data-status="${isOverdue ? 'vencido' : isExpiringSoon ? 'vence_pronto' : 'activo'}">
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <i class="fas fa-user text-gray-400 mr-3"></i>
                    <div>
                        <div class="text-sm font-medium text-gray-900">${clienteName}</div>
                        ${contrato.cliente.telefono ? `<div class="text-sm text-gray-500">${contrato.cliente.telefono}</div>` : ''}
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <i class="fas fa-car text-gray-400 mr-3"></i>
                    <div>
                        <div class="text-sm font-medium text-gray-900">${vehicleInfo}</div>
                        <div class="text-sm text-gray-500">${contrato.vehiculo.matricula}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <i class="fas fa-building text-gray-400 mr-3"></i>
                    <div class="text-sm text-gray-900">${contrato.empresa.entidad}</div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                    <div><strong>Inicio:</strong> ${startDate}</div>
                    <div><strong>Fin:</strong> ${endDate}</div>
                    <div class="text-xs text-gray-500 mt-1">${contrato.dias_activo} días activo</div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}">
                    <i class="${statusIcon} mr-1"></i>
                    ${statusText}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button onclick="viewContractDetails(${contrato.id_contrato})" 
                        class="text-blue-600 hover:text-blue-900 p-1" title="Ver detalles">
                    <i class="fas fa-eye"></i>
                </button>
                <button onclick="returnVehicle(${contrato.id_contrato})" 
                        class="text-green-600 hover:text-green-900 p-1" title="Devolver vehículo">
                    <i class="fas fa-undo"></i>
                </button>
                <button onclick="extendContract(${contrato.id_contrato})" 
                        class="text-yellow-600 hover:text-yellow-900 p-1" title="Extender contrato">
                    <i class="fas fa-calendar-plus"></i>
                </button>
            </td>
        </tr>
    `;
}

function renderWelcomeContent() {
    return `
        <div id="welcomeContent" class="text-center py-12">
            <i class="fas fa-handshake text-6xl text-blue-600 mb-4"></i>
            <h2 class="text-3xl font-bold text-gray-800 mb-4">Bienvenido al Sistema de Contratos</h2>
            <p class="text-gray-600 text-lg">Selecciona una opción del menú superior para comenzar</p>
            
            <!-- Quick Stats -->
            <div class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-md mx-auto">
                <div class="bg-green-50 p-4 rounded-lg">
                    <div class="text-2xl font-bold text-green-600" id="vehiculosDisponibles">-</div>
                    <div class="text-sm text-gray-600">Vehículos Disponibles</div>
                </div>
                <div class="bg-blue-50 p-4 rounded-lg">
                    <div class="text-2xl font-bold text-blue-600" id="empresasActivas">-</div>
                    <div class="text-sm text-gray-600">Empresas Activas</div>
                </div>
            </div>
        </div>
    `;
}

// View controllers
function showWelcome() {
    console.log('🏠 [VIEW CHANGE] showWelcome() - Navigating to welcome/home screen');
    console.log('   ↳ Previous view:', currentView);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    currentView = 'welcome';
    document.getElementById('contentArea').innerHTML = renderWelcomeContent();
    loadInitialData(); // Refresh stats
}

function showNewContractForm() {
    console.log('📝 [VIEW CHANGE] showNewContractForm() - Loading new contract form');
    console.log('   ↳ Previous view:', currentView);
    console.log('   ↳ Available companies:', empresas.length);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    currentView = 'newContract';
    document.getElementById('contentArea').innerHTML = renderNewContractForm();
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaInicio').value = today;
    
    // Add form submission handler
    document.getElementById('contratoForm').addEventListener('submit', handleContractSubmit);
    
    // Add company selection event listener to load vehicles
    document.getElementById('empresa').addEventListener('change', async function(e) {
        const empresaId = e.target.value;
        const vehiculoSelect = document.getElementById('vehiculo');
        const loadingDiv = document.getElementById('vehiculoLoading');
        
        if (empresaId) {
            console.log('🏢 [COMPANY SELECTED] Loading vehicles for company:', empresaId);
            
            // Show loading and disable vehicle select
            loadingDiv.classList.remove('hidden');
            vehiculoSelect.disabled = true;
            vehiculoSelect.innerHTML = '<option value="">Cargando vehículos...</option>';
            
            try {
                const vehiculos = await fetchData(`/vehiculos/disponibles/${empresaId}`);
                
                if (vehiculos && vehiculos.length > 0) {
                    vehiculoSelect.innerHTML = '<option value="">Seleccionar vehículo...</option>' +
                        vehiculos.map(veh => `<option value="${veh.id_vehiculo}">${veh.modelo} - ${veh.matricula}</option>`).join('');
                    vehiculoSelect.disabled = false;
                    console.log('   ✅ Loaded', vehiculos.length, 'vehicles for company');
                } else {
                    vehiculoSelect.innerHTML = '<option value="">No hay vehículos disponibles</option>';
                    console.log('   ⚠️ No vehicles available for this company');
                }
            } catch (error) {
                console.error('❌ [ERROR] Failed to load vehicles for company:', error);
                vehiculoSelect.innerHTML = '<option value="">Error al cargar vehículos</option>';
            }
            
            loadingDiv.classList.add('hidden');
        } else {
            // Reset vehicle select when no company is selected
            vehiculoSelect.innerHTML = '<option value="">Primero selecciona una empresa...</option>';
            vehiculoSelect.disabled = true;
        }
    });
}

function showNewVehicleForm() {
    console.log('🚗 [VIEW CHANGE] showNewVehicleForm() - Loading new vehicle form');
    console.log('   ↳ Previous view:', currentView);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    currentView = 'newVehicle';
    document.getElementById('contentArea').innerHTML = renderNewVehicleForm();
    
    // Add form submission handler
    document.getElementById('vehiculoForm').addEventListener('submit', handleVehicleSubmit);
    
    // Add matricula formatting
    document.getElementById('vehiculoMatricula').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[^0-9A-Z]/g, '').toUpperCase();
    });
}

function showActiveContracts() {
    console.log('📋 [VIEW CHANGE] showActiveContracts() - Loading active contracts view');
    console.log('   ↳ Previous view:', currentView);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    currentView = 'activeContracts';
    loadActiveContracts();
}

async function loadActiveContracts() {
    try {
        console.log('📊 [API REQUEST] Loading active contracts data...');
        const contratos = await fetchData('/contratos/activos');
        if (contratos) {
            console.log('   ✅ Active contracts data loaded:', contratos.length, 'contracts');
            document.getElementById('contentArea').innerHTML = renderActiveContracts(contratos);
            attachActiveContractsEvents();
        }
    } catch (error) {
        console.error('❌ [ERROR] Failed to load active contracts:', error);
        document.getElementById('contentArea').innerHTML = renderActiveContracts([]);
        showNotification('Error', 'No se pudieron cargar los contratos activos', 'error');
    }
}

function showVehiclesDashboard() {
    console.log('🚗 [VIEW CHANGE] showVehiclesDashboard() - Loading vehicles dashboard');
    console.log('   ↳ Previous view:', currentView);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    currentView = 'vehiclesDashboard';
    loadVehiclesDashboard();
}

async function loadVehiclesDashboard() {
    try {
        console.log('📊 [API REQUEST] Loading vehicles data...');
        const vehiculos = await fetchData('/vehiculos');
        if (vehiculos) {
            console.log('   ✅ Vehicles data loaded:', vehiculos.length, 'vehicles');
            document.getElementById('contentArea').innerHTML = renderVehiclesDashboard(vehiculos);
        }
    } catch (error) {
        console.error('❌ [ERROR] Failed to load vehicles dashboard:', error);
        showNotification('Error', 'No se pudieron cargar los vehículos', 'error');
    }
}

function renderVehiclesDashboard(vehiculos) {
    // Sort vehicles: en uso first, then disponibles, then vendidos
    const vehiculosSorted = [...vehiculos].sort((a, b) => {
        if (a.en_uso && !b.en_uso) return -1;
        if (!a.en_uso && b.en_uso) return 1;
        if (a.estado === 'vendido' && b.estado !== 'vendido') return 1;
        if (a.estado !== 'vendido' && b.estado === 'vendido') return -1;
        return 0;
    });
    
    const disponibles = vehiculos.filter(v => !v.en_uso && v.estado === 'disponible');
    const enUso = vehiculos.filter(v => v.en_uso);
    const vendidos = vehiculos.filter(v => v.estado === 'vendido');
    
    return `
        <div class="max-w-7xl mx-auto">
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-3xl font-bold text-gray-800 flex items-center">
                    <i class="fas fa-cars mr-3 text-purple-600"></i>
                    Dashboard de Vehículos
                </h2>
                <button onclick="showWelcome()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg">
                    <i class="fas fa-arrow-left mr-2"></i>Volver
                </button>
            </div>
            
            <!-- Summary Stats -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i class="fas fa-check-circle text-2xl text-green-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-2xl font-bold text-green-600">${disponibles.length}</div>
                            <div class="text-sm text-gray-600">Disponibles</div>
                        </div>
                    </div>
                </div>
                
                <div class="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i class="fas fa-user text-2xl text-blue-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-2xl font-bold text-blue-600">${enUso.length}</div>
                            <div class="text-sm text-gray-600">En Uso</div>
                        </div>
                    </div>
                </div>
                
                <div class="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-lg">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i class="fas fa-tag text-2xl text-yellow-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-2xl font-bold text-yellow-600">${vendidos.length}</div>
                            <div class="text-sm text-gray-600">Vendidos</div>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50 border-l-4 border-gray-500 p-6 rounded-lg">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i class="fas fa-list text-2xl text-gray-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-2xl font-bold text-gray-600">${vehiculos.length}</div>
                            <div class="text-sm text-gray-600">Total</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Vehicles Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${vehiculosSorted.map(vehiculo => renderVehicleCard(vehiculo)).join('')}
            </div>
        </div>
    `;
}

function renderVehicleCard(vehiculo) {
    const statusColor = vehiculo.estado === 'vendido' ? 'border-yellow-500 bg-yellow-50' : 
                       vehiculo.en_uso ? 'border-blue-500 bg-blue-50' : 
                       'border-green-500 bg-green-50';
    
    const statusIcon = vehiculo.estado === 'vendido' ? 'fas fa-tag text-yellow-600' :
                      vehiculo.en_uso ? 'fas fa-user text-blue-600' : 
                      'fas fa-check-circle text-green-600';
    
    const statusText = vehiculo.estado === 'vendido' ? 'Vendido' :
                      vehiculo.en_uso ? 'En Uso' : 
                      'Disponible';
    
    return `
        <div class="border-2 ${statusColor} rounded-lg p-6 shadow-lg">
            <div class="flex justify-between items-start mb-4">
                <div class="flex-1">
                    <h3 class="text-lg font-bold text-gray-800 mb-2">
                        ${vehiculo.marca ? vehiculo.marca + ' ' : ''}${vehiculo.modelo}
                    </h3>
                    <div class="text-xl font-mono text-gray-700 bg-white px-3 py-1 rounded border">
                        ${vehiculo.matricula}
                    </div>
                    <div class="mt-2 text-sm text-gray-600">
                        <i class="fas fa-building mr-2"></i>${vehiculo.empresa}
                    </div>
                </div>
                <div class="flex flex-col items-end">
                    <div class="flex items-center mb-2">
                        <i class="${statusIcon} mr-2"></i>
                        <span class="font-semibold text-sm">${statusText}</span>
                    </div>
                </div>
            </div>
            
            <div class="space-y-2 text-sm text-gray-600">
                ${vehiculo.kms ? `<div><i class="fas fa-tachometer-alt mr-2"></i>${vehiculo.kms.toLocaleString()} km</div>` : ''}
                <div><i class="fas fa-calendar mr-2"></i>Registrado: ${formatDate(vehiculo.creado_en)}</div>
            </div>
            
            ${vehiculo.contrato_activo ? `
                <div class="mt-4 pt-4 border-t border-gray-200">
                    <h4 class="font-semibold text-gray-700 mb-2">
                        <i class="fas fa-file-contract mr-2"></i>Contrato Activo
                    </h4>
                    <div class="space-y-1 text-sm text-gray-600">
                        <div><i class="fas fa-user mr-2"></i>${vehiculo.contrato_activo.cliente}</div>
                        <div><i class="fas fa-building mr-2"></i>${vehiculo.contrato_activo.empresa}</div>
                        <div><i class="fas fa-calendar-alt mr-2"></i>Inicio: ${formatDate(vehiculo.contrato_activo.fecha_inicio)}</div>
                        <div><i class="fas fa-calendar-check mr-2"></i>Fin prev.: ${formatDate(vehiculo.contrato_activo.fecha_prevfin)}</div>
                    </div>
                </div>
            ` : ''}
            
            <!-- Actions -->
            ${vehiculo.estado === 'disponible' && !vehiculo.en_uso ? `
                <div class="mt-4 pt-4 border-t border-gray-200">
                    <button onclick="marcarVehiculoVendido(${vehiculo.id_vehiculo}, '${vehiculo.matricula}')" 
                            class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                        <i class="fas fa-tag mr-2"></i>Marcar como Vendido
                    </button>
                </div>
            ` : ''}
            
            ${vehiculo.estado === 'vendido' ? `
                <div class="mt-4 pt-4 border-t border-yellow-200">
                    <div class="flex items-center text-yellow-700 text-sm">
                        <i class="fas fa-info-circle mr-2"></i>
                        <span>Este vehículo ha sido vendido</span>
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

// Form handlers
async function handleContractSubmit(e) {
    e.preventDefault();
    console.log('📋 [FORM SUBMIT] Contract Form - User submitted new contract form');
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    
    const formData = {
        id_empresa: parseInt(document.getElementById('empresa').value),
        id_vehiculo: parseInt(document.getElementById('vehiculo').value),
        fecha_inicio: document.getElementById('fechaInicio').value,
        fecha_prevfin: document.getElementById('fechaPrevFin').value
    };
    
    const clienteData = {
        nombre: document.getElementById('clienteNombre').value,
        apellido: document.getElementById('clienteApellido').value || null,
        dni: document.getElementById('clienteDni').value || null,
        telefono: document.getElementById('clienteTelefono').value || null,
        email: document.getElementById('clienteEmail').value || null,
        domicilio: document.getElementById('clienteDomicilio').value || null,
        poblacion: document.getElementById('clientePoblacion').value || null,
        provincia: document.getElementById('clienteProvincia').value || null,
        cp: document.getElementById('clienteCp').value || null
    };
    
    console.log('   ↳ Contract data:', formData);
    console.log('   ↳ Client data:', clienteData);
    
    try {
        console.log('   ↳ Creating client...');
        // Create client first
        const cliente = await postData('/clientes', clienteData);
        if (!cliente) {
            console.log('   ❌ Client creation failed');
            return;
        }
        console.log('   ✅ Client created:', cliente);
        
        // Add client ID to contract data
        formData.id_cliente = cliente.id_cliente;
        
        console.log('   ↳ Creating contract...');
        // Create contract
        const contrato = await postData('/contratos', formData);
        if (contrato) {
            console.log('   ✅ Contract created successfully:', contrato);
            console.log('   ↳ Showing success notification and returning to home');
            showNotification('¡Éxito!', 'Contrato creado correctamente', 'success');
            setTimeout(() => {
                hideNotification();
                showWelcome();
            }, 2000);
        }
    } catch (error) {
        console.error('❌ [ERROR] Contract creation failed:', error);
    }
}

async function handleVehicleSubmit(e) {
    e.preventDefault();
    console.log('🚗 [FORM SUBMIT] Vehicle Form - User submitted new vehicle form');
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    
    const formData = {
        id_empresa: parseInt(document.getElementById('vehiculoEmpresa').value),
        marca: document.getElementById('vehiculoMarca').value || null,
        modelo: document.getElementById('vehiculoModelo').value,
        matricula: document.getElementById('vehiculoMatricula').value,
        kms: parseInt(document.getElementById('vehiculoKms').value) || null
    };
    
    console.log('   ↳ Vehicle data:', formData);
    
    console.log('   ↳ Submitting to API...');
    const vehiculo = await postData('/vehiculos', formData);
    if (vehiculo) {
        console.log('   ✅ Vehicle registered successfully:', vehiculo);
        console.log('   ↳ Showing success notification and returning to home');
        showNotification('¡Éxito!', 'Vehículo registrado correctamente', 'success');
        setTimeout(() => {
            hideNotification();
            showWelcome();
        }, 2000);
    } else {
        console.log('   ❌ Vehicle registration failed');
    }
}

// Vehicle selling function
async function marcarVehiculoVendido(idVehiculo, matricula) {
    console.log('🏷️ [VEHICLE SALE] marcarVehiculoVendido() - User wants to mark vehicle as sold');
    console.log('   ↳ Vehicle ID:', idVehiculo);
    console.log('   ↳ License plate:', matricula);
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    
    const confirmacion = confirm(`¿Estás seguro de que quieres marcar el vehículo ${matricula} como VENDIDO?\n\nEsta acción no se puede deshacer.`);
    
    if (!confirmacion) {
        console.log('   ❌ User cancelled vehicle sale');
        return;
    }
    
    try {
        console.log('   ↳ Calling API to mark vehicle as sold...');
        const response = await fetch(`${API_BASE}/vehiculos/${idVehiculo}/vender`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('   ✅ Vehicle marked as sold successfully:', result);
            showNotification('¡Éxito!', `Vehículo ${matricula} marcado como vendido`, 'success');
            
            // Refresh the vehicles dashboard
            setTimeout(() => {
                hideNotification();
                loadVehiclesDashboard();
            }, 2000);
        } else {
            const error = await response.json();
            console.log('   ❌ Failed to mark vehicle as sold:', error);
            showNotification('Error', error.detail || 'No se pudo marcar el vehículo como vendido', 'error');
        }
    } catch (error) {
        console.error('❌ [ERROR] Exception while marking vehicle as sold:', error);
        showNotification('Error', 'Error de conexión al marcar el vehículo como vendido', 'error');
    }
}

// Event listeners
// Active Contracts Functions
function attachActiveContractsEvents() {
    const searchInput = document.getElementById('searchContracts');
    const empresaFilter = document.getElementById('filterEmpresa');
    const statusFilter = document.getElementById('filterStatus');

    if (searchInput) {
        searchInput.addEventListener('input', filterActiveContracts);
    }
    if (empresaFilter) {
        empresaFilter.addEventListener('change', filterActiveContracts);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterActiveContracts);
    }
}

function filterActiveContracts() {
    const searchTerm = document.getElementById('searchContracts')?.value.toLowerCase() || '';
    const empresaFilter = document.getElementById('filterEmpresa')?.value || '';
    const statusFilter = document.getElementById('filterStatus')?.value || '';
    
    const rows = document.querySelectorAll('.contract-row');
    
    rows.forEach(row => {
        const clienteText = row.dataset.cliente || '';
        const vehiculoText = row.dataset.vehiculo || '';
        const empresaText = row.dataset.empresa || '';
        const statusText = row.dataset.status || '';
        
        const matchesSearch = !searchTerm || 
            clienteText.includes(searchTerm) || 
            vehiculoText.includes(searchTerm) || 
            empresaText.includes(searchTerm);
        
        const matchesEmpresa = !empresaFilter || empresaText === empresaFilter.toLowerCase();
        const matchesStatus = !statusFilter || statusText === statusFilter;
        
        const shouldShow = matchesSearch && matchesEmpresa && matchesStatus;
        row.style.display = shouldShow ? '' : 'none';
    });
}

function clearContractFilters() {
    document.getElementById('searchContracts').value = '';
    document.getElementById('filterEmpresa').value = '';
    document.getElementById('filterStatus').value = '';
    filterActiveContracts();
}

function refreshActiveContracts() {
    console.log('🔄 [ACTION] Refreshing active contracts...');
    loadActiveContracts();
}

function exportActiveContracts() {
    console.log('📊 [ACTION] Exporting active contracts...');
    showNotification('Info', 'Función de exportación en desarrollo', 'info');
}

function viewContractDetails(contractId) {
    console.log('👁️ [ACTION] Viewing contract details for ID:', contractId);
    showNotification('Info', `Ver detalles del contrato #${contractId} - En desarrollo`, 'info');
}

function returnVehicle(contractId) {
    console.log('🔄 [ACTION] Returning vehicle for contract ID:', contractId);
    if (confirm('¿Confirmar devolución del vehículo? Esta acción cerrará el contrato.')) {
        // TODO: Implement vehicle return API call
        showNotification('Success', `Devolución de vehículo (contrato #${contractId}) - En desarrollo`, 'success');
    }
}

function extendContract(contractId) {
    console.log('📅 [ACTION] Extending contract ID:', contractId);
    showNotification('Info', `Extensión de contrato #${contractId} - En desarrollo`, 'info');
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 [SYSTEM START] DOM Content Loaded - Initializing Cortesía Vehicle Management System');
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    console.log('   ↳ API Base URL:', API_BASE);
    console.log('   ↳ Setting up event listeners...');
    
    // Check if buttons exist
    const btnNuevoContrato = document.getElementById('btnNuevoContrato');
    const btnNuevoVehiculo = document.getElementById('btnNuevoVehiculo');
    const btnVerVehiculos = document.getElementById('btnVerVehiculos');
    const btnVerContratos = document.getElementById('btnVerContratos');
    
    console.log('🔍 [BUTTON CHECK] Button elements found:', {
        btnNuevoContrato: !!btnNuevoContrato,
        btnNuevoVehiculo: !!btnNuevoVehiculo,
        btnVerVehiculos: !!btnVerVehiculos,
        btnVerContratos: !!btnVerContratos
    });
    
    // Button event listeners
    if (btnNuevoContrato) {
        btnNuevoContrato.addEventListener('click', function(e) {
            console.log('🟢 [BUTTON CLICK] Nuevo Contrato - User clicked "New Contract" button');
            console.log('   ↳ Timestamp:', new Date().toLocaleString());
            console.log('   ↳ Current view:', currentView);
            e.preventDefault();
            showNewContractForm();
        });
    }
    
    if (btnNuevoVehiculo) {
        btnNuevoVehiculo.addEventListener('click', function(e) {
            console.log('🔵 [BUTTON CLICK] Nuevo Vehículo - User clicked "Register Vehicle" button');
            console.log('   ↳ Timestamp:', new Date().toLocaleString());
            console.log('   ↳ Current view:', currentView);
            e.preventDefault();
            showNewVehicleForm();
        });
    }
    
    if (btnVerVehiculos) {
        btnVerVehiculos.addEventListener('click', function(e) {
            console.log('🟣 [BUTTON CLICK] Ver Vehículos - User clicked "View Vehicles" button');
            console.log('   ↳ Timestamp:', new Date().toLocaleString());
            console.log('   ↳ Current view:', currentView);
            e.preventDefault();
            showVehiclesDashboard();
        });
    }
    
    if (btnVerContratos) {
        btnVerContratos.addEventListener('click', function(e) {
            console.log('⚫ [BUTTON CLICK] Ver Contratos - User clicked "View Active Contracts" button');
            console.log('   ↳ Timestamp:', new Date().toLocaleString());
            console.log('   ↳ Current view:', currentView);
            e.preventDefault();
            showActiveContracts();
        });
    }
    
    const closeNotification = document.getElementById('closeNotification');
    if (closeNotification) {
        closeNotification.addEventListener('click', function(e) {
            console.log('❌ [BUTTON CLICK] Close Notification - User closed notification modal');
            console.log('   ↳ Timestamp:', new Date().toLocaleString());
            hideNotification();
        });
    }
    
    // Load initial data
    console.log('📊 [DATA INIT] Loading initial data...');
    loadInitialData();
    
    console.log('✅ [SYSTEM READY] Application initialized successfully - Ready for user interaction');
});
