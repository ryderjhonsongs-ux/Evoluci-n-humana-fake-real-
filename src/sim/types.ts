// ===== TIPOS, ACCIONES FÍSICAS PURAS, MATERIALES Y GENOMA MORFOLÓGICO =====
// Cero árbol de tecnologías hardcodeado, cero dados de descubrimiento.
// Todo cambio de material, energía, información o evolución obedece a física real.

export const ACCIONES = [
  'comer',
  'recoger',
  'golpear',
  'frotar',
  'unir',
  'cavar',
  'sembrar',
  'regar',
  'apilar',
  'tejer',
  'domesticar',
  'montar',
  'escribir',
  'leer',
  'intercambiar',
  'curar',
  'ensenar',
  'cablear',
  'programar',
  'quedarse',
  'explorar',
  'alejarse',
] as const;

export type Accion = (typeof ACCIONES)[number];

export const VERBO_ACCION: Record<Accion, string> = {
  comer: 'come',
  recoger: 'recoge',
  golpear: 'golpea',
  frotar: 'frota',
  unir: 'une',
  cavar: 'cava en',
  sembrar: 'siembra en',
  regar: 'riega',
  apilar: 'apila junto a',
  tejer: 'teje con',
  domesticar: 'domestica',
  montar: 'monta en',
  escribir: 'graba saber en',
  leer: 'lee',
  intercambiar: 'intercambia con',
  curar: 'usa hierba en',
  ensenar: 'enseña a',
  cablear: 'conecta circuito en',
  programar: 'ajusta su red',
  quedarse: 'observa',
  explorar: 'explora',
  alejarse: 'se aleja de',
};

export interface PropiedadesMaterial {
  nombre: string;
  color: [number, number, number];
  dureza: number;
  peso: number;
  filo: number;
  calor: number;
  fibra: number;
  arde: number;
  olor: number;
  /** Conductividad eléctrica [0..1] */
  conductividad: number;
  /** Transparencia óptica [0..1] */
  transparencia: number;
  /** Aislamiento térmico [0..1] */
  aislamiento: number;
  /** PROPIEDADES OCULTAS: la criatura no las percibe hasta experimentar */
  nutre: number;
  veneno: number;
  cura: number;
  /** Física térmica: punto de fusión/transformación en °C */
  tempIgnicion?: number;
  tempFusion?: number;
  /** En qué se transforma al alcanzar su temperatura crítica */
  transformaA?: string;
  /** Si requiere entorno cerrado (horno / aislamiento >= 0.4) */
  requiereHorno?: boolean;
  /** Si requiere combustible de carbono cerca para reducir óxido */
  requiereCarbon?: boolean;
  animal?: number;
  domesticable?: number;
  fijo?: number;
  estructura?: number;
  compuesto?: boolean;
  partes?: [string, string];
  pilarIdx?: number;
}

const BASE_MAT: Omit<PropiedadesMaterial, 'nombre'> = {
  color: [0.5, 0.5, 0.5],
  dureza: 0,
  peso: 0.1,
  filo: 0,
  calor: 0,
  fibra: 0,
  arde: 0,
  olor: 0,
  conductividad: 0,
  transparencia: 0,
  aislamiento: 0.1,
  nutre: 0,
  veneno: 0,
  cura: 0,
};

export function crearMaterial(
  nombre: string,
  o: Partial<Omit<PropiedadesMaterial, 'nombre'>>,
): PropiedadesMaterial {
  return { nombre, ...BASE_MAT, ...o };
}

