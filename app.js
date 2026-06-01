document.addEventListener('DOMContentLoaded', () => {

    /* ── TEMA OSCURO / CLARO ── */
    const btnTema = document.getElementById('btn-tema');
    const body = document.body;

    const aplicarTema = (light) => {
        body.classList.toggle('light', light);
        if (btnTema) btnTema.textContent = light ? '🌙' : '☀️';
    };
    aplicarTema(localStorage.getItem('dp-tema') === 'light');
    if (btnTema) btnTema.addEventListener('click', () => {
        const esLight = body.classList.contains('light');
        aplicarTema(!esLight);
        localStorage.setItem('dp-tema', !esLight ? 'light' : 'dark');
    });

    /* ── NAVBAR SCROLL ── */
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (navbar) navbar.style.boxShadow = window.scrollY > 10 ? '0 4px 24px rgba(0,0,0,0.18)' : 'none';
    });

    /* ════════════════════════════════════════
       CAPA DE DATOS — AUTH
       Cambia solo esta sección cuando tengas BD.
       Actualmente usa localStorage como storage local.
    ════════════════════════════════════════ */
    const DB_MODE = 'localStorage'; // 'localStorage' | 'api'

    /* ── Helpers ── */
    const getUsers  = ()        => JSON.parse(localStorage.getItem('dp_users') || '[]');
    const saveUsers = (users)   => localStorage.setItem('dp_users', JSON.stringify(users));

    /* ──────────────────────────────────────────
       CUANDO TENGAS TU BASE DE DATOS:
       Reemplaza estas dos funciones por llamadas
       a tu API. El resto del código no cambia.

       Ejemplo con fetch:

       async function apiRegister(userData) {
           const res = await fetch('/api/auth/register', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify(userData)
           });
           if (!res.ok) throw new Error((await res.json()).message);
           return await res.json(); // { id, nombre, email, ... }
       }

       async function apiLogin(email, password) {
           const res = await fetch('/api/auth/login', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ email, password })
           });
           if (!res.ok) throw new Error((await res.json()).message);
           return await res.json(); // { token, user: { id, nombre, ... } }
       }
    ────────────────────────────────────────── */

    async function authRegister({ nombre, apellidos, email, tel, password }) {
        if (DB_MODE === 'localStorage') {
            const users = getUsers();
            if (users.find(u => u.email === email)) {
                throw new Error('Ya existe una cuenta con ese correo.');
            }
            const user = {
                id:        Date.now(),
                nombre,
                apellidos,
                email,
                tel:       tel || '',
                password,  // En producción NUNCA guardes la contraseña en texto plano
                initials:  (nombre[0] + (apellidos?.[0] || '')).toUpperCase(),
                rolNombre: 'ADMINISTRADOR',
                creadoEn:  new Date().toISOString()
            };
            users.push(user);
            saveUsers(users);
            return user;
        }
        // TODO: return await apiRegister({ nombre, apellidos, email, tel, password });
    }

    async function authLogin({ email, password }) {
        if (DB_MODE === 'localStorage') {
            const users = getUsers();
            const user  = users.find(u => u.email === email);
            if (!user)              throw new Error('No existe una cuenta con ese correo.');
            if (user.password && user.password !== password)
                                    throw new Error('Contraseña incorrecta.');
            return user;
        }
        // TODO: return await apiLogin({ email, password });
    }

    /* ════════════════════════════════════════
       MODAL AUTH — LÓGICA UI
    ════════════════════════════════════════ */
    const modalLogin = document.getElementById('modal-login');
    const closeLogin = document.getElementById('close-login');

    const abrirModal  = (tab = 'login') => {
        if (!modalLogin) return;
        modalLogin.style.display = 'flex';
        document.body.classList.add('modal-open');
        switchAuthTab(tab);
        limpiarErrores();
    };
    const cerrarModal = () => {
        if (modalLogin) modalLogin.style.display = 'none';
        document.body.classList.remove('modal-open');
        limpiarErrores();
        ocultarExito();
    };

    const limpiarErrores = () => {
        ['login-error','reg-error'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.textContent = ''; el.classList.add('hidden'); }
        });
    };
    const mostrarError = (id, msg) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
    };
    const mostrarExito = (msg) => {
        const el  = document.getElementById('auth-success');
        const msg_el = document.getElementById('auth-success-msg');
        if (el && msg_el) { msg_el.textContent = msg; el.classList.remove('hidden'); }
    };
    const ocultarExito = () => {
        const el = document.getElementById('auth-success');
        if (el) el.classList.add('hidden');
    };

    /* Tabs login / register */
    const switchAuthTab = (tab) => {
        const tabLogin    = document.getElementById('tab-login');
        const tabRegister = document.getElementById('tab-register');
        const formLogin   = document.getElementById('form-login');
        const formReg     = document.getElementById('form-register');
        if (!tabLogin) return;
        const isLogin = tab === 'login';
        tabLogin.classList.toggle('active', isLogin);
        tabRegister.classList.toggle('active', !isLogin);
        formLogin.classList.toggle('hidden', !isLogin);
        formReg.classList.toggle('hidden', isLogin);
        limpiarErrores();
        ocultarExito();
    };

    document.getElementById('tab-login')?.addEventListener('click',    () => switchAuthTab('login'));
    document.getElementById('tab-register')?.addEventListener('click', () => switchAuthTab('register'));

    /* Abrir modal desde navbar y botones hero */
    document.getElementById('link-login-nav')?.addEventListener('click', (e) => { e.preventDefault(); abrirModal('login'); });
    document.getElementById('btn-iniciar')?.addEventListener('click',    ()  => abrirModal('login'));
    document.getElementById('btn-crear')?.addEventListener('click',      ()  => abrirModal('register'));
    closeLogin?.addEventListener('click', cerrarModal);
    window.addEventListener('click', (e) => { if (e.target === modalLogin) cerrarModal(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });

    /* ── Toggle mostrar/ocultar contraseña ── */
    document.querySelectorAll('.btn-toggle-pass').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            if (!input) return;
            input.type = input.type === 'password' ? 'text' : 'password';
            btn.textContent = input.type === 'password' ? '👁' : '🙈';
        });
    });

    /* ── Fuerza de contraseña ── */
    document.getElementById('reg-pass')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const bar = document.getElementById('pass-strength-bar');
        if (!bar) return;
        let score = 0;
        if (val.length >= 6)                    score++;
        if (val.length >= 10)                   score++;
        if (/[A-Z]/.test(val))                  score++;
        if (/[0-9]/.test(val))                  score++;
        if (/[^A-Za-z0-9]/.test(val))           score++;
        const colors = ['#e05a67','#FF8B00','#FF8B00','#2ECC71','#2ECC71'];
        bar.style.width    = (score * 20) + '%';
        bar.style.background = colors[score - 1] || 'transparent';
    });

    /* ── SUBMIT LOGIN ── */
    const handleLogin = async () => {
        limpiarErrores();
        const email    = document.getElementById('login-email')?.value.trim();
        const password = document.getElementById('login-pass')?.value;
        const btn      = document.getElementById('btn-login');

        if (!email || !password) { mostrarError('login-error', 'Ingresa tu correo y contraseña.'); return; }

        btn.textContent = 'Verificando…';
        btn.disabled = true;

        try {
            const user = await authLogin({ email, password });
            sessionStorage.setItem('dp_session', JSON.stringify(user));
            mostrarExito(`¡Bienvenido de nuevo, ${user.nombre}! Redirigiendo al panel…`);
            setTimeout(() => {
                cerrarModal();
                /* TODO: redirigir al panel de la app cuando esté listo */
                // window.location.href = '/app';
            }, 1800);
        } catch (err) {
            mostrarError('login-error', err.message);
        } finally {
            btn.textContent = 'Entrar al Panel';
            btn.disabled = false;
        }
    };

    document.getElementById('btn-login')?.addEventListener('click', handleLogin);
    document.getElementById('login-pass')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleLogin(); });

    /* ── SUBMIT REGISTRO ── */
    const handleRegister = async () => {
        limpiarErrores();
        const nombre    = document.getElementById('reg-nombre')?.value.trim();
        const apellidos = document.getElementById('reg-apellidos')?.value.trim();
        const email     = document.getElementById('reg-email')?.value.trim();
        const tel       = document.getElementById('reg-tel')?.value.trim();
        const password  = document.getElementById('reg-pass')?.value;
        const password2 = document.getElementById('reg-pass2')?.value;
        const btn       = document.getElementById('btn-register');

        if (!nombre || !apellidos || !email || !password) {
            mostrarError('reg-error', 'Completa todos los campos obligatorios (*).'); return;
        }
        if (password.length < 6) {
            mostrarError('reg-error', 'La contraseña debe tener al menos 6 caracteres.'); return;
        }
        if (password !== password2) {
            mostrarError('reg-error', 'Las contraseñas no coinciden.'); return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarError('reg-error', 'Ingresa un correo válido.'); return;
        }

        btn.textContent = 'Creando cuenta…';
        btn.disabled = true;

        try {
            const user = await authRegister({ nombre, apellidos, email, tel, password });
            sessionStorage.setItem('dp_session', JSON.stringify(user));
            mostrarExito(`¡Cuenta creada, ${user.nombre}! Ya puedes acceder al panel.`);
            document.getElementById('form-register')?.querySelectorAll('input').forEach(i => i.value = '');
            const bar = document.getElementById('pass-strength-bar');
            if (bar) bar.style.width = '0';
            setTimeout(() => {
                cerrarModal();
                /* TODO: redirigir al panel de la app cuando esté listo */
                // window.location.href = '/app';
            }, 2000);
        } catch (err) {
            mostrarError('reg-error', err.message);
        } finally {
            btn.textContent = 'Crear cuenta';
            btn.disabled = false;
        }
    };

    document.getElementById('btn-register')?.addEventListener('click', handleRegister);
    document.getElementById('reg-pass2')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleRegister(); });

    /* ── FAQ ACCORDION ── */
    document.querySelectorAll('.faq-q').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    /* ── CHATBOT ── */
    const btnChat   = document.getElementById('chatbot-toggle');
    const chatWin   = document.getElementById('chatbot-window');
    const closeChat = document.getElementById('close-chat');
    const chatBody  = document.getElementById('chat-body');
    const chatInput = document.getElementById('chat-input');
    const btnEnviar = document.getElementById('btn-enviar-msg');

    if (btnChat)   btnChat.addEventListener('click', () => {
        if (chatWin) chatWin.style.display = chatWin.style.display === 'flex' ? 'none' : 'flex';
    });
    if (closeChat) closeChat.addEventListener('click', () => { if (chatWin) chatWin.style.display = 'none'; });

    const addMsg = (txt, tipo) => {
        if (!chatBody) return;
        const d = document.createElement('div');
        d.className = 'mensaje ' + (tipo === 'user' ? 'mensaje-user' : 'mensaje-bot');
        d.textContent = txt;
        chatBody.appendChild(d);
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    // Base de conocimiento completa extraída del repo
    const intenciones = [
        // Saludo
        { c: ['hola','buenas','saludos','hey','que tal','buenos dias','buenas tardes'],
          r: '¡Hola! Soy el asistente de Dynamic Panels. Puedo ayudarte con info sobre módulos, roles, planes, el equipo o cómo funciona el sistema. ¿Qué necesitas?' },

        // Qué es
        { c: ['que es','dynamic panels','de que trata','para que sirve','sistema','plataforma'],
          r: 'Dynamic Panels es una plataforma SaaS de gestión operativa para negocios. Incluye 7 módulos: Dashboard, Pedidos (con Kanban), Flota con mapa en tiempo real, Personal, Inventario, Métricas y Reportes. Funciona 100% en el navegador, sin backend.' },

        // Dashboard
        { c: ['dashboard','panel principal','kpi','vista general','inicio'],
          r: 'El Dashboard muestra en tiempo real: KPIs (total pedidos, ventas del día, empleados activos y tasa de entregas), tabla de pedidos recientes, log de actividad del equipo y estado de los repartidores (en ruta vs disponible).' },

        // Pedidos / Kanban
        { c: ['pedido','pedidos','kanban','folio','entrega','orden'],
          r: 'El módulo de Pedidos permite crear, asignar y rastrear cada pedido con folio automático #PD-XXXX. Tiene vista de tabla y vista Kanban con columnas: Pendiente → En Ruta → Entregado → Cancelado. La asignación de repartidor es automática.' },

        // Flota / Mapa
        { c: ['flota','mapa','repartidor','ruta','leaflet','openstreetmap','ubicacion','tiempo real'],
          r: 'El módulo de Flota muestra un mapa interactivo (OpenStreetMap, gratuito) con los repartidores en tiempo real. Los marcadores se actualizan cada 4 segundos. Puedes ver quién está disponible, en ruta y qué pedido lleva cada uno.' },

        // Personal / Empleados
        { c: ['personal','empleado','empleados','equipo','tareas','roles','invitacion','codigo'],
          r: 'El módulo Personal tiene 3 pestañas: (1) Empleados — cards con avatar, rol y sueldo; (2) Roles — tabla visual de permisos por cada rol; (3) Tareas — tablero Kanban (Por hacer / En progreso / Terminado). Para invitar empleados se genera un código DIT-XXXX-XXXX.' },

        // Inventario
        { c: ['inventario','stock','producto','mercancia','almacen','entrada'],
          r: 'El módulo de Inventario controla productos con nombre, categoría, unidad, precio, stock actual y stock mínimo. Genera alertas de stock crítico. Registra entradas de mercancía con proveedor. Al entregar un pedido, el stock se descuenta automáticamente.' },

        // Métricas / Reportes
        { c: ['metricas','reportes','estadisticas','analitica','desempeno','ventas'],
          r: 'Los módulos de Métricas y Reportes analizan: volumen de pedidos por estado, tendencias de ventas, rendimiento por repartidor, productos más vendidos, niveles de inventario históricos y nómina estimada por rol.' },

        // Configuración
        { c: ['config','configuracion','perfil','negocio','logo','editar'],
          r: 'Desde Configuración puedes editar tu perfil (nombre, apellidos, teléfono, bio, avatar) y, si eres Administrador, los datos del negocio (nombre, logo, correo, teléfono). Los cambios se guardan en localStorage.' },

        // Roles
        { c: ['administrador','supervisor','cajero','almacenista','permiso','acceso','rol'],
          r: 'El sistema tiene 5 roles:\n• Administrador: acceso total\n• Supervisor: sin config\n• Cajero: pedidos + inventario básico\n• Repartidor: solo sus pedidos\n• Almacenista: solo inventario\nCada rol ve únicamente su módulo.' },

        // Sin backend / tecnología
        { c: ['backend','servidor','hosting','localstorage','tecnologia','como funciona','funciona sin'],
          r: 'Dynamic Panels funciona 100% en el navegador. No necesita servidor propio ni hosting. Los datos se guardan en localStorage del navegador. El mapa usa OpenStreetMap (gratuito). Puedes abrir el archivo HTML y empezar a operar de inmediato.' },

        // Negocios múltiples
        { c: ['negocio','negocios','varios','multiples','sucursal'],
          r: 'Puedes crear varios negocios desde una sola cuenta (3 con el plan Crecimiento+, hasta 5 con Crecimiento PRO). Cada negocio tiene su propio equipo, inventario y datos completamente separados.' },

        // Planes / precios
        { c: ['precio','costo','plan','planes','suscripcion','pago','mensual'],
          r: '3 planes disponibles:\n• Crecimiento+ — $499 MXN/mes: 3 negocios, 10 empleados c/u\n• Crecimiento PRO — $899 MXN/mes: 5 negocios, 20 empleados c/u, IA avanzada\n• Gestión Labs — $1,118 MXN/mes: Dynamic Panels PRO + Delivery In-Transit PRO con 20% de descuento' },

        // Delivery In-Transit
        { c: ['delivery','in-transit','reparto','delivery in transit'],
          r: 'Delivery In-Transit es el sistema hermano de Dynamic Panels, también de Policode Labs, enfocado en la logística de repartos. El plan Gestión Labs incluye ambos sistemas con 20% de descuento.' },

        // Equipo
        { c: ['equipo','policode','policode labs','abraham','valentina','alexander','sebastian','creadores','desarrolladores'],
          r: 'Dynamic Panels fue desarrollado por Policode Labs:\n• Abraham Gutiérrez — Líder, arquitectura y lógica de negocio\n• María Valentina Islas — Diseño UX y frontend\n• Alexander Modesto — Componentes interactivos y mapa Leaflet\n• Sebastián Moreno — Módulos de métricas y gestión de estado' },

        // Despedida
        { c: ['adios','bye','hasta luego','gracias','ok gracias'],
          r: '¡Con gusto! Si tienes más dudas sobre Dynamic Panels, aquí estaré. ¡Éxito con tu negocio! 🚀' },
    ];

    const normalizar = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const responder = (msg) => {
        const t = normalizar(msg);
        for (const i of intenciones)
            for (const c of i.c)
                if (t.includes(normalizar(c))) return i.r;
        return 'Hmm, no tengo info sobre eso específicamente. Puedo ayudarte con: módulos del sistema, roles, planes y precios, el equipo, o cómo funciona. ¿Cuál te interesa?';
    };

    const enviar = () => {
        if (!chatInput) return;
        const txt = chatInput.value.trim();
        if (!txt) return;
        addMsg(txt, 'user');
        chatInput.value = '';
        setTimeout(() => addMsg(responder(txt), 'bot'), 650);
    };

    if (btnEnviar) btnEnviar.addEventListener('click', enviar);
    if (chatInput) chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') enviar(); });
});