// Configuration
const API_BASE = '/api';

// Authentication check - redirect to login if not authenticated
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/me', {
            method: 'GET',
            credentials: 'include'
        });
        
        if (!response.ok) {
            // Not authenticated, redirect to login
            window.location.href = '/static/login.html';
            return false;
        }
        
        const userData = await response.json();
        console.log('User authenticated:', userData.username);
        
        // Store user data globally for use in the app
        window.currentUser = userData;
        
        // Add logout functionality if it doesn't exist
        addLogoutButton();
        
        // Initialize the main application after successful authentication
        initializeApplication();
        
        return true;
        
    } catch (error) {
        console.error('Authentication check failed:', error);
        window.location.href = '/static/login.html';
        return false;
    }
}

// Wait for DOM to load before checking authentication
document.addEventListener('DOMContentLoaded', function() {
    // Show loading screen
    showLoadingScreen();
    
    // Add a small delay to prevent flashing
    setTimeout(() => {
        checkAuth().then(authenticated => {
            if (authenticated) {
                hideLoadingScreen();
            }
        });
    }, 100);
});

// Initialize main application after authentication
function initializeApplication() {
    console.log('🚀 [SYSTEM START] Initializing authenticated Cortesía Vehicle Management System');
    console.log('   ↳ Timestamp:', new Date().toLocaleString());
    console.log('   ↳ API Base URL:', API_BASE);
    console.log('   ↳ User:', window.currentUser?.username);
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
    
    // Load initial data only after authentication
    console.log('📊 [DATA INIT] Loading initial data for authenticated user...');
    loadInitialData();
    
    console.log('✅ [SYSTEM READY] Application initialized successfully - Ready for user interaction');
}