export const MATERIALES_BASE: Record<string, PropiedadesMaterial> = {
  // Orgánicos y alimentos
  baya_roja: crearMaterial('baya roja', { color: [0.9, 0.14, 0.18], olor: 0.6, nutre: 0.34 }),
  baya_morada: crearMaterial('baya morada', { color: [0.52, 0.14, 0.72], olor: 0.52, nutre: 0.05, veneno: 0.3 }),
  hierba_med: crearMaterial('hierba amarga', { color: [0.22, 0.82, 0.45], olor: 0.72, nutre: 0.08, cura: 0.42 }),
  nuez: crearMaterial('nuez', { color: [0.56, 0.36, 0.16], dureza: 0.72, peso: 0.16 }),
  semilla: crearMaterial('semilla', { color: [0.85, 0.72, 0.44], olor: 0.42, nutre: 0.4 }),
  fruto_azul: crearMaterial('fruto azul', { color: [0.16, 0.38, 0.94], olor: 0.7, nutre: 0.56 }),
  hongo: crearMaterial('hongo luminoso', { color: [0.18, 0.92, 0.84], olor: 0.82, veneno: 0.34, calor: 0.18 }),
  carne: crearMaterial('carne cruda', {
    color: [0.76, 0.26, 0.3],
    olor: 0.9,
    nutre: 0.42,
    veneno: 0.12,
    tempFusion: 72,
    transformaA: 'asada',
  }),
  asada: crearMaterial('carne asada', { color: [0.42, 0.2, 0.09], olor: 1.0, nutre: 0.88, calor: 0.25 }),

  // Minerales, combustibles y materias primas
  rama: crearMaterial('rama seca', {
    color: [0.46, 0.31, 0.16],
    dureza: 0.42,
    peso: 0.32,
    arde: 0.86,
    aislamiento: 0.3,
    tempIgnicion: 260,
    tempFusion: 360,
    transformaA: 'carbon',
  }),
  carbon: crearMaterial('carbón vegetal', {
    color: [0.14, 0.14, 0.16],
    dureza: 0.32,
    peso: 0.25,
    arde: 0.98,
    calor: 0.18,
    conductividad: 0.22,
    tempIgnicion: 310,
  }),
  liana: crearMaterial('fibra vegetal', { color: [0.28, 0.62, 0.22], fibra: 0.92, arde: 0.32, aislamiento: 0.4 }),
  piel_animal: crearMaterial('piel cruda', { color: [0.58, 0.42, 0.28], fibra: 0.68, aislamiento: 0.72, calor: 0.3 }),
  piedra: crearMaterial('piedra', { color: [0.52, 0.53, 0.56], dureza: 0.86, peso: 0.72, aislamiento: 0.78 }),
  lasca: crearMaterial('lasca afilada', { color: [0.36, 0.38, 0.44], dureza: 0.88, peso: 0.22, filo: 0.86 }),
  arena: crearMaterial('arena sílice', {
    color: [0.84, 0.76, 0.54],
    dureza: 0.18,
    peso: 0.4,
    tempFusion: 980,
    transformaA: 'vidrio',
    requiereHorno: true,
  }),
  arcilla: crearMaterial('arcilla húmeda', {
    color: [0.7, 0.42, 0.28],
    dureza: 0.3,
    peso: 0.56,
    tempFusion: 720,
    transformaA: 'ceramica',
    requiereHorno: true,
  }),
  mineral_cobre: crearMaterial('mena de cobre', {
    color: [0.68, 0.48, 0.3],
    dureza: 0.8,
    peso: 0.68,
    conductividad: 0.25,
    tempFusion: 880,
    transformaA: 'cobre',
    requiereHorno: true,
    requiereCarbon: true,
  }),
  mineral_hierro: crearMaterial('mena de hierro', {
    color: [0.42, 0.36, 0.36],
    dureza: 0.92,
    peso: 0.85,
    conductividad: 0.18,
    tempFusion: 1120,
    transformaA: 'hierro',
    requiereHorno: true,
    requiereCarbon: true,
  }),
  cristal: crearMaterial('cristal silicio', {
    color: [0.96, 0.44, 0.78],
    dureza: 0.92,
    peso: 0.38,
    filo: 0.42,
    calor: 0.48,
    conductividad: 0.82,
    transparencia: 0.68,
  }),

  // Materiales transformados por física real (termodinámica / química)
  ceramica: crearMaterial('cerámica cocida', {
    color: [0.78, 0.44, 0.26],
    dureza: 0.72,
    peso: 0.42,
    aislamiento: 0.85,
  }),
  vidrio: crearMaterial('vidrio óptico', {
    color: [0.78, 0.94, 0.98],
    dureza: 0.68,
    peso: 0.32,
    filo: 0.72,
    transparencia: 0.95,
    aislamiento: 0.62,
  }),
  cobre: crearMaterial('cobre puro', {
    color: [0.88, 0.5, 0.24],
    dureza: 0.78,
    peso: 0.58,
    filo: 0.52,
    conductividad: 0.96,
    tempFusion: 1020,
  }),
  hierro: crearMaterial('hierro fundido', {
    color: [0.58, 0.62, 0.68],
    dureza: 0.95,
    peso: 0.74,
    filo: 0.84,
    conductividad: 0.62,
    tempFusion: 1280,
    transformaA: 'acero',
    requiereHorno: true,
    requiereCarbon: true,
  }),
  acero: crearMaterial('acero', {
    color: [0.76, 0.82, 0.9],
    dureza: 0.99,
    peso: 0.62,
    filo: 0.96,
    conductividad: 0.7,
  }),
  ropa: crearMaterial('tejido aislante', {
    color: [0.82, 0.74, 0.58],
    fibra: 0.88,
    aislamiento: 0.9,
    calor: 0.45,
    peso: 0.16,
  }),
  bobina: crearMaterial('bobina conductora', {
    color: [0.85, 0.56, 0.28],
    dureza: 0.78,
    peso: 0.48,
    conductividad: 1.0,
  }),

  // Fauna (cadena trófica)
  conejo: crearMaterial('conejo', { color: [0.9, 0.88, 0.82], olor: 0.5, peso: 0.3, animal: 1, fijo: 1 }),
  cabra: crearMaterial('cabra', { color: [0.78, 0.72, 0.62], olor: 0.56, peso: 0.55, animal: 1, domesticable: 1, fijo: 1 }),
  caballo: crearMaterial('caballo', { color: [0.54, 0.35, 0.2], olor: 0.6, peso: 0.78, animal: 1, domesticable: 1, fijo: 1 }),
  lobo: crearMaterial('lobo', { color: [0.28, 0.28, 0.34], olor: 0.82, peso: 0.82, filo: 0.66, animal: 1, fijo: 1 }),

  // Estructuras y subsistemas físicos reales
  fuego: crearMaterial('fuego abierto', { color: [1.0, 0.56, 0.08], calor: 1.0, olor: 0.72, fijo: 1 }),
  horno: crearMaterial('horno de piedra', {
    color: [0.48, 0.45, 0.46],
    dureza: 0.92,
    aislamiento: 0.94,
    calor: 0.9,
    fijo: 1,
    estructura: 1,
  }),
  arbusto: crearMaterial('árbol', { color: [0.18, 0.42, 0.16], dureza: 0.6, peso: 1.0, arde: 0.46, fijo: 1 }),
  tierra: crearMaterial('tierra fértil', { color: [0.34, 0.22, 0.12], dureza: 0.12, olor: 0.35, fijo: 1 }),
  cultivo: crearMaterial('cultivo', { color: [0.38, 0.76, 0.24], olor: 0.58, fibra: 0.4, fijo: 1 }),
  pozo: crearMaterial('pozo', { color: [0.22, 0.56, 0.88], olor: 0.3, fijo: 1, estructura: 1 }),
  refugio: crearMaterial('refugio', {
    color: [0.58, 0.38, 0.2],
    dureza: 0.78,
    aislamiento: 0.84,
    calor: 0.68,
    arde: 0.3,
    fijo: 1,
    estructura: 1,
  }),
  muro: crearMaterial('muro', { color: [0.64, 0.66, 0.7], dureza: 0.95, aislamiento: 0.8, fijo: 1, estructura: 1 }),
  tablilla: crearMaterial('tablilla inscrita', {
    color: [0.88, 0.8, 0.62],
    dureza: 0.65,
    olor: 0.3,
    fijo: 1,
    estructura: 1,
  }),
  rotor: crearMaterial('rotor mecánico', {
    color: [0.76, 0.66, 0.48],
    dureza: 0.85,
    conductividad: 0.1,
    fijo: 1,
    estructura: 1,
  }),
  generador: crearMaterial('generador eléctrico', {
    color: [0.32, 0.66, 0.86],
    dureza: 0.9,
    conductividad: 1.0,
    calor: 0.45,
    fijo: 1,
    estructura: 1,
  }),
  nodo_logico: crearMaterial('nodo lógico', {
    color: [0.28, 0.9, 0.76],
    dureza: 0.86,
    conductividad: 1.0,
    fijo: 1,
    estructura: 1,
  }),
  pilar_a: crearMaterial('pilar alfa', { color: [0.95, 0.36, 0.34], dureza: 0.95, calor: 0.3, olor: 0.45, fijo: 1, pilarIdx: 0 }),
  pilar_b: crearMaterial('pilar beta', { color: [0.26, 0.62, 0.98], dureza: 0.95, calor: 0.3, olor: 0.45, fijo: 1, pilarIdx: 1 }),
  pilar_c: crearMaterial('pilar gamma', { color: [0.95, 0.78, 0.24], dureza: 0.95, calor: 0.3, olor: 0.45, fijo: 1, pilarIdx: 2 }),
  nada: crearMaterial('nada', { color: [0, 0, 0], peso: 0, fijo: 1 }),
};

