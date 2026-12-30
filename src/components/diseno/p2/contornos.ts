// Contorno de cada plato dentro de su foto de 800×800: la elipse del borde
// exterior (centro y radios, en píxeles de la foto). Con esto la foto se recorta
// justo por el plato y la piedra de la foto no se ve: el plato queda apoyado
// en la página. Medidas tomadas sobre las fotos de public/img/platos (hay platos
// que se salen un poco de la foto: por eso algún radio pasa del borde).
export type Contorno = { cx: number; cy: number; rx: number; ry: number };

export const contornos: Record<string, Contorno> = {
  'arroz-con-gambas-al-ajillo': { cx: 388, cy: 380, rx: 407, ry: 351 },
  'berenjenas-rellenas': { cx: 404, cy: 383, rx: 383, ry: 322 },
  'bowl-de-atun-con-arroz': { cx: 397, cy: 353, rx: 378, ry: 309 },
  'bowl-de-frutas-con-yogur': { cx: 399, cy: 379, rx: 374, ry: 320 },
  'cuscus-con-pollo-y-verduras': { cx: 400, cy: 362, rx: 380, ry: 318 },
  'ensalada-de-boniato-y-garbanzos': { cx: 397, cy: 390, rx: 372, ry: 300 },
  'ensalada-nicoise': { cx: 401, cy: 386, rx: 388, ry: 337 },
  'espaguetis-con-gambas': { cx: 396, cy: 379, rx: 392, ry: 350 },
  'frittata-de-calabacin': { cx: 410, cy: 369, rx: 420, ry: 352 },
  'huevos-revueltos-con-salmon-y-tosta': { cx: 376, cy: 388, rx: 412, ry: 362 },
  'merluza-con-patatas': { cx: 404, cy: 376, rx: 383, ry: 350 },
  'pasta-con-calabaza-y-queso': { cx: 374, cy: 408, rx: 355, ry: 291 },
  'pavo-con-arroz-integral': { cx: 367, cy: 367, rx: 415, ry: 351 },
  'pollo-con-quinoa-y-tomate': { cx: 433, cy: 381, rx: 408, ry: 369 },
  'pollo-con-verduras-mediterraneas': { cx: 432, cy: 380, rx: 420, ry: 352 },
  'porridge-de-avena-con-platano-y-crema-de-cacahuete': { cx: 397, cy: 362, rx: 367, ry: 333 },
  'pulpo-a-la-gallega': { cx: 388, cy: 380, rx: 407, ry: 349 },
  'salmon-a-la-plancha-con-rucula': { cx: 400, cy: 378, rx: 396, ry: 344 },
  'salmorejo-completo': { cx: 400, cy: 379, rx: 396, ry: 348 },
  'tofu-salteado-con-arroz': { cx: 359, cy: 421, rx: 347, ry: 298 },
  'tostadas-con-guacamole-y-huevo': { cx: 391, cy: 379, rx: 404, ry: 349 },
  'tostas-de-salmon-ahumado': { cx: 389, cy: 382, rx: 406, ry: 351 },
  'wrap-de-salmon-y-aguacate': { cx: 386, cy: 378, rx: 404, ry: 350 },
};

/** Si faltara un plato, un círculo casi a sangre. */
export const contorno = (slug: string): Contorno => contornos[slug] ?? { cx: 400, cy: 400, rx: 392, ry: 392 };