function showLoadingScreen() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'auth-loading';
    loadingDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: white;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        font-family: 'Inter', sans-serif;
    `;
    loadingDiv.innerHTML = `
        <div style="text-align: center;">
            <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #00FFCC; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <p style="color: #333; font-size: 16px;">Verificando autenticación...</p>
        </div>
        <style>
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    `;
    document.body.appendChild(loadingDiv);
}

function hideLoadingScreen() {
    const loadingDiv = document.getElementById('auth-loading');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

function addLogoutButton() {
    // Check if logout button already exists
    if (document.getElementById('logoutButton')) return;
    
    // Find the header container
    const headerContainer = document.querySelector('header .container');
    if (!headerContainer) return;
    
    // Create logout container for the top bar
    const logoutContainer = document.createElement('div');
    logoutContainer.className = 'absolute top-4 right-4 flex items-center space-x-3';
    
    // User info display
    const userInfo = document.createElement('span');
    userInfo.className = 'text-white text-sm typography-body flex items-center';
    userInfo.innerHTML = `<i class="fas fa-user mr-2"></i>${window.currentUser ? window.currentUser.username : ''}`;
    
    // Logout button with white background and black text
    const logoutButton = document.createElement('button');
    logoutButton.id = 'logoutButton';
    logoutButton.innerHTML = '<i class="fas fa-sign-out-alt mr-2"></i>Cerrar Sesión';
    logoutButton.className = 'bg-white hover:bg-gray-100 text-black px-4 py-2 rounded typography-cta text-sm border border-gray-300 transition-colors duration-200';
    logoutButton.onclick = logout;
    
    // Append elements
    logoutContainer.appendChild(userInfo);
    logoutContainer.appendChild(logoutButton);
    
    // Make header container relative for absolute positioning
    headerContainer.style.position = 'relative';
    headerContainer.appendChild(logoutContainer);
}

async function logout() {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
        
        // Redirect to login page
        window.location.href = '/static/login.html';
        
    } catch (error) {
        console.error('Logout error:', error);
        // Still redirect to login even if logout fails
        window.location.href = '/static/login.html';
    }
}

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
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'GET',
            credentials: 'include'
        });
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
            credentials: 'include',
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
                        <input type="tel" id="clienteTelefono" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="123456789">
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
                        <input type="text" id="clientePoblacion" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="City"">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-map mr-2"></i>Provincia
                        </label>
                        <input type="text" id="clienteProvincia" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Province">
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
    
    console.log('🔍 [DEBUG] Rendering contract row for contract:', contrato.id_contrato);
    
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
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button onclick="viewContractDetails(${contrato.id_contrato})" 
                            class="text-blue-600 hover:text-blue-900 p-1" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="manageContractImages(${contrato.id_contrato})" 
                            class="text-purple-600 hover:text-purple-900 p-1 text-xs" title="Gestionar imágenes">
                        <i class="fas fa-images"></i> IMG
                    </button>
                    <button onclick="downloadContractPDF(${contrato.id_contrato})" 
                            class="text-red-600 hover:text-red-900 p-1" title="Descargar PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button onclick="rescheduleContract(${contrato.id_contrato}, '${contrato.fecha_prevfin}')" 
                            class="text-yellow-600 hover:text-yellow-900 p-1" title="Reprogramar fecha">
                        <i class="fas fa-calendar-alt"></i>
                    </button>
                    <button onclick="returnVehicle(${contrato.id_contrato})" 
                            class="text-green-600 hover:text-green-900 p-1" title="Devolver vehículo">
                        <i class="fas fa-undo"></i>
                    </button>
                </div>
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
    // Only load initial data once per session to avoid loops
    if (!window.initialDataLoaded) {
        loadInitialData();
        window.initialDataLoaded = true;
    }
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
            // Store contracts globally for modal access
            window.currentContracts = contratos;
            document.getElementById('contentArea').innerHTML = renderActiveContracts(contratos);
            attachActiveContractsEvents();
        }
    } catch (error) {
        console.error('❌ [ERROR] Failed to load active contracts:', error);
        document.getElementById('contentArea').innerHTML = renderActiveContracts([]);
        showNotification('Error', 'No se pudieron cargar los contratos activos', 'error');
    }
}

function closeContractModal() {
    console.log('🔄 [MODAL] Attempting to close contract modal');
    const modal = document.getElementById('contractModal');
    if (modal) {
        console.log('✅ [MODAL] Contract modal found and removing');
        modal.remove();
    } else {
        console.log('❌ [MODAL] Contract modal not found');
    }
}

function closeReturnModal() {
    const modal = document.getElementById('returnModal');
    if (modal) {
        modal.remove();
    }
}

function closeRescheduleModal() {
    const modal = document.getElementById('rescheduleModal');
    if (modal) {
        modal.remove();
    }
}

async function confirmReturn(contractId) {
    const fechaDevolucion = document.getElementById('fechaDevolucion')?.value;
    const kmsDevolucion = document.getElementById('kmsDevolucion')?.value;
    
    if (!fechaDevolucion) {
        showNotification('Error', 'Por favor seleccione una fecha de devolución', 'error');
        return;
    }

    // Validate kilometers if provided
    if (kmsDevolucion && (isNaN(kmsDevolucion) || parseInt(kmsDevolucion) < 0)) {
        showNotification('Error', 'Por favor ingrese un valor válido para los kilómetros', 'error');
        return;
    }

    try {
        console.log('📤 [API REQUEST] Returning vehicle for contract:', contractId, 'Date:', fechaDevolucion, 'Kms:', kmsDevolucion);
        
        const requestBody = {
            fecha_realfin: fechaDevolucion
        };

        // Add kilometers if provided
        if (kmsDevolucion && kmsDevolucion.trim() !== '') {
            requestBody.kms_devolucion = parseInt(kmsDevolucion);
        }
        
        const response = await fetch(`${API_BASE}/contratos/${contractId}/devolver`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (response.ok) {
            console.log('✅ [API SUCCESS] Vehicle returned successfully');
            showNotification('Success', 'Vehículo devuelto exitosamente', 'success');
            closeReturnModal();
            // Refresh the contracts list
            setTimeout(() => {
                loadActiveContracts();
            }, 1500);
        } else {
            const errorData = await response.json();
            console.error('❌ [API ERROR] Failed to return vehicle:', errorData);
            showNotification('Error', errorData.detail || 'Error al devolver el vehículo', 'error');
        }
    } catch (error) {
        console.error('❌ [NETWORK ERROR] Failed to return vehicle:', error);
        showNotification('Error', 'Error de conexión al devolver el vehículo', 'error');
    }
}

async function confirmReschedule(contractId) {
    const nuevaFechaFin = document.getElementById('nuevaFechaFin')?.value;
    
    if (!nuevaFechaFin) {
        showNotification('Error', 'Por favor seleccione una nueva fecha de fin', 'error');
        return;
    }

    const contractData = window.currentContracts?.find(c => c.id_contrato === contractId);
    if (!contractData) {
        showNotification('Error', 'No se pudieron cargar los datos del contrato', 'error');
        return;
    }

    // Check if new date is in the future
    if (nuevaFechaFin <= contractData.fecha_prevfin) {
        showNotification('Error', 'La nueva fecha debe ser posterior a la fecha actual de fin', 'error');
        return;
    }

    try {
        console.log('📤 [API REQUEST] Rescheduling contract:', contractId, 'New date:', nuevaFechaFin);
        
        const response = await fetch(`${API_BASE}/contratos/${contractId}/extender`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nueva_fecha_fin: nuevaFechaFin
            })
        });

        if (response.ok) {
            console.log('✅ [API SUCCESS] Contract rescheduled successfully');
            showNotification('Success', 'Contrato reprogramado exitosamente', 'success');
            closeRescheduleModal();
            // Refresh the contracts list
            setTimeout(() => {
                loadActiveContracts();
            }, 1500);
        } else {
            const errorData = await response.json();
            console.error('❌ [API ERROR] Failed to reschedule contract:', errorData);
            showNotification('Error', errorData.detail || 'Error al reprogramar el contrato', 'error');
        }

    } catch (error) {
        console.error('❌ [NETWORK ERROR] Failed to reschedule contract:', error);
        showNotification('Error', 'Error de conexión al reprogramar el contrato', 'error');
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
    // Filter out sold vehicles - they should not be visible in the dashboard
    const vehiculosActivos = vehiculos.filter(v => v.estado !== 'vendido');
    
    // Sort vehicles: en uso first, then disponibles
    const vehiculosSorted = [...vehiculosActivos].sort((a, b) => {
        if (a.en_uso && !b.en_uso) return -1;
        if (!a.en_uso && b.en_uso) return 1;
        return 0;
    });
    
    const disponibles = vehiculosActivos.filter(v => !v.en_uso && v.estado === 'disponible');
    const enUso = vehiculosActivos.filter(v => v.en_uso);
    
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
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                
                <div class="bg-gray-50 border-l-4 border-gray-500 p-6 rounded-lg">
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <i class="fas fa-list text-2xl text-gray-600"></i>
                        </div>
                        <div class="ml-4">
                            <div class="text-2xl font-bold text-gray-600">${vehiculosActivos.length}</div>
                            <div class="text-sm text-gray-600">Total Activos</div>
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
    const statusColor = vehiculo.en_uso ? 'border-blue-500 bg-blue-50' : 'border-green-500 bg-green-50';
    const statusIcon = vehiculo.en_uso ? 'fas fa-user text-blue-600' : 'fas fa-check-circle text-green-600';
    const statusText = vehiculo.en_uso ? 'En Uso' : 'Disponible';
    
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
                        <i class="fas fa-tag mr-2"></i>Dar de baja / Marcar como vendido
                    </button>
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
            console.log('   ↳ Showing PDF generation options');
            
            // Show contract creation success with PDF options
            showContractCreatedModal(contrato);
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
    
    // Find the contract data from the last loaded contracts
    const contractData = window.currentContracts?.find(c => c.id_contrato === contractId);
    
    if (!contractData) {
        showNotification('Error', 'No se pudieron cargar los detalles del contrato', 'error');
        return;
    }

    // Create modal content
    const modalContent = `
        <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" id="contractModal" onclick="closeContractModal()">
            <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white" onclick="event.stopPropagation()">
                <div class="mt-3">
                    <!-- Header -->
                    <div class="flex items-center justify-between border-b pb-3">
                        <h3 class="text-lg font-bold text-gray-900 flex items-center">
                            <i class="fas fa-file-contract mr-2 text-blue-600"></i>
                            Contrato #${contractData.id_contrato}
                        </h3>
                        <button onclick="closeContractModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Content -->
                    <div class="mt-4 space-y-6">
                        <!-- Client Information -->
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-blue-900 mb-3 flex items-center">
                                <i class="fas fa-user mr-2"></i>
                                Información del Cliente
                            </h4>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div><strong>Nombre:</strong> ${contractData.cliente.nombre} ${contractData.cliente.apellido || ''}</div>
                                <div><strong>Teléfono:</strong> ${contractData.cliente.telefono || 'No especificado'}</div>
                                <div class="md:col-span-2"><strong>Email:</strong> ${contractData.cliente.email || 'No especificado'}</div>
                            </div>
                        </div>

                        <!-- Vehicle Information -->
                        <div class="bg-green-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-green-900 mb-3 flex items-center">
                                <i class="fas fa-car mr-2"></i>
                                Información del Vehículo
                            </h4>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div><strong>Marca:</strong> ${contractData.vehiculo.marca || 'No especificada'}</div>
                                <div><strong>Modelo:</strong> ${contractData.vehiculo.modelo}</div>
                                <div><strong>Matrícula:</strong> ${contractData.vehiculo.matricula}</div>
                                <div><strong>Empresa:</strong> ${contractData.empresa.entidad}</div>
                            </div>
                        </div>

                        <!-- Contract Information -->
                        <div class="bg-yellow-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-yellow-900 mb-3 flex items-center">
                                <i class="fas fa-calendar mr-2"></i>
                                Detalles del Contrato
                            </h4>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                <div><strong>Fecha de inicio:</strong> ${formatDate(contractData.fecha_inicio)}</div>
                                <div><strong>Fecha prevista fin:</strong> ${formatDate(contractData.fecha_prevfin)}</div>
                                <div><strong>Días activo:</strong> ${contractData.dias_activo} días</div>
                                <div><strong>Días restantes:</strong> 
                                    <span class="${contractData.dias_restantes < 0 ? 'text-red-600 font-semibold' : contractData.dias_restantes <= 3 ? 'text-yellow-600 font-semibold' : 'text-green-600'}">
                                        ${contractData.dias_restantes < 0 ? `${Math.abs(contractData.dias_restantes)} días vencido` : `${contractData.dias_restantes} días restantes`}
                                    </span>
                                </div>
                            </div>
                        </div>

                        ${contractData.empleado ? `
                        <!-- Employee Information -->
                        <div class="bg-purple-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-purple-900 mb-3 flex items-center">
                                <i class="fas fa-id-badge mr-2"></i>
                                Empleado Asignado
                            </h4>
                            <div class="text-sm">
                                <strong>Nombre:</strong> ${contractData.empleado.nombre} ${contractData.empleado.apellido || ''}
                            </div>
                        </div>
                        ` : ''}
                    </div>

                    <!-- Actions -->
                    <div class="mt-6 flex flex-wrap gap-3 pt-4 border-t">
                        <button onclick="rescheduleContract(${contractData.id_contrato}, '${contractData.fecha_prevfin}')" 
                                class="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-calendar-alt mr-2"></i>
                            Reprogramar
                        </button>
                        <button onclick="returnVehicle(${contractData.id_contrato})" 
                                class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-undo mr-2"></i>
                            Devolver Vehículo
                        </button>
                        <button onclick="closeContractModal()" 
                                class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-times mr-2"></i>
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalContent);
    
    // Add ESC key listener
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
            closeContractModal();
            document.removeEventListener('keydown', escapeHandler);
        }
    });
}