export const TIPOS: Record<string, PropiedadesMaterial> = {};
export function reiniciarTipos(creados?: Record<string, PropiedadesMaterial>) {
  for (const k of Object.keys(TIPOS)) delete TIPOS[k];
  for (const [k, v] of Object.entries(MATERIALES_BASE)) TIPOS[k] = { ...v, color: [...v.color] };
  if (creados) {
    for (const [k, v] of Object.entries(creados)) TIPOS[k] = { ...v, color: [...v.color] };
  }
}
reiniciarTipos();

export const esFijo = (t: string) => Boolean(TIPOS[t]?.fijo);
export const esAnimal = (t: string) => Boolean(TIPOS[t]?.animal);

export interface BiomaDef {
  id: number;
  nombre: string;
  x0: number;
  x1: number;
}

export const BIOMAS: BiomaDef[] = [
  { id: 0, nombre: 'Nieve y Menas', x0: -45, x1: -15 },
  { id: 1, nombre: 'Valle del Río', x0: -15, x1: 15 },
  { id: 2, nombre: 'Cristales y Silicio', x0: 15, x1: 45 },
];

export const TEMPLO_POS = { x: 35, z: 0, radio: 7.5 };
export const CUEVA_POS = { x: -24, z: -14 };

export const biomaDe = (x: number): number => (x < -15 ? 0 : x < 15 ? 1 : 2);

