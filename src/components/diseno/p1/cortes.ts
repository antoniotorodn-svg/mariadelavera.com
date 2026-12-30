// Recorte circular de cada foto de plato. Las fotos no son del todo cenitales
// (el plato sale como una elipse algo achatada); aquí va, medido en cada foto de
// 800 px, el borde del plato: centro (cx, cy) y radios (rx, ry). Con eso la foto
// se estira lo justo para que el plato sea un círculo y se pueda girar.
export const bordes: Record<string, [number, number, number, number]> = {
  'arroz-con-gambas-al-ajillo': [396.5, 381.4, 410.3, 357],
  'berenjenas-rellenas': [395.6, 388.1, 391.7, 331.3],
  'bowl-de-atun-con-arroz': [394.4, 377.7, 385.5, 341.8],
  'bowl-de-frutas-con-yogur': [400.8, 378, 380.8, 324.4],
  'cuscus-con-pollo-y-verduras': [399.7, 374.9, 384.7, 335.8],
  'ensalada-de-boniato-y-garbanzos': [399, 398, 380.1, 313.9],
  'ensalada-nicoise': [398, 369.3, 392.3, 325.5],
  'espaguetis-con-gambas': [399, 381.3, 400, 356.7],
  'frittata-de-calabacin': [418.1, 375.5, 408.4, 366.5],
  'huevos-revueltos-con-salmon-y-tosta': [397, 390.3, 412.4, 370.5],
  'merluza-con-patatas': [418.7, 379.6, 401.8, 365.9],
  'pasta-con-calabaza-y-queso': [376.3, 407.3, 362.1, 295.8],
  'pavo-con-arroz-integral': [399.5, 367.9, 414.2, 359.2],
  'pollo-con-quinoa-y-tomate': [413.9, 382.3, 404.3, 379.8],
  'pollo-con-verduras-mediterraneas': [423.5, 383.6, 397, 364.1],
  'porridge-de-avena-con-platano-y-crema-de-cacahuete': [396.9, 370.4, 372.3, 350.6],
  'pulpo-a-la-gallega': [397.3, 380.8, 408.6, 355.7],
  'salmon-a-la-plancha-con-rucula': [392.5, 376.9, 408.3, 347.5],
  'salmorejo-completo': [395.4, 380.3, 409.5, 354.8],
  'tofu-salteado-con-arroz': [364.1, 420.6, 347.5, 305.6],
  'tostadas-con-guacamole-y-huevo': [394.9, 381.2, 408.8, 355.8],
  'tostas-de-salmon-ahumado': [395.8, 383.1, 410.4, 357.5],
  'wrap-de-salmon-y-aguacate': [400.5, 380.2, 392.4, 366.8],
};

/** Estilo en línea del <img> dentro de su círculo (porcentajes del círculo); el
 *  origen de las transformaciones queda en el centro del plato. */
export function corte(slug: string) {
  const [cx, cy, rx0, ry0] = bordes[slug];
  // un pelo hacia dentro del borde, y nunca más allá de lo que da la foto
  const k = Math.min(0.975, Math.min(cx, 800 - cx) / rx0 - 0.004, Math.min(cy, 800 - cy) / ry0 - 0.004);
  const rx = rx0 * k, ry = ry0 * k;
  const p = (n: number) => n.toFixed(2) + '%';
  return `width:${p(40000 / rx)};height:${p(40000 / ry)};left:${p(-(cx - rx) / (2 * rx) * 100)};top:${p(-(cy - ry) / (2 * ry) * 100)};transform-origin:${p(cx / 8)} ${p(cy / 8)}`;
}