function returnVehicle(contractId) {
    console.log('🔄 [ACTION] Returning vehicle for contract ID:', contractId);
    
    const contractData = window.currentContracts?.find(c => c.id_contrato === contractId);
    if (!contractData) {
        showNotification('Error', 'No se pudieron cargar los datos del contrato', 'error');
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    
    const modalContent = `
        <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" id="returnModal">
            <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <!-- Header -->
                    <div class="flex items-center justify-between border-b pb-3">
                        <h3 class="text-lg font-bold text-gray-900 flex items-center">
                            <i class="fas fa-undo mr-2 text-green-600"></i>
                            Devolver Vehículo
                        </h3>
                        <button onclick="closeReturnModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Content -->
                    <div class="mt-4 space-y-4">
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-blue-900 mb-2">Contrato #${contractId}</h4>
                            <div class="text-sm space-y-1">
                                <div><strong>Cliente:</strong> ${contractData.cliente.nombre} ${contractData.cliente.apellido || ''}</div>
                                <div><strong>Vehículo:</strong> ${contractData.vehiculo.marca || ''} ${contractData.vehiculo.modelo} (${contractData.vehiculo.matricula})</div>
                                <div><strong>Fecha prevista fin:</strong> ${formatDate(contractData.fecha_prevfin)}</div>
                            </div>
                        </div>

                        <div>
                            <label for="fechaDevolucion" class="block text-sm font-medium text-gray-700 mb-2">
                                Fecha de devolución real:
                            </label>
                            <input type="date" id="fechaDevolucion" value="${today}"
                                   min="${contractData.fecha_inicio}" max="${new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]}"
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>

                        <div>
                            <label for="kmsDevolucion" class="block text-sm font-medium text-gray-700 mb-2">
                                Kilómetros actuales del vehículo:
                            </label>
                            <input type="number" id="kmsDevolucion" placeholder="Ej: 45000" min="0" max="999999"
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                   value="${contractData.vehiculo.kms || ''}">
                            <div class="text-xs text-gray-500 mt-1">
                                ${contractData.vehiculo.kms ? `Kilómetros anteriores: ${contractData.vehiculo.kms} km` : 'No hay registro de kilómetros anteriores'}
                            </div>
                        </div>

                        <div class="bg-yellow-50 p-3 rounded-lg">
                            <div class="flex">
                                <i class="fas fa-info-circle text-yellow-600 mt-1 mr-2"></i>
                                <div class="text-sm text-yellow-800">
                                    <strong>Importante:</strong> Esta acción cerrará el contrato de forma permanente. 
                                    El vehículo quedará disponible para nuevos contratos.
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="mt-6 flex gap-3 pt-4 border-t">
                        <button onclick="confirmReturn(${contractId})" 
                                class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-check mr-2"></i>
                            Confirmar Devolución
                        </button>
                        <button onclick="closeReturnModal()" 
                                class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-times mr-2"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalContent);
}

function rescheduleContract(contractId, currentEndDate) {
    console.log('📅 [ACTION] Rescheduling contract ID:', contractId);
    
    const contractData = window.currentContracts?.find(c => c.id_contrato === contractId);
    if (!contractData) {
        showNotification('Error', 'No se pudieron cargar los datos del contrato', 'error');
        return;
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

    const modalContent = `
        <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" id="rescheduleModal">
            <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <!-- Header -->
                    <div class="flex items-center justify-between border-b pb-3">
                        <h3 class="text-lg font-bold text-gray-900 flex items-center">
                            <i class="fas fa-calendar-alt mr-2 text-yellow-600"></i>
                            Reprogramar Contrato
                        </h3>
                        <button onclick="closeRescheduleModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Content -->
                    <div class="mt-4 space-y-4">
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-blue-900 mb-2">Contrato #${contractId}</h4>
                            <div class="text-sm space-y-1">
                                <div><strong>Cliente:</strong> ${contractData.cliente.nombre} ${contractData.cliente.apellido || ''}</div>
                                <div><strong>Vehículo:</strong> ${contractData.vehiculo.marca || ''} ${contractData.vehiculo.modelo} (${contractData.vehiculo.matricula})</div>
                                <div><strong>Fecha actual fin:</strong> ${formatDate(contractData.fecha_prevfin)}</div>
                                <div><strong>Estado:</strong> 
                                    <span class="${contractData.dias_restantes < 0 ? 'text-red-600' : contractData.dias_restantes <= 3 ? 'text-yellow-600' : 'text-green-600'}">
                                        ${contractData.dias_restantes < 0 ? `Vencido hace ${Math.abs(contractData.dias_restantes)} días` : `${contractData.dias_restantes} días restantes`}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label for="nuevaFechaFin" class="block text-sm font-medium text-gray-700 mb-2">
                                Nueva fecha de fin:
                            </label>
                            <input type="date" id="nuevaFechaFin" value="${currentEndDate}"
                                   min="${minDate}" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>

                        <div class="bg-yellow-50 p-3 rounded-lg">
                            <div class="flex">
                                <i class="fas fa-info-circle text-yellow-600 mt-1 mr-2"></i>
                                <div class="text-sm text-yellow-800">
                                    Solo se puede extender la fecha de fin. Para acortar el contrato, use la opción "Devolver Vehículo".
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="mt-6 flex gap-3 pt-4 border-t">
                        <button onclick="confirmReschedule(${contractId})" 
                                class="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-calendar-check mr-2"></i>
                            Confirmar Reprogramación
                        </button>
                        <button onclick="closeRescheduleModal()" 
                                class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center">
                            <i class="fas fa-times mr-2"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalContent);
}

