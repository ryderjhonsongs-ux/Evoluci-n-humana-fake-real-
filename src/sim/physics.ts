// ===== LEYES FÍSICAS REALES (sin guion ni árbol de dados) =====
// Termodinámica, transiciones de fase, mecánica de fluidos/viento, inducción eléctrica y lógica booleana.

import { Cosa, esAgua, rioX, TIPOS } from './types';

export interface ResultadoTermico {
  transformado: boolean;
  de?: string;
  a?: string;
  temp?: number;
  x?: number;
  z?: number;
}

/**
 * Ecuación térmica simplificada:
 * Los fuegos abiertos llegan a ~620 °C; los hornos cerrados alimentados con carbón alcanzan ~1420 °C.
 * Los objetos cercanos absorben calor por radiación y sufren cambios de fase reales según su punto crítico.
 */
export function actualizarTermodinamica(
  cosas: Cosa[],
  dt: number,
  tempAmbiente: number,
  llueve: boolean,
): ResultadoTermico[] {
  const eventos: ResultadoTermico[] = [];
  const fuentes = cosas.filter(
    (c) => (c.tipo === 'fuego' || c.tipo === 'horno') && (c.combustible ?? 0) > 0,
  );

  // Actualizar cada fuente de calor
  for (const f of fuentes) {
    const esHorno = f.tipo === 'horno';
    const aisl = esHorno ? (f.aislamiento ?? 0.92) : 0.25;
    // El carbón arde mucho más caliente que la madera cruda
    const tieneCarbon = cosas.some(
      (o) => o.tipo === 'carbon' && Math.hypot(o.x - f.x, o.z - f.z) < 2.6,
    );
    const metaTemp = esHorno ? (tieneCarbon ? 1420 : 1080) : tieneCarbon ? 780 : 620;
    const enfriaLluvia = llueve ? (esHorno ? 0.86 : 0.48) : 1.0;
    f.temp += (metaTemp * enfriaLluvia - f.temp) * Math.min(1, dt * (esHorno ? 0.45 : 0.65));
    const consumo = llueve && !esHorno ? 2.4 : tieneCarbon ? 0.55 : 0.95;
    f.combustible = Math.max(0, (f.combustible ?? 0) - consumo * dt);
    // Retención térmica
    f.temp = Math.max(tempAmbiente, f.temp - (1 - aisl) * 18 * dt);
  }

  // Difusión de calor a objetos cercanos y transiciones de fase reales
  for (const c of cosas) {
    if (c.tipo === 'fuego' || c.tipo === 'horno') continue;
    let calorRecibido = 0;
    let enHorno = false;
    let hayCarbonCerca = false;
    for (const f of fuentes) {
      const d = Math.hypot(c.x - f.x, c.z - f.z);
      if (d < 4.2) {
        const atenuacion = Math.max(0, 1 - d / 4.2);
        const aporte = f.temp * atenuacion * atenuacion;
        if (aporte > calorRecibido) calorRecibido = aporte;
        if (f.tipo === 'horno' && d < 3.0) enHorno = true;
      }
    }
    if (calorRecibido > 100) {
      hayCarbonCerca = cosas.some(
        (o) => o.tipo === 'carbon' && Math.hypot(o.x - c.x, o.z - c.z) < 3.6,
      );
    }

    const meta = Math.max(tempAmbiente, calorRecibido);
    c.temp += (meta - c.temp) * Math.min(1, dt * 0.55);

    const mat = TIPOS[c.tipo];
    if (!mat) continue;

    // Transición de fase estrictamente física
    if (mat.transformaA && mat.tempFusion !== undefined && c.temp >= mat.tempFusion) {
      const cumpleHorno = !mat.requiereHorno || enHorno;
      const cumpleCarbon = !mat.requiereCarbon || hayCarbonCerca;
      if (cumpleHorno && cumpleCarbon) {
        const antes = c.tipo;
        c.tipo = mat.transformaA;
        eventos.push({ transformado: true, de: antes, a: c.tipo, temp: Math.round(c.temp), x: c.x, z: c.z });
      }
    }
  }
  return eventos;
}

/**
 * Física mecánica (agua/viento/vapor → torque) e inducción electromagnética (torque + metal conductor → voltaje).
 */