export function rioX(z: number): number {
  return Math.sin(z * 0.13) * 4.2 - 1.5;
}

export function esAgua(x: number, z: number): boolean {
  return Math.abs(x - rioX(z)) < 2.25 && Math.abs(z) < 44;
}

export function alturaTerreno(x: number, z: number): number {
  const distRio = Math.abs(x - rioX(z));
  const valleRio = distRio < 5.5 ? -Math.cos((distRio / 5.5) * Math.PI * 0.5) * 0.95 : 0;
  const colinaNieve = x < -14 ? Math.min(2.6, (-14 - x) * 0.08) * (0.65 + 0.35 * Math.sin(z * 0.12)) : 0;
  const terrazaCristal = x > 18 ? Math.min(1.6, (x - 18) * 0.05) : 0;
  const onda = Math.sin(x * 0.09) * Math.cos(z * 0.09) * 0.42;
  const dTemplo = Math.hypot(x - TEMPLO_POS.x, z - TEMPLO_POS.z);
  const hRaw = onda + colinaNieve + terrazaCristal + valleRio;
  if (dTemplo < 9) {
    const f = Math.max(0, (dTemplo - 6) / 3);
    return hRaw * f + 0.5 * (1 - f);
  }
  return Math.max(-0.85, hRaw);
}

export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
export type Clima = 'despejado' | 'lluvia' | 'nieve' | 'sequia' | 'tormenta';
export type TipoCompuerta = 'AND' | 'OR' | 'NOT' | 'MEM';

/**
 * Genoma morfológico evolutivo real:
 * Inicia en cavernícola feo (encorvado, peludo, mandíbula prominente, ceño grueso)
 * y evoluciona hacia humano moderno erguido bajo selección real.
 */