// ========================================
// PDF CONTRACT GENERATION FUNCTIONS
// ========================================

// Check if contract has client signature
async function checkContractSignature(contractId) {
    try {
        const response = await fetch(`/api/contratos/${contractId}/signature-status`);
        if (response.ok) {
            const result = await response.json();
            return result.has_signature || false;
        }
        return false;
    } catch (error) {
        console.error('Error checking signature status:', error);
        return false;
    }
}

async function showContractCreatedModal(contrato) {
    console.log('📋 [PDF MODAL] Showing contract creation success modal');
    
    // Check if signature exists
    const hasSignature = await checkContractSignature(contrato.id_contrato);
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div class="p-6">
                <div class="flex items-center mb-4">
                    <i class="fas fa-check-circle text-green-500 text-3xl mr-3"></i>
                    <h3 class="text-lg font-semibold text-gray-900">¡Contrato Creado!</h3>
                </div>
                
                <p class="text-gray-600 mb-6">
                    El contrato #${contrato.id_contrato} se ha creado exitosamente. 
                    ¿Qué deseas hacer ahora?
                </p>
                
                <div class="space-y-3">
                    <button onclick="downloadContractPDF(${contrato.id_contrato})" 
                            class="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center justify-center">
                        <i class="fas fa-file-pdf mr-2"></i>
                        Descargar PDF del Contrato
                    </button>
                    
                    <button onclick="manageContractImages(${contrato.id_contrato})" 
                            class="w-full bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 flex items-center justify-center">
                        <i class="fas fa-images mr-2"></i>
                        📷 Gestionar Imágenes del Contrato
                    </button>
                    
                    ${hasSignature ? `
                    <button onclick="downloadSignedContractPDF(${contrato.id_contrato})" 
                            class="w-full bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 flex items-center justify-center">
                        <i class="fas fa-file-signature mr-2"></i>
                        Descargar PDF Firmado Digitalmente
                    </button>
                    ` : ''}
                    
                    <button onclick="openSignaturePad(${contrato.id_contrato})" 
                            class="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 flex items-center justify-center">
                        <i class="fas fa-signature mr-2"></i>
                        ${hasSignature ? 'Firmar Nuevamente' : 'Firmar Digitalmente'}
                    </button>
                    
                    <button onclick="closePDFContractModal(); showWelcome();" 
                            class="w-full bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
                        Continuar sin PDF
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    window.currentContractModal = modal;
}

