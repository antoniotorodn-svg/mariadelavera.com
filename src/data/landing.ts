// Los textos de la landing, en un solo sitio, para las cinco propuestas de
// diseño (/1 … /5). Son los mismos que los de la portada actual
// (src/pages/index.astro): aquí solo cambia cómo se enseñan.

export const marca = {
  nombre: 'María De la Vera',
  nombreCompleto: 'María De la Vera López',
  titulo: 'Dietista-Nutricionista',
  colegiada: 'MAD01182',
  foto: '/maria-nutricionista.png',
};

export const hero = {
  h1: 'Nutricionista en Boadilla del Monte',
  texto:
    'Soy María De la Vera. Con más de 700 pacientes atendidos, ayudo a personas como tú a alcanzar su mejor versión a través de una alimentación equilibrada, sin complicaciones, adaptada a tus necesidades y tipo de vida.',
  sigue: '¿Te gustaría saber cómo? Sigue leyendo y te cuento.',
  lema: 'Ningún alimento fue prohibido en la elaboración de nuestros planes.',
  beneficios: ['Adiós dietas milagro', 'Recupera tu energía', 'Educación nutricional'],
  confianza: ['Colegiada oficial MAD01182', '+700 pacientes atendidos', 'Presencial + Online'],
  google: { nota: '5,0', texto: 'en Google · Boadilla del Monte' },
};

export const proceso = [
  {
    titulo: 'Primera consulta',
    texto:
      'Nos conocemos en persona o por videollamada. Hago una entrevista completa sobre tu historial médico, hábitos alimenticios, rutina diaria, gustos y objetivos.',
  },
  {
    titulo: 'Tu plan en 24-72h',
    texto:
      'Diseño un plan nutricional 100% personalizado: menús semanales adaptados a tus horarios, recetas fáciles y lista de la compra organizada. Además recibirás material educativo.',
  },
  {
    titulo: 'Revisiones cada 21 días',
    texto:
      'Nos vemos cada 3 semanas para evaluar tu progreso, resolver dudas y ajustar el plan según tus resultados. Este intervalo permite ver cambios reales y hacer ajustes efectivos.',
  },
];

export const prueba = 'Más de 700 historias de cambio, crecimiento y superación personal.';

export const precios = {
  sub: 'Elige la opción que mejor se adapte a ti.',
  revision: '45€ · cada 21 días',
  planes: [
    {
      titulo: 'Pago por sesión',
      precio: '55€',
      antes: '',
      ahorro: '',
      texto: 'Terapia nutricional individual',
      incluye: [
        'Entrevista inicial completa',
        'Plan nutricional personalizado',
        'Material de apoyo',
        'Revisiones sueltas: 45€ · cada 21 días',
      ],
      destacado: false,
    },
    {
      titulo: 'Pack 4 sesiones',
      precio: '160€',
      antes: '190€',
      ahorro: '30€',
      texto: 'Ahorra contratando tu bono',
      incluye: [
        'Incluye 4 sesiones completas',
        'Plan nutricional + ajustes continuos',
        'Soporte de dudas entre consultas',
        'Todo el material formativo',
      ],
      destacado: true,
    },
  ],
  parejas: {
    titulo: 'Consulta de parejas',
    texto: 'Venid juntos y ahorrad con un descuento del 33% en las revisiones.',
    precios: 'Primera consulta pareja: 110€ · Revisión pareja: 60€ (33% dto) · Bono 4 consultas parejas: 250€ (Ahorro 40€)',
    boton: 'Reservar cita para 2 personas',
  },
};

export const valores = [
  { titulo: 'Plan 100% personalizado', texto: 'Cada cuerpo es único, por eso tu plan está adaptado a tus objetivos, gustos y estilo de vida.' },
  { titulo: 'Acompañamiento continuo', texto: 'Resolución de dudas y ajustes constantes para que siempre estés acompañado en el proceso.' },
  { titulo: 'Enfoque basado en ciencia', texto: 'Sin dietas milagro. Todo está respaldado por evidencia científica y experiencia clínica.' },
  { titulo: 'Sin restricciones absurdas', texto: 'No se trata de prohibir, sino de crear un equilibrio sostenible que puedas mantener siempre.' },
];

export const sobreMi = {
  titulo: 'Conoce a tu nutricionista',
  sub: 'Profesional colegiada, especializada y comprometida con tu bienestar.',
  rol: 'Dietista-Nutricionista · Col. MAD01182',
  parrafos: [
    'Dietista-Nutricionista colegiada, especializada en pérdida de peso, nutrición deportiva y cambio de hábitos alimentarios.',
    'Graduada por la Universidad CEU San Pablo y con Máster por la UDIMA. Con experiencia en clínica privada realizando dietas personalizadas y evaluación del estado nutricional de cada paciente.',
    'Apasionada de la nutrición, cuidar de la salud de las personas y ayudarlas a alcanzar sus objetivos es mi mayor motivación. Más de 700 pacientes atendidos.',
  ],
};