export interface GenomaCuerpo {
  /** 0 = muy encorvado (cavernícola), 1 = erguido (humano moderno) */
  postura: number;
  /** 0.78 = bajo robusto, 1.12 = alto estilizado */
  estatura: number;
  /** 1 = muy peludo oscuro, 0 = despejado */
  vello: number;
  /** 1 = mandíbula prognata/ceño grueso, 0 = rostro armonioso */
  mandibula: number;
  /** 0 = cráneo pequeño, 1 = bóveda craneal amplia */
  craneo: number;
  /** 1 = brazos largos y espalda gruesa, 0.3 = proporciones modernas */
  musculatura: number;
}

export interface MemoriaInscrita {
  x: number[];
  k: number;
  metaQ: number;
}

export interface Cosa {
  id: number;
  tipo: string;
  x: number;
  z: number;
  casa?: number | null;
  vida: number;
  dir: number;
  dura: number;
  /** Temperatura física real en °C */
  temp: number;
  /** Combustible restante para fuego/horno */
  combustible?: number;
  /** Aislamiento térmico del recinto (0.2 abierto, 0.9+ horno) */
  aislamiento?: number;
  /** Par/torque mecánico generado [0..1] (por río, viento o vapor) */
  torque?: number;
  /** Voltaje eléctrico generado [0..1] (Faraday / cristal / solar) */
  voltaje?: number;
  /** Estado lógico booleano real (0 o 1) para nodos lógicos */
  bit?: number;
  compuerta?: TipoCompuerta;
  /** IDs de nodos conectados físicamente */
  conexiones?: number[];
  /** Datos reales grabados en una tablilla/libro */
  memorias?: MemoriaInscrita[];
  opiniones?: Record<string, number>;
  /** Suelo y cultivos */
  nivel?: number;
  progreso?: number;
  nutrientes?: number;
  humedad?: number;
  plantaTipo?: string;
  creador?: string;
  domesticado?: boolean;
  duenoId?: number;
}

export interface RedNeuronal {
  a: number[];
  b: number[];
  c: number[];
  d: number[];
}

export interface MetaGenoma {
  tasa: number;
  gamma: number;
  curio: number;
  nhActivas: number;
  plasticidad: number;
  confianzaSocial: number;
  memoriaCap: number;
}

export interface VocabloSimbolo {
  hue: number;
  freq: number;
}

export interface SenalEmitida {
  id: number;
  emisorId: number;
  emisorNombre: string;
  categoria: 'peligro' | 'comida' | 'hallazgo' | 'templo';
  hue: number;
  freq: number;
  x: number;
  z: number;
  t: number;
  vida: number;
  maxVida: number;
}

export interface PlanAccion {
  c: Cosa | null;
  a: Accion;
  k: number;
  x: number[];
  clave: string;
  v: number;
  paso: number;
  listo?: number;
  x2?: number;
  z2?: number;
}

export type TipoEvento =
  | 'come'
  | 'muere'
  | 'aprende'
  | 'fisica'
  | 'hace'
  | 'nace'
  | 'social'
  | 'senal'
  | 'templo'
  | 'clima'
  | 'circuito';

export interface EventoMundo {
  t: number;
  tipo: TipoEvento;
  texto: string;
  id?: number;
}

export interface FenomenoObservado {
  clave: string;
  texto: string;
  por: string;
  gen: number;
  t: number;
  temp?: number;
}

export interface MuestraEvolucion {
  t: number;
  vidaMedia: number;
  genMax: number;
  vivos: number;
  posturaMedia: number;
  craneoMedio: number;
  velloMedio: number;
  nhMedia: number;
  tempMax: number;
  voltajeMax: number;
  bitsActivos: number;
}

export interface MejorGenoma {
  red: RedNeuronal;
  meta: MetaGenoma;
  cuerpo: GenomaCuerpo;
  opinion: Record<string, number>;
  vocablo: Record<'peligro' | 'comida' | 'hallazgo' | 'templo', VocabloSimbolo>;
  gen: number;
  linaje: number;
  nota: number;
}