function closePDFContractModal() {
    if (window.currentContractModal) {
        document.body.removeChild(window.currentContractModal);
        window.currentContractModal = null;
    }
    
    // Also handle the regular contract modal in case it exists
    const modal = document.getElementById('contractModal');
    if (modal) {
        modal.remove();
    }
}

async function downloadContractPDF(contratoId) {
    console.log('📄 [PDF DOWNLOAD] Starting PDF download for contract:', contratoId);
    
    try {
        const response = await fetch(`${API_BASE}/contratos/${contratoId}/pdf`);
        
        if (!response.ok) {
            throw new Error('Error al generar PDF');
        }
        
        // Create blob and download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `contrato_${contratoId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        console.log('✅ [PDF DOWNLOAD] PDF downloaded successfully');
        showNotification('Éxito', 'PDF descargado correctamente', 'success');
        
    } catch (error) {
        console.error('❌ [PDF ERROR] Error downloading PDF:', error);
        showNotification('Error', 'Error al descargar el PDF del contrato', 'error');
    }
}

async function downloadSignedContractPDF(contratoId) {
    console.log('📄 [SIGNED PDF DOWNLOAD] Starting signed PDF download for contract:', contratoId);
    
    try {
        const response = await fetch(`${API_BASE}/contratos/${contratoId}/pdf?signed=true`);
        
        if (!response.ok) {
            if (response.status === 404) {
                showNotification('Información', 'Este contrato aún no ha sido firmado digitalmente', 'warning');
                return;
            }
            throw new Error('Error al generar PDF firmado');
        }
        
        // Create blob and download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `contrato_${contratoId}_firmado.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        console.log('✅ [SIGNED PDF DOWNLOAD] Signed PDF downloaded successfully');
        showNotification('Éxito', 'PDF firmado descargado correctamente', 'success');
        
    } catch (error) {
        console.error('❌ [SIGNED PDF ERROR] Error downloading signed PDF:', error);
        showNotification('Error', 'Error al descargar el PDF firmado del contrato', 'error');
    }
}

