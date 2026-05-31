document.addEventListener('DOMContentLoaded', () => {

    /* ── TEMA OSCURO / CLARO ── */
    const btnTema = document.getElementById('btn-tema');
    const body = document.body;

    const aplicarTema = (light) => {
        body.classList.toggle('light', light);
        btnTema.textContent = light ? '🌙' : '☀️';
    };

    aplicarTema(localStorage.getItem('dp-tema') === 'light');

    btnTema.addEventListener('click', () => {
        const esLight = body.classList.contains('light');
        aplicarTema(!esLight);
        localStorage.setItem('dp-tema', !esLight ? 'light' : 'dark');
    });

    /* ── NAVBAR SHADOW ON SCROLL ── */
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.boxShadow = window.scrollY > 10
            ? '0 4px 24px rgba(0,0,0,0.18)'
            : 'none';
    });

    /* ── MODAL LOGIN / REGISTRO ── */
    const modalLogin    = document.getElementById('modal-login');
    const closeLogin    = document.getElementById('close-login');
    const linkLoginNav  = document.getElementById('link-login-nav');
    const btnCrear      = document.getElementById('btn-crear');
    const btnIniciar    = document.getElementById('btn-iniciar');
    const formTitle     = document.getElementById('form-title');
    const groupNombre   = document.getElementById('group-nombre');
    const btnSubmit     = document.getElementById('btn-submit-form');
    const toggleQ       = document.getElementById('toggle-question');
    const toggleF       = document.getElementById('toggle-form');
    let esLogin = true;

    const abrirModal  = () => { modalLogin.style.display = 'flex'; };
    const cerrarModal = () => { modalLogin.style.display = 'none'; };

    const setEstado = (login) => {
        esLogin = login;
        formTitle.textContent   = login ? 'Iniciar sesión'   : 'Crear una cuenta';
        groupNombre.style.display = login ? 'none'           : 'block';
        btnSubmit.textContent   = login ? 'Entrar a mi Panel': 'Registrarme';
        toggleQ.textContent     = login ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?';
        toggleF.textContent     = login ? ' Regístrate aquí': ' Inicia sesión';
    };

    linkLoginNav.addEventListener('click', (e) => { e.preventDefault(); setEstado(true);  abrirModal(); });
    btnIniciar  .addEventListener('click', ()  => {                     setEstado(true);  abrirModal(); });
    btnCrear    .addEventListener('click', ()  => {                     setEstado(false); abrirModal(); });
    closeLogin  .addEventListener('click', cerrarModal);
    window      .addEventListener('click', (e) => { if (e.target === modalLogin) cerrarModal(); });
    toggleF     .addEventListener('click', (e) => { e.preventDefault(); setEstado(!esLogin); });

    /* ── CHATBOT ── */
    const btnChat   = document.getElementById('chatbot-toggle');
    const chatWin   = document.getElementById('chatbot-window');
    const closeChat = document.getElementById('close-chat');
    const chatBody  = document.getElementById('chat-body');
    const chatInput = document.getElementById('chat-input');
    const btnEnviar = document.getElementById('btn-enviar-msg');

    btnChat  .addEventListener('click', () => {
        chatWin.style.display = chatWin.style.display === 'flex' ? 'none' : 'flex';
    });
    closeChat.addEventListener('click', () => { chatWin.style.display = 'none'; });

    const addMsg = (txt, tipo) => {
        const d = document.createElement('div');
        d.className = 'mensaje ' + (tipo === 'user' ? 'mensaje-user' : 'mensaje-bot');
        d.textContent = txt;
        chatBody.appendChild(d);
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const intenciones = [
        { c: ['hola','buenas','saludos','que tal','hey'],
          r: '¡Hola! Bienvenido a Dynamic Panels. ¿Sobre qué te gustaría saber más? (Gestión, Equipo, Funciones o Planes).' },
        { c: ['proyecto','dynamic panels','que es','software'],
          r: 'Dynamic Panels es una plataforma SaaS para centralizar la gestión operativa con dashboards interactivos y roles de usuario.' },
        { c: ['equipo','policode','creadores','sebastian','abraham','valentina','alexander'],
          r: 'Desarrollado por Policode Labs: Abraham Gutiérrez, María Valentina Islas, Alexander Modesto y Sebastián Moreno.' },
        { c: ['roles','cajero','inventario','almacenista','repartidor'],
          r: 'Módulos para Cajeros (punto de venta), Almacenistas (stock), Repartidores (Delivery In-Transit) y Administradores.' },
        { c: ['precio','costo','plan','planes','suscripcion','comprar'],
          r: '3 planes: Crecimiento+ ($499 MXN), Crecimiento PRO ($899 MXN) y Gestión Labs ($1,118 MXN) con 20% de descuento.' },
        { c: ['adios','bye','hasta luego','gracias'],
          r: '¡Ha sido un placer ayudarte! Excelente día.' }
    ];

    const normalizar = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const responder = (msg) => {
        const t = normalizar(msg);
        for (const i of intenciones)
            for (const c of i.c)
                if (t.includes(normalizar(c))) return i.r;
        return 'Puedo ayudarte con funciones, planes o el equipo. ¿Puedes replantear tu duda?';
    };

    const enviar = () => {
        const txt = chatInput.value.trim();
        if (!txt) return;
        addMsg(txt, 'user');
        chatInput.value = '';
        setTimeout(() => addMsg(responder(txt), 'bot'), 700);
    };

    btnEnviar.addEventListener('click', enviar);
    chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') enviar(); });
});