export function actualizarEnergiaYCircuitos(
  cosas: Cosa[],
  dt: number,
  tormenta: boolean,
  llueve: boolean,
): { torqueTotal: number; voltajeTotal: number; bitsActivos: number; enlaces: number } {
  let torqueTotal = 0;
  let voltajeTotal = 0;
  let bitsActivos = 0;
  let enlaces = 0;

  // 1. Rotores: giran por corriente del río, viento o vapor de calor cercano
  for (const c of cosas) {
    if (c.tipo !== 'rotor') continue;
    const enRio = esAgua(c.x, c.z) || Math.abs(c.x - rioX(c.z)) < 3.6;
    const vaporCerca = cosas.some(
      (f) => (f.tipo === 'horno' || f.tipo === 'fuego') && f.temp > 260 && Math.hypot(f.x - c.x, f.z - c.z) < 4.5,
    );
    const tRio = enRio ? 0.85 : 0;
    const tViento = tormenta ? 0.95 : llueve ? 0.55 : 0.25;
    const tVapor = vaporCerca ? 0.9 : 0;
    const target = Math.min(1, Math.max(tRio, tViento, tVapor));
    c.torque = (c.torque ?? 0) + (target - (c.torque ?? 0)) * Math.min(1, dt * 1.4);
    torqueTotal += c.torque;
  }

  // 2. Generadores: inducción (Faraday) si hay torque cercano o cristal caliente
  for (const c of cosas) {
    if (c.tipo !== 'generador') continue;
    let aporte = 0;
    for (const r of cosas) {
      if (r.tipo === 'rotor' && (r.torque ?? 0) > 0.1) {
        const d = Math.hypot(r.x - c.x, r.z - c.z);
        if (d < 8) aporte = Math.max(aporte, (r.torque ?? 0) * (1 - d / 8) * 1.15);
      }
      if (r.tipo === 'cristal' && Math.hypot(r.x - c.x, r.z - c.z) < 5) {
        aporte = Math.max(aporte, 0.55); // efecto fotovoltaico/termoeléctrico
      }
    }
    c.voltaje = (c.voltaje ?? 0) + (Math.min(1, aporte) - (c.voltaje ?? 0)) * Math.min(1, dt * 1.2);
    voltajeTotal += c.voltaje;
  }

  // 3. Red booleana real: propagación de bits 0/1 entre nodos lógicos conectados
  const mapaCosas = new Map<number, Cosa>();
  for (const c of cosas) mapaCosas.set(c.id, c);

  for (const n of cosas) {
    if (n.tipo !== 'nodo_logico') continue;
    const conns = n.conexiones ?? [];
    enlaces += conns.length;

    // Alimentación eléctrica desde generador cercano o nodo vecino
    let volt = 0;
    for (const g of cosas) {
      if (g.tipo === 'generador' && (g.voltaje ?? 0) > 0.12 && Math.hypot(g.x - n.x, g.z - n.z) < 12) {
        volt = Math.max(volt, g.voltaje ?? 0);
      }
    }
    const entradas: number[] = [];
    for (const id of conns) {
      const vec = mapaCosas.get(id);
      if (vec) {
        entradas.push(vec.bit ?? 0);
        if ((vec.voltaje ?? 0) > volt) volt = (vec.voltaje ?? 0) * 0.92;
      }
    }
    n.voltaje = volt;

    if (volt < 0.15) {
      n.bit = 0;
      continue;
    }

    // Entrada ambiental real cuando no tiene suficientes vecinos (sensor térmico/lumínico)
    if (entradas.length === 0) entradas.push(n.temp > 30 ? 1 : 0);

    const a = entradas[0] ?? 0;
    const b = entradas[1] ?? a;
    let out = n.bit ?? 0;
    switch (n.compuerta ?? 'AND') {
      case 'AND':
        out = a & b;
        break;
      case 'OR':
        out = a | b;
        break;
      case 'NOT':
        out = a ? 0 : 1;
        break;
      case 'MEM':
        if (entradas.length > 0 && entradas.some((x) => x === 1)) out = a;
        break;
    }
    n.bit = out;
    if (out === 1) bitsActivos++;
  }

  return {
    torqueTotal: Number(torqueTotal.toFixed(2)),
    voltajeTotal: Number(voltajeTotal.toFixed(2)),
    bitsActivos,
    enlaces,
  };
}

/**
 * Clasificación PURAMENTE DESCRIPTIVA de la etapa actual según los fenómenos físicos reales
 * que existen funcionando en el mundo (nunca desbloquea nada ni tira dados).
 */
export function clasificarEtapaObservada(metrics: {
  tempMaxHistorica: number;
  hayCultivos: boolean;
  hayRopa: boolean;
  hayMetales: boolean;
  hayAceroOVidrio: boolean;
  hayTablillas: boolean;
  torqueTotal: number;
  voltajeTotal: number;
  nodosLogicos: number;
  bitsActivos: number;
  posturaMedia: number;
  hayAutoModRed: boolean;
}): { etapa: string; color: string } {
  if (
    metrics.nodosLogicos >= 4 &&
    metrics.voltajeTotal >= 0.6 &&
    metrics.hayAutoModRed &&
    metrics.bitsActivos >= 2 &&
    metrics.posturaMedia >= 0.72
  ) {
    return { etapa: 'Era de la Computación e IA', color: '#a584f5' };
  }
  if (
    metrics.nodosLogicos >= 2 &&
    metrics.voltajeTotal >= 0.35 &&
    metrics.hayTablillas &&
    metrics.posturaMedia >= 0.62
  ) {
    return { etapa: 'Era Digital y Lógica', color: '#56c2cf' };
  }
  if (metrics.voltajeTotal >= 0.25 && metrics.hayMetales && metrics.posturaMedia >= 0.52) {
    return { etapa: 'Era Eléctrica', color: '#4da3ff' };
  }
  if (
    (metrics.hayAceroOVidrio || (metrics.torqueTotal >= 0.7 && metrics.hayMetales)) &&
    metrics.tempMaxHistorica >= 880 &&
    metrics.posturaMedia >= 0.42
  ) {
    return { etapa: 'Era Mecánica e Industrial', color: '#d4745e' };
  }
  if (metrics.hayTablillas && metrics.hayMetales) {
    return { etapa: 'Antigüedad (Metal y Escritura)', color: '#d8be59' };
  }
  if (metrics.hayMetales || metrics.tempMaxHistorica >= 860) {
    return { etapa: 'Edad de los Metales', color: '#d99043' };
  }
  if (metrics.hayCultivos && (metrics.hayRopa || metrics.tempMaxHistorica >= 650)) {
    return { etapa: 'Neolítico (Aldea y Cerámica)', color: '#78b85a' };
  }
  if (metrics.hayCultivos || metrics.hayRopa || metrics.tempMaxHistorica >= 260) {
    return { etapa: 'Paleolítico Avanzado (Fuego y Abrigo)', color: '#c4a46c' };
  }
  return { etapa: 'Prehistoria (Cavernícolas)', color: '#b48a64' };
}