function openSignaturePad(contratoId) {
    console.log('✍️ [CANVAS SIGNATURE] Opening canvas signature pad for contract:', contratoId);
    console.log('✍️ [CANVAS SIGNATURE] Function called at:', new Date().toISOString());
    
    try {
        // Open signature pad in new window using canvas approach
        const signatureUrl = `/api/contratos/${contratoId}/signature`;
        console.log('✍️ [CANVAS SIGNATURE] Opening URL:', signatureUrl);
        
        const signatureWindow = window.open(signatureUrl, 'signature', 'width=800,height=600');
        
        if (!signatureWindow) {
            throw new Error('No se pudo abrir la ventana de firma');
        }
        
        console.log('✅ [CANVAS SIGNATURE] Signature window opened successfully');
        
        // Check periodically if the signature window was closed to refresh the main view
        const checkClosed = setInterval(() => {
            if (signatureWindow.closed) {
                clearInterval(checkClosed);
                console.log('✅ [CANVAS SIGNATURE] Signature window closed, refreshing contracts');
                // Refresh contract data after signature window is closed
                setTimeout(() => {
                    fetchContratos();
                }, 1000);
            }
        }, 1000);
        
    } catch (error) {
        console.error('❌ [CANVAS SIGNATURE] Error opening signature pad:', error);
        showNotification('Error', 'Error al abrir la ventana de firma: ' + error.message, 'error');
    }
}

// Add PDF download button to contract details in active contracts
function addPDFButtonToContract(contractElement, contratoId) {
    const actionsDiv = contractElement.querySelector('.flex.space-x-2');
    if (actionsDiv) {
        const pdfButton = document.createElement('button');
        pdfButton.className = 'bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 flex items-center';
        pdfButton.innerHTML = '<i class="fas fa-file-pdf mr-1"></i>PDF';
        pdfButton.onclick = () => downloadContractPDF(contratoId);
        
        actionsDiv.appendChild(pdfButton);
    }
}

// ------ Contract Image Management Functions ------

let currentContractId = null;
let currentImages = [];

async function manageContractImages(contractId) {
    console.log('📸 [IMAGE MANAGEMENT] Opening image manager for contract:', contractId);
    currentContractId = contractId;
    
    try {
        // Load contract images
        await loadContractImages();
        
        // Show the image management modal
        showImageManagementModal();
        
    } catch (error) {
        console.error('❌ [IMAGE MANAGEMENT] Error loading contract images:', error);
        showNotification('Error', 'Error al cargar las imágenes del contrato', 'error');
    }
}

