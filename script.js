// Base de datos temporal
let usuariosRegistrados = [
    { cedula: "1234567890", nombre: "Carlos", puntos: 23 } 
];

let usuarioActual = null;
const totalPuntos = 24;

function goToView(viewId) {
    // Ocultar todas las vistas
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    const appContainer = document.getElementById('app-container');
    const bgGlobal = document.querySelector('.background-global');
    const dashboardWrapper = document.getElementById('dashboard-wrapper');

    // Lógica para saber qué fondo mostrar
    if (viewId === 'view-dashboard' || viewId === 'view-checkout' || viewId === 'view-summary') {
        appContainer.style.display = 'none';
        bgGlobal.style.display = 'none'; 
        dashboardWrapper.style.display = 'flex'; // Muestra el fondo oscuro
    } else {
        appContainer.style.display = 'block';
        bgGlobal.style.display = 'block';
        dashboardWrapper.style.display = 'none';
    }

    document.getElementById(viewId).classList.add('active');
}

// --- LÓGICA DE REGISTRO / LOGIN ---
function handleRegister(event) {
    event.preventDefault(); 
    const cedula = document.getElementById('reg-cedula').value;
    const nombre = document.getElementById('reg-nombre').value;
    
    const existe = usuariosRegistrados.find(u => u.cedula === cedula);
    if (existe) {
        alert("Esta cédula ya está registrada. Por favor, ingresa en la otra pantalla.");
        goToView('view-login');
        document.getElementById('log-cedula').value = cedula;
        return;
    }

    const nuevoUsuario = { cedula: cedula, nombre: nombre, puntos: 0 };
    usuariosRegistrados.push(nuevoUsuario);
    usuarioActual = nuevoUsuario;
    iniciarDashboard();
}

function handleLogin(event) {
    event.preventDefault();
    const cedulaIngresada = document.getElementById('log-cedula').value;
    const usuarioEncontrado = usuariosRegistrados.find(u => u.cedula === cedulaIngresada);
    
    if (usuarioEncontrado) {
        usuarioActual = usuarioEncontrado;
        iniciarDashboard();
    } else {
        alert("Aún no te has registrado. Por favor, completa tus datos para unirte.");
        goToView('view-register');
        document.getElementById('reg-cedula').value = cedulaIngresada;
    }
}

// --- LÓGICA DE LA CARTILLA ---
function iniciarDashboard() {
    document.getElementById('user-greeting').innerText = `Hola, ${usuarioActual.nombre}`;
    actualizarCartillaUI();
    goToView('view-dashboard');
}

function actualizarCartillaUI() {
    document.getElementById('points-display').innerText = usuarioActual.puntos;
    const cartilla = document.getElementById('cartilla');
    cartilla.innerHTML = ''; 

    for (let i = 1; i <= totalPuntos; i++) {
        const cuadrito = document.createElement('div');
        cuadrito.classList.add('cuadrito');
        if (i <= usuarioActual.puntos) { cuadrito.classList.add('activo'); }
        cartilla.appendChild(cuadrito);
    }
}

function simularPunto() {
    if (usuarioActual.puntos < totalPuntos) {
        usuarioActual.puntos++;
        actualizarCartillaUI();
        
        // Si justo ahora llegó a 24, mandarlo al Checkout
        if (usuarioActual.puntos === totalPuntos) {
            setTimeout(() => { goToView('view-checkout'); }, 600); // Pequeño delay
        }
    }
}

// --- LÓGICA DEL CHECKOUT (UBICACIÓN Y FECHAS) ---
function pedirUbicacion() {
    const btn = document.getElementById('btn-ubicacion');
    btn.innerHTML = "Buscando satélites... 🛰️";
    btn.disabled = true;

    // Simulamos la geolocalización
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            function(position) { mostrarFormularioRetiro(); }, 
            function(error) { mostrarFormularioRetiro(); } // Si deniega acceso, mostramos form igual
        );
    } else {
        mostrarFormularioRetiro();
    }
}

function mostrarFormularioRetiro() {
    document.getElementById('btn-ubicacion').style.display = 'none';
    document.getElementById('form-retiro').style.display = 'block';
    
    // Configurar fecha mínima (Mañana)
    const inputFecha = document.getElementById('retiro-fecha');
    const hoy = new Date();
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);
    
    // Formatear a YYYY-MM-DD
    const minDate = manana.toISOString().split('T')[0];
    inputFecha.setAttribute('min', minDate);
    inputFecha.value = minDate;
}

function procesarRetiro(event) {
    event.preventDefault();
    
    const farmaciaElegida = document.querySelector('input[name="farmacia"]:checked').value;
    const fechaElegida = document.getElementById('retiro-fecha').value;
    const horaElegida = document.getElementById('retiro-hora').value;

    document.getElementById('resumen-farmacia').innerText = farmaciaElegida;
    document.getElementById('resumen-fecha').innerText = fechaElegida;
    document.getElementById('resumen-hora').innerText = horaElegida;

    goToView('view-summary');
}

// --- EXTRAS ---
function reiniciarJuego() {
    usuarioActual.puntos = 0; 
    document.getElementById('form-retiro').reset(); 
    document.getElementById('btn-ubicacion').style.display = 'flex'; 
    document.getElementById('btn-ubicacion').innerHTML = "📍 Compartir mi ubicación";
    document.getElementById('btn-ubicacion').disabled = false;
    document.getElementById('form-retiro').style.display = 'none'; 
    
    iniciarDashboard();
}

function cerrarSesion() {
    usuarioActual = null;
    document.getElementById('register-form').reset();
    document.getElementById('login-form').reset();
    
    document.getElementById('form-retiro').reset();
    document.getElementById('form-retiro').style.display = 'none';
    const btnUb = document.getElementById('btn-ubicacion');
    btnUb.style.display = 'flex';
    btnUb.innerHTML = "📍 Compartir mi ubicación";
    btnUb.disabled = false;

    goToView('view-home');
}

// Inicializar
goToView('view-home');