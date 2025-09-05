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

// API calls
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Fetch error:', error);
        showNotification('Error', 'Error al conectar con el servidor', 'error');
        return null;
    }
}

async function postData(endpoint, data) {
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
        
        return await response.json();
    } catch (error) {
        console.error('Post error:', error);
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

                <!-- Cliente -->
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
                        <label class="block text-sm font-medium text-gray-700 mb-2">DNI</label>
                        <input type="text" id="clienteDni" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="12345678A">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                        <input type="tel" id="clienteTelefono" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                    </div>
                </div>

                <!-- Vehículo -->
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-car mr-2"></i>Vehículo
                    </label>
                    <select id="vehiculo" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                        <option value="">Seleccionar vehículo...</option>
                        ${vehiculosDisponibles.map(veh => `<option value="${veh.id_vehiculo}">${veh.modelo} - ${veh.matricula}</option>`).join('')}
                    </select>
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
                    <button type="button" onclick="showWelcome()" class="bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg">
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
                    <button type="button" onclick="showWelcome()" class="bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg">
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    `;
}

function renderActiveContracts() {
    return `
        <div>
            <h2 class="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <i class="fas fa-list-alt mr-3 text-gray-600"></i>
                Contratos Activos
            </h2>
            
            <div class="text-center py-12">
                <i class="fas fa-clock text-4xl text-yellow-500 mb-4"></i>
                <p class="text-gray-600">Funcionalidad próximamente disponible</p>
                <button onclick="showWelcome()" class="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                    Volver al Inicio
                </button>
            </div>
        </div>
    `;
}

// View controllers
function showWelcome() {
    currentView = 'welcome';
    document.getElementById('contentArea').innerHTML = document.getElementById('welcomeContent').outerHTML;
    loadInitialData(); // Refresh stats
}

function showNewContractForm() {
    currentView = 'newContract';
    document.getElementById('contentArea').innerHTML = renderNewContractForm();
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaInicio').value = today;
    
    // Add form submission handler
    document.getElementById('contratoForm').addEventListener('submit', handleContractSubmit);
}

function showNewVehicleForm() {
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
    currentView = 'activeContracts';
    document.getElementById('contentArea').innerHTML = renderActiveContracts();
}

// Form handlers
async function handleContractSubmit(e) {
    e.preventDefault();
    
    const formData = {
        id_empresa: parseInt(document.getElementById('empresa').value),
        id_vehiculo: parseInt(document.getElementById('vehiculo').value),
        fecha_inicio: document.getElementById('fechaInicio').value,
        fecha_prevfin: document.getElementById('fechaPrevFin').value
    };
    
    const clienteData = {
        nombre: document.getElementById('clienteNombre').value,
        apellido: document.getElementById('clienteApellido').value || null,
        dni: document.getElementById('clienteDni').value || null
    };
    
    try {
        // Create client first
        const cliente = await postData('/clientes', clienteData);
        if (!cliente) return;
        
        // Add client ID to contract data
        formData.id_cliente = cliente.id_cliente;
        
        // Create contract
        const contrato = await postData('/contratos', formData);
        if (contrato) {
            showNotification('¡Éxito!', 'Contrato creado correctamente', 'success');
            setTimeout(() => {
                hideNotification();
                showWelcome();
            }, 2000);
        }
    } catch (error) {
        console.error('Error creating contract:', error);
    }
}

async function handleVehicleSubmit(e) {
    e.preventDefault();
    
    const formData = {
        marca: document.getElementById('vehiculoMarca').value || null,
        modelo: document.getElementById('vehiculoModelo').value,
        matricula: document.getElementById('vehiculoMatricula').value,
        kms: parseInt(document.getElementById('vehiculoKms').value) || null
    };
    
    const vehiculo = await postData('/vehiculos', formData);
    if (vehiculo) {
        showNotification('¡Éxito!', 'Vehículo registrado correctamente', 'success');
        setTimeout(() => {
            hideNotification();
            showWelcome();
        }, 2000);
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Button event listeners
    document.getElementById('btnNuevoContrato').addEventListener('click', showNewContractForm);
    document.getElementById('btnNuevoVehiculo').addEventListener('click', showNewVehicleForm);
    document.getElementById('btnVerContratos').addEventListener('click', showActiveContracts);
    document.getElementById('closeNotification').addEventListener('click', hideNotification);
    
    // Load initial data
    loadInitialData();
});