async function loadContractImages() {
    try {
        console.log('📊 [API REQUEST] Loading contract images for contract:', currentContractId);
        const response = await fetch(`${API_BASE}/contratos/${currentContractId}/images`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        currentImages = await response.json();
        console.log('   ✅ Contract images loaded:', currentImages.length, 'images');
        
        // Update the images display if modal is open
        if (document.getElementById('imageManagementModal')) {
            updateImagesDisplay();
        }
        
    } catch (error) {
        console.error('❌ [API REQUEST] Error loading contract images:', error);
        currentImages = [];
        throw error;
    }
}

function showImageManagementModal() {
    const modal = `
        <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" id="imageManagementModal">
            <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <!-- Header -->
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-lg font-medium text-gray-900 flex items-center">
                            <i class="fas fa-images mr-3 text-purple-600"></i>
                            Gestión de Imágenes - Contrato #${currentContractId}
                        </h3>
                        <button onclick="closeImageManagementModal()" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <!-- Upload Section -->
                    <div class="mb-6 p-4 bg-gray-50 rounded-lg">
                        <h4 class="text-md font-medium text-gray-800 mb-3 flex items-center">
                            <i class="fas fa-upload mr-2 text-blue-600"></i>
                            Subir Nueva Imagen
                        </h4>
                        <form id="imageUploadForm" class="space-y-4">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2">Archivo de Imagen</label>
                                    <input type="file" id="imageFile" accept="image/jpeg,image/jpg,image/png,image/webp" 
                                           class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required>
                                    <p class="text-xs text-gray-500 mt-1">Máximo 10MB. Formatos: JPEG, PNG, WebP</p>
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de Imagen</label>
                                    <select id="imageType" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                                        <option value="">Seleccionar tipo...</option>
                                        <option value="antes">Antes (Entrega)</option>
                                        <option value="despues">Después (Devolución)</option>
                                        <option value="danos">Daños</option>
                                        <option value="general">General</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Descripción (Opcional)</label>
                                <textarea id="imageDescription" placeholder="Describe la imagen..." 
                                         class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" rows="2"></textarea>
                            </div>
                            <div class="flex justify-end">
                                <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center">
                                    <i class="fas fa-upload mr-2"></i>
                                    Subir Imagen
                                </button>
                            </div>
                        </form>
                    </div>

                    <!-- Images Display -->
                    <div id="imagesContainer">
                        <h4 class="text-md font-medium text-gray-800 mb-3 flex items-center">
                            <i class="fas fa-photo-video mr-2 text-green-600"></i>
                            Imágenes del Contrato
                            <span id="imageCount" class="ml-2 bg-gray-100 text-gray-800 text-sm font-medium px-2 py-1 rounded-full">0</span>
                        </h4>
                        <div id="imagesGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <!-- Images will be loaded here -->
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="flex justify-end mt-6 pt-4 border-t">
                        <button onclick="closeImageManagementModal()" class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg">
                            <i class="fas fa-times mr-2"></i>
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modal);
    
    // Setup event listeners
    setupImageManagementEvents();
    
    // Load and display current images
    updateImagesDisplay();
}

function setupImageManagementEvents() {
    // Form submission
    document.getElementById('imageUploadForm').addEventListener('submit', handleImageUpload);
    
    // Close modal when clicking outside
    document.getElementById('imageManagementModal').addEventListener('click', function(e) {
        if (e.target.id === 'imageManagementModal') {
            closeImageManagementModal();
        }
    });
}

async function handleImageUpload(event) {
    event.preventDefault();
    
    const fileInput = document.getElementById('imageFile');
    const typeSelect = document.getElementById('imageType');
    const descriptionInput = document.getElementById('imageDescription');
    
    const file = fileInput.files[0];
    const type = typeSelect.value;
    const description = descriptionInput.value.trim();
    
    if (!file || !type) {
        showNotification('Error', 'Por favor selecciona un archivo y tipo de imagen', 'error');
        return;
    }
    
    // Validate file size
    if (file.size > 10 * 1024 * 1024) {
        showNotification('Error', 'El archivo es demasiado grande. Máximo 10MB', 'error');
        return;
    }
    
    // Show loading state
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Subiendo...';
    submitButton.disabled = true;
    
    try {
        console.log('📤 [IMAGE UPLOAD] Uploading image:', file.name, 'Type:', type);
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('tipo_imagen', type);
        if (description) {
            formData.append('descripcion', description);
        }
        
        const response = await fetch(`${API_BASE}/contratos/${currentContractId}/images`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('   ✅ Image uploaded successfully:', result);
        
        showNotification('Éxito', 'Imagen subida correctamente', 'success');
        
        // Reset form
        fileInput.value = '';
        typeSelect.value = '';
        descriptionInput.value = '';
        
        // Reload images
        await loadContractImages();
        
    } catch (error) {
        console.error('❌ [IMAGE UPLOAD] Error uploading image:', error);
        showNotification('Error', 'Error al subir la imagen: ' + error.message, 'error');
    } finally {
        // Restore button state
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

function updateImagesDisplay() {
    const imageCount = document.getElementById('imageCount');
    const imagesGrid = document.getElementById('imagesGrid');
    
    if (!imageCount || !imagesGrid) return;
    
    imageCount.textContent = currentImages.length;
    
    if (currentImages.length === 0) {
        imagesGrid.innerHTML = `
            <div class="col-span-full text-center py-8 text-gray-500">
                <i class="fas fa-image text-4xl mb-3"></i>
                <p>No hay imágenes para este contrato</p>
            </div>
        `;
        return;
    }
    
    imagesGrid.innerHTML = currentImages.map(image => renderImageCard(image)).join('');
}

function renderImageCard(image) {
    const typeLabels = {
        'antes': { text: 'Antes', color: 'bg-blue-100 text-blue-800' },
        'despues': { text: 'Después', color: 'bg-green-100 text-green-800' },
        'danos': { text: 'Daños', color: 'bg-red-100 text-red-800' },
        'general': { text: 'General', color: 'bg-gray-100 text-gray-800' }
    };
    
    const typeInfo = typeLabels[image.tipo_imagen] || typeLabels.general;
    const imageUrl = `${API_BASE}/contratos/${image.id_contrato}/images/${image.id_imagen}`;
    const createdDate = new Date(image.creado_en).toLocaleDateString('es-ES');
    
    return `
        <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div class="relative mb-3">
                <img src="${imageUrl}" alt="${image.descripcion || 'Imagen del contrato'}" 
                     class="w-full h-48 object-cover rounded-lg cursor-pointer"
                     onclick="viewFullImage('${imageUrl}', '${image.descripcion || 'Imagen del contrato'}')">
                <div class="absolute top-2 right-2">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${typeInfo.color}">
                        ${typeInfo.text}
                    </span>
                </div>
            </div>
            
            <div class="space-y-2">
                ${image.descripcion ? `<p class="text-sm text-gray-700">${image.descripcion}</p>` : ''}
                <p class="text-xs text-gray-500">
                    <i class="fas fa-calendar mr-1"></i>
                    ${createdDate}
                </p>
            </div>
            
            <div class="flex justify-between items-center mt-3 pt-3 border-t">
                <button onclick="editImage(${image.id_imagen})" class="text-blue-600 hover:text-blue-800 text-sm">
                    <i class="fas fa-edit mr-1"></i>
                    Editar
                </button>
                <button onclick="deleteImage(${image.id_imagen})" class="text-red-600 hover:text-red-800 text-sm">
                    <i class="fas fa-trash mr-1"></i>
                    Eliminar
                </button>
            </div>
        </div>
    `;
}

function viewFullImage(imageUrl, description) {
    const modal = `
        <div class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" id="fullImageModal" onclick="closeFullImageModal()">
            <div class="relative max-w-4xl max-h-full p-4">
                <button onclick="closeFullImageModal()" class="absolute top-2 right-2 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75">
                    <i class="fas fa-times"></i>
                </button>
                <img src="${imageUrl}" alt="${description}" class="max-w-full max-h-full object-contain rounded-lg">
                ${description ? `<p class="text-white text-center mt-2">${description}</p>` : ''}
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modal);
}

