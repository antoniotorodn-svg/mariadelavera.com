// Fotos reales de platos de la app y del creador de menús de nutricionista.io
// (cenitales, 800×800, sobre piedra clara), para las propuestas de diseño.
// Cada plato tiene dos tamaños en public/img/platos: <slug>-800.webp y -480.webp.

export type Plato = { slug: string; nombre: string; toma: 'desayuno' | 'comida' | 'cena' };

export const platos: Plato[] = [
  { slug: 'porridge-de-avena-con-platano-y-crema-de-cacahuete', nombre: 'Porridge de avena con plátano y crema de cacahuete', toma: 'desayuno' },
  { slug: 'tostadas-con-guacamole-y-huevo', nombre: 'Tostadas con guacamole y huevo', toma: 'desayuno' },
  { slug: 'bowl-de-frutas-con-yogur', nombre: 'Bowl de frutas con yogur', toma: 'desayuno' },
  { slug: 'tostas-de-salmon-ahumado', nombre: 'Tostas de salmón ahumado', toma: 'desayuno' },
  { slug: 'huevos-revueltos-con-salmon-y-tosta', nombre: 'Huevos revueltos con salmón y tosta', toma: 'desayuno' },
  { slug: 'salmon-a-la-plancha-con-rucula', nombre: 'Salmón a la plancha con rúcula', toma: 'cena' },
  { slug: 'arroz-con-gambas-al-ajillo', nombre: 'Arroz con gambas al ajillo', toma: 'comida' },
  { slug: 'ensalada-nicoise', nombre: 'Ensalada niçoise', toma: 'comida' },
  { slug: 'pollo-con-quinoa-y-tomate', nombre: 'Pollo con quinoa y tomate', toma: 'comida' },
  { slug: 'pavo-con-arroz-integral', nombre: 'Pavo con arroz integral', toma: 'comida' },
  { slug: 'espaguetis-con-gambas', nombre: 'Espaguetis con gambas', toma: 'comida' },
  { slug: 'pulpo-a-la-gallega', nombre: 'Pulpo a la gallega', toma: 'comida' },
  { slug: 'pollo-con-verduras-mediterraneas', nombre: 'Pollo con verduras mediterráneas', toma: 'comida' },
  { slug: 'cuscus-con-pollo-y-verduras', nombre: 'Cuscús con pollo y verduras', toma: 'comida' },
  { slug: 'bowl-de-atun-con-arroz', nombre: 'Bowl de atún con arroz', toma: 'comida' },
  { slug: 'pasta-con-calabaza-y-queso', nombre: 'Pasta con calabaza y queso', toma: 'comida' },
  { slug: 'merluza-con-patatas', nombre: 'Merluza con patatas', toma: 'cena' },
  { slug: 'salmorejo-completo', nombre: 'Salmorejo completo', toma: 'cena' },
  { slug: 'frittata-de-calabacin', nombre: 'Frittata de calabacín', toma: 'cena' },
  { slug: 'ensalada-de-boniato-y-garbanzos', nombre: 'Ensalada de boniato y garbanzos', toma: 'cena' },
  { slug: 'tofu-salteado-con-arroz', nombre: 'Tofu salteado con arroz', toma: 'cena' },
  { slug: 'berenjenas-rellenas', nombre: 'Berenjenas rellenas', toma: 'cena' },
  { slug: 'wrap-de-salmon-y-aguacate', nombre: 'Wrap de salmón y aguacate', toma: 'cena' },
];

/** Ruta de la foto: 800 para grande, 480 para rejillas y móvil. */
export const fotoPlato = (slug: string, ancho: 800 | 480 = 800) => `/img/platos/${slug}-${ancho}.webp`;
/** Atributos listos para <img>: src, srcset y tamaño intrínseco. */
export const imgPlato = (slug: string, sizes = '(max-width: 700px) 80vw, 800px') => ({
  src: fotoPlato(slug, 800), srcset: `${fotoPlato(slug, 480)} 480w, ${fotoPlato(slug, 800)} 800w`, sizes, width: 800, height: 800,
});
export const plato = (slug: string) => platos.find(p => p.slug === slug)!;
