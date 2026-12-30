// Dónde está el plato dentro de cada foto (800×800): centro y radios de la elipse
// de su borde, en tanto por uno. Las fotos no son cenitales del todo, así que el
// plato se ve como una elipse; al recortarla y estirarla a un círculo queda el
// plato solo, sin la piedra del fondo. Medido a mano sobre las fotos.
export const ELIPSES: Record<string, [number, number, number, number]> = {
  'arroz-con-gambas-al-ajillo': [0.4856, 0.465, 0.5092, 0.4438],
  'berenjenas-rellenas': [0.5, 0.47, 0.4875, 0.43],
  'bowl-de-atun-con-arroz': [0.497, 0.505, 0.478, 0.415],
  'bowl-de-frutas-con-yogur': [0.4923, 0.4645, 0.4733, 0.4041],
  'cuscus-con-pollo-y-verduras': [0.512, 0.492, 0.463, 0.432],
  'ensalada-de-boniato-y-garbanzos': [0.4846, 0.4907, 0.4745, 0.3912],
  'ensalada-nicoise': [0.503, 0.497, 0.492, 0.428],
  'espaguetis-con-gambas': [0.489, 0.467, 0.5083, 0.4389],
  'frittata-de-calabacin': [0.498, 0.484, 0.497, 0.43],
  'huevos-revueltos-con-salmon-y-tosta': [0.4975, 0.4875, 0.4975, 0.4425],
  'merluza-con-patatas': [0.5, 0.475, 0.495, 0.425],
  'pasta-con-calabaza-y-queso': [0.469, 0.506, 0.444, 0.369],
  'pavo-con-arroz-integral': [0.4994, 0.4628, 0.5098, 0.4304],
  'pollo-con-quinoa-y-tomate': [0.5, 0.4625, 0.51, 0.425],
  'pollo-con-verduras-mediterraneas': [0.5, 0.478, 0.515, 0.441],
  'porridge-de-avena-con-platano-y-crema-de-cacahuete': [0.5125, 0.469, 0.475, 0.444],
  'pulpo-a-la-gallega': [0.4868, 0.464, 0.5092, 0.4422],
  'salmon-a-la-plancha-con-rucula': [0.495, 0.48, 0.5, 0.435],
  'salmorejo-completo': [0.4859, 0.4638, 0.5097, 0.441],
  'tofu-salteado-con-arroz': [0.444, 0.5275, 0.436, 0.3775],
  'tostadas-con-guacamole-y-huevo': [0.4858, 0.466, 0.5098, 0.4401],
  'tostas-de-salmon-ahumado': [0.4873, 0.471, 0.508, 0.441],
  'wrap-de-salmon-y-aguacate': [0.4975, 0.5, 0.4975, 0.4125],
};

/** Estilo del <img> para que el borde del plato coincida con el círculo que lo recorta. */
export function recorte(slug: string): string {
  const [cx, cy, rx, ry] = ELIPSES[slug] ?? [0.5, 0.48, 0.46, 0.4];
  // si el plato se sale de la foto, se recorta un poco por dentro del borde
  const f = Math.min(1, cx / rx, (1 - cx) / rx, cy / ry, (1 - cy) / ry) * 0.985;
  const a = rx * f, b = ry * f;
  const w = 100 / (2 * a), h = 100 / (2 * b);
  const n = (v: number) => v.toFixed(2);
  return `width:${n(w)}%;height:${n(h)}%;left:${n(-(cx - a) * w)}%;top:${n(-(cy - b) * h)}%`;
}