function closeFullImageModal() {
    const modal = document.getElementById('fullImageModal');
    if (modal) {
        modal.remove();
    }
}

async function editImage(imageId) {
    const image = currentImages.find(img => img.id_imagen === imageId);
    if (!image) return;
    
    const newType = prompt('Nuevo tipo de imagen:', image.tipo_imagen);
    if (!newType || !['antes', 'despues', 'danos', 'general'].includes(newType)) {
        showNotification('Error', 'Tipo de imagen no válido', 'error');
        return;
    }
    
    const newDescription = prompt('Nueva descripción:', image.descripcion || '');
    
    try {
        console.log('📝 [IMAGE EDIT] Updating image:', imageId);
        
        const formData = new FormData();
        formData.append('tipo_imagen', newType);
        formData.append('descripcion', newDescription || '');
        
        const response = await fetch(`${API_BASE}/contratos/${currentContractId}/images/${imageId}`, {
            method: 'PUT',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('   ✅ Image updated successfully:', result);
        
        showNotification('Éxito', 'Imagen actualizada correctamente', 'success');
        
        // Reload images
        await loadContractImages();
        
    } catch (error) {
        console.error('❌ [IMAGE EDIT] Error updating image:', error);
        showNotification('Error', 'Error al actualizar la imagen: ' + error.message, 'error');
    }
}

async function deleteImage(imageId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta imagen? Esta acción no se puede deshacer.')) {
        return;
    }
    
    try {
        console.log('🗑️ [IMAGE DELETE] Deleting image:', imageId);
        
        const response = await fetch(`${API_BASE}/contratos/${currentContractId}/images/${imageId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        console.log('   ✅ Image deleted successfully');
        
        showNotification('Éxito', 'Imagen eliminada correctamente', 'success');
        
        // Reload images
        await loadContractImages();
        
    } catch (error) {
        console.error('❌ [IMAGE DELETE] Error deleting image:', error);
        showNotification('Error', 'Error al eliminar la imagen: ' + error.message, 'error');
    }
}

function closeImageManagementModal() {
    const modal = document.getElementById('imageManagementModal');
    if (modal) {
        modal.remove();
    }
    currentContractId = null;
    currentImages = [];
}