export const material = {
  titulo: 'Material formativo incluido',
  sub: 'Todos mis pacientes reciben material educativo de calidad.',
  temas: [
    { titulo: 'Prioridades para Perder Grasa', texto: 'Aprende qué factores son realmente importantes para perder grasa de forma efectiva y sostenible.' },
    { titulo: 'Tutorial de MyFitnessPal', texto: 'Guía paso a paso para usar esta aplicación y hacer un seguimiento preciso de tu alimentación.' },
    { titulo: 'Entendiendo el Etiquetado', texto: 'Descifra las etiquetas nutricionales y aprende a tomar decisiones informadas en el supermercado.' },
    { titulo: 'Formas de Medir el Progreso', texto: 'Más allá de la báscula: conoce todas las formas de evaluar tu avance de manera objetiva.' },
    { titulo: 'Metabolismo: Parte I', texto: 'Entiende cómo funciona tu metabolismo y qué factores influyen en tu gasto energético.' },
    { titulo: 'Metabolismo: Parte II', texto: 'Profundiza en adaptaciones metabólicas, déficit calórico y estrategias de optimización.' },
    { titulo: 'Mentalidad / Autosabotaje', texto: 'Identifica patrones mentales que te frenan y desarrolla una mentalidad ganadora.' },
    { titulo: 'Comidas fuera de casa', texto: 'Estrategias prácticas para mantener tus objetivos cuando comes fuera o viajas.' },
  ],
};

export const faq = {
  titulo: 'Preguntas frecuentes',
  sub: '¿Tienes alguna duda? Puede que esta sección despeje alguna de ellas.',
  items: [
    { p: '¿Qué se hace en la primera consulta?', r: 'En la primera consulta hacemos una entrevista completa sobre tu historial médico, hábitos alimenticios, objetivos y preferencias. Diseñamos una estrategia personalizada. Recibirás tu plan nutricional en 24-72h.' },
    { p: '¿Qué se hace en las revisiones?', r: 'Evaluamos tu progreso, ajustamos el plan según tus resultados y resolvemos dudas. Las revisiones son clave para mantener la motivación y adaptar la estrategia a tu evolución.' },
    { p: '¿Cada cuánto se hacen las revisiones?', r: 'Recomiendo revisiones cada 21 días para un seguimiento óptimo. Este intervalo permite ver cambios significativos y hacer ajustes efectivos sin perder el ritmo.' },
    { p: '¿Cómo son los planes que mandas?', r: 'Planes 100% personalizados con menús semanales, recetas detalladas, lista de la compra y material educativo. Todo adaptado a tus gustos, horarios y objetivos. Nada de planes genéricos.' },
  ],
};

export const resenas = {
  titulo: 'Lo que dicen mis pacientes',
  texto: 'Consulta las reseñas reales de mis pacientes en',
  enlaceTexto: 'nuestro perfil de Google',
  enlace: 'https://www.google.es/maps/place//data=!4m2!3m1!1s0xd418ff572a44c05:0x4936e78853ca7fde',
};

export const lugar = {
  titulo: '¿Dónde pasamos consulta?',
  direccion: 'Av. Siglo XXI, 13, local 13/14, Centro Médico Arboleda, 28660, Boadilla del Monte, Madrid',
  telefono: '+34 611 43 86 79',
  telefonoCorto: '611 43 86 79',
  tel: 'tel:+34611438679',
  horario: 'De Lunes a Viernes de 10:00 a 14:00 y de 15:30 a 20:30',
  horarioCorto: 'L-V · 10:00-14:00 y 15:30-20:30',
  sitio: 'Centro Médico Arboleda',
  sitioCorto: 'Centro Médico Arboleda, Boadilla del Monte · u online',
  whatsapp: 'https://wa.link/8y1ykx',
  email: 'nutricionista.mariadelavera@gmail.com',
  mapa: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3041.8!2d-3.8777!3d40.4021!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd418ff572a44c05%3A0x4936e78853ca7fde!2sCentro+M%C3%A9dico+Arboleda!5e0!3m2!1ses!2ses!4v1700000000000!5m2!1ses!2ses',
  mapaTitulo: 'Ubicación Centro Médico Arboleda — Boadilla del Monte',
};

export const seo = {
  titulo: 'Tu nutricionista en Boadilla del Monte',
  parrafos: [
    'Si estás buscando un nutricionista en Boadilla del Monte que te ayude a mejorar tu alimentación de forma real y sostenible, estás en el sitio correcto. En nuestra consulta de Boadilla del Monte, ubicada dentro del Centro Médico Arboleda (Av. Siglo XXI, 13), María De la Vera te acompaña durante todo el proceso con un enfoque basado en evidencia científica y sin dietas milagro.',
    'A diferencia de otros servicios de nutricionista en Boadilla, aquí no trabajamos con suplementos, batidos sustitutivos ni productos de venta. Nuestro método se basa exclusivamente en alimentación real, adaptada a tus gustos, horarios y estilo de vida. Cada plan es 100% personalizado porque sabemos que no hay dos personas iguales.',
    'Como dietista-nutricionista en Boadilla del Monte, María ha atendido a más de 700 pacientes en pérdida de peso, mejora de la composición corporal, nutrición deportiva y cambio de hábitos alimentarios. Tanto si vives en el centro de Boadilla como en urbanizaciones cercanas como Prado del Espino, Las Lomas o Valdecabañas, nuestra consulta te queda cerca.',
  ],
};

export const cierre = {
  titulo: '¿Damos el primer paso?',
  texto: 'Reserva tu primera consulta y da el primer paso hacia tus objetivos de salud. Tu bienestar no puede esperar.',
  boton: 'Reservar cita ahora',
};

export const reserva = {
  titulo: 'Reserva tu cita',
  sub: 'Elige la modalidad que prefieras y selecciona el día y hora que mejor te convenga.',
};

export const legales = [
  { texto: 'Aviso Legal', href: '/aviso-legal' },
  { texto: 'Política de Privacidad', href: '/politica-de-privacidad' },
  { texto: 'Política de Cookies', href: '/politica-de-cookies' },
];

export const copy = '© 2023 - 2026 María De la Vera — Nutricionista';