export interface Criatura {
  id: number;
  nombre: string;
  gen: number;
  linaje: number;
  x: number;
  z: number;
  dir: number;
  red: RedNeuronal;
  meta: MetaGenoma;
  cuerpo: GenomaCuerpo;
  vocablo: Record<'peligro' | 'comida' | 'hallazgo' | 'templo', VocabloSimbolo>;
  hambre: number;
  frio: number;
  salud: number;
  edad: number;
  mano: string | null;
  tieneRopa: boolean;
  montura: 'cabra' | 'caballo' | null;
  plan: PlanAccion | null;
  prev: { x: number[]; k: number } | null;
  memoria: MemoriaInscrita[];
  veces: Record<string, number>;
  opinion: Record<string, number>;
  opinionOrigen: Record<string, 'propia' | 'heredada' | 'social' | 'tablilla'>;
  hijos: number;
  hallazgos: number;
  aciertosTemplo: number;
  haciendo: string;
  logro: number;
  espera: number;
  esperaSocial: number;
  esperaSenal: number;
  causa?: string;
  senalActiva?: { hue: number; tiempo: number; cat: string } | null;
  errorMedio: number;
  tablillasLeidas: number;
  circuitosCreados: number;
}

export interface RetoTemplo {
  secuencia: [number, number, number];
  respuesta: number;
  nombreRegla: string;
  aciertos: number;
  intentos: number;
  cambiaEn: number;
}

export interface MundoGuardado {
  version: number;
  t: number;
  estacion: Estacion;
  clima: Clima;
  fenomenos: Record<string, FenomenoObservado>;
  vidas: number[];
  muertes: number;
  genMax: number;
  nombres: number;
  tempMaxHistorica: number;
  mejor: MejorGenoma | null;
  creados: Record<string, PropiedadesMaterial>;
  historia: MuestraEvolucion[];
  senalesTotales: number;
  intercambiosTotales: number;
  conflictosTotales: number;
  temploAciertos: number;
  temploIntentos: number;
  criaturas?: Criatura[];
  cosas?: Cosa[];
}

export interface ResumenMundo {
  t: number;
  noche: boolean;
  estacion: Estacion;
  clima: Clima;
  temperaturaAmb: number;
  tempMaxActiva: number;
  tempMaxHistorica: number;
  /** Etiqueta meramente descriptiva basada en la física real presente */
  etapaObservada: string;
  colorEtapa: string;
  vivos: number;
  muertes: number;
  genMax: number;
  vidaMedia: number;
  fenomenosCount: number;
  // Métricas físicas reales
  hornos: number;
  refugios: number;
  cultivos: number;
  tablillas: number;
  rotores: number;
  generadores: number;
  nodosLogicos: number;
  enlacesLogicos: number;
  torqueTotal: number;
  voltajeTotal: number;
  bitsActivos: number;
  nutrienteMedio: number;
  // Morfología evolutiva media (0 = cavernícola feo -> 1 = humano moderno)
  posturaMedia: number;
  craneoMedio: number;
  velloMedio: number;
  mandibulaMedia: number;
  // Sociedad
  senalesTotales: number;
  intercambios: number;
  conflictos: number;
  linajesActivos: number;
  nhMedia: number;
  tasaMedia: number;
  templo: RetoTemplo;
}

export const NI = 40;
export const NH_MAX = 22;
export const NO = ACCIONES.length;

export const REPARTO_INICIAL: Array<[string, number, number]> = [
  ['baya_roja', 18, 1],
  ['baya_morada', 11, 1],
  ['hierba_med', 7, 1],
  ['nuez', 12, 1],
  ['piedra', 12, 1],
  ['rama', 15, 1],
  ['liana', 10, 1],
  ['arcilla', 9, 1],
  ['arena', 8, 1],
  ['arbusto', 9, 1],
  ['conejo', 5, 1],
  ['cabra', 3, 1],
  ['caballo', 2, 1],
  ['tierra', 5, 1],
  // Nieve y vetas minerales
  ['piedra', 10, 0],
  ['mineral_hierro', 9, 0],
  ['mineral_cobre', 7, 0],
  ['carbon', 5, 0],
  ['rama', 8, 0],
  ['baya_roja', 4, 0],
  ['conejo', 4, 0],
  ['lobo', 3, 0],
  // Zona de cristales y silicio
  ['hongo', 8, 2],
  ['cristal', 10, 2],
  ['mineral_cobre', 6, 2],
  ['arena', 7, 2],
  ['fruto_azul', 11, 2],
  ['liana', 6, 2],
  ['piedra', 5, 2],
  ['tierra', 2, 2],
];
