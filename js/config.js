/* =========================================================
   TelTec Net — Configuración del sitio
   Cambia aquí los datos y se actualizan en toda la página.
   Lo que está vacío o con '#' no se muestra (no quedan botones rotos).
   ========================================================= */
window.TELTEC_CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+" ni espacios
  whatsapp: '593984517703',

  // Dirección del sistema de gestión (botón "Ingresar"). Con '#' el botón se oculta.
  // Ejemplo: 'https://sistema.teltecnet.ec/login'
  loginUrl: '#',

  // Redes sociales: pega aquí los enlaces de tus perfiles. Con '#' no se muestran.
  social: {
    facebook: '#',
    instagram: '#',
    tiktok: '#'
  },

  // Franja de aviso arriba de la página. Para quitarla, deja text: ''
  // Ejemplo de promoción: 'Diciembre: instalación GRATIS en Ingapirca y Sisid'
  promo: {
    text: 'Instalación incluida en todos los planes · Sin contratos forzosos · Te instalamos en 24–48 h',
    link: '#planes'
  },

  // Métodos de pago (pregunta frecuente). Vacío = "te indicamos por WhatsApp".
  // Ejemplo: 'Transferencia o depósito (Banco Pichincha), efectivo en oficina y pago en línea.'
  pagos: '',

  // Fotos reales de tu trabajo. Sube las imágenes a la carpeta img/fotos/ y agrégalas así:
  //   { src: 'img/fotos/torre-tambo.jpg', texto: 'Torre principal en El Tambo' },
  // Mientras esté vacío, la sección "Nuestro trabajo" no aparece.
  fotos: [
  ],

  // Opiniones REALES de clientes (con su permiso). Mientras esté vacío, la sección no aparece.
  //   { nombre: 'Rosa Pichizaca', lugar: 'Sisid Centro', texto: 'Desde que tengo TelTec mis hijos hacen sus clases sin problema.' },
  testimonios: [
  ]
};
