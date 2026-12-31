// ===== RED NEURONAL (MLP), Q-LEARNING, META-APRENDIZAJE Y EVOLUCIÓN MORFOLÓGICA =====

import {
  GenomaCuerpo,
  MemoriaInscrita,
  MetaGenoma,
  NH_MAX,
  NI,
  NO,
  RedNeuronal,
  VocabloSimbolo,
} from './types';

export const azar = Math.random;
export const entre = (a: number, b: number) => a + azar() * (b - a);
export const tope = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Inicializa cuerpo de cavernícola feo (encorvado, peludo, ceño/mandíbula gruesa) */
export function crearCuerpoCavernicola(): GenomaCuerpo {
  return {
    postura: entre(0.0, 0.14),
    estatura: entre(0.8, 0.88),
    vello: entre(0.86, 1.0),
    mandibula: entre(0.84, 1.0),
    craneo: entre(0.05, 0.18),
    musculatura: entre(0.84, 1.0),
  };
}

/**
 * Evolución morfológica guiada por la historia real de vida y selección:
 * Quienes sobreviven con mayor capacidad cognitiva, ropa/refugio y dieta cocida
 * transmiten ligera deriva hacia postura más erguida, mayor cráneo y menos vello.
 */
export function heredarCuerpo(
  padre: GenomaCuerpo,
  presionCognitiva: number,
  tieneRopaOCasa: boolean,
): GenomaCuerpo {
  const empujonCog = Math.min(0.065, Math.max(0, presionCognitiva) * 0.025);
  const empujonCult = tieneRopaOCasa ? 0.045 : 0.012;
  return {
    postura: tope(padre.postura + entre(-0.012, 0.026) + empujonCog + empujonCult * 0.75, 0, 1),
    estatura: tope(padre.estatura + entre(-0.015, 0.022) + empujonCult * 0.35, 0.8, 1.12),
    vello: tope(padre.vello + entre(-0.032, 0.012) - empujonCult * 1.15 - empujonCog * 0.5, 0, 1),
    mandibula: tope(padre.mandibula + entre(-0.028, 0.012) - empujonCog * 1.0 - empujonCult * 0.5, 0, 1),
    craneo: tope(padre.craneo + entre(-0.012, 0.026) + empujonCog * 1.2 + empujonCult * 0.4, 0, 1),
    musculatura: tope(padre.musculatura + entre(-0.022, 0.014) - empujonCog * 0.75 - empujonCult * 0.3, 0.25, 1),
  };
}

export function crearRed(): RedNeuronal {
  const randArr = (n: number, escala = 0.24) => Array.from({ length: n }, () => entre(-escala, escala));
  return {
    a: randArr(NI * NH_MAX, 0.22),
    b: randArr(NH_MAX, 0.12),
    c: randArr(NH_MAX * NO, 0.22),
    d: new Array(NO).fill(0),
  };
}

export function crearMetaGenoma(): MetaGenoma {
  return {
    tasa: entre(0.03, 0.07),
    gamma: entre(0.76, 0.9),
    curio: entre(0.14, 0.3), // curiosidad inicial alta
    nhActivas: Math.round(entre(12, 16)),
    plasticidad: entre(0.08, 0.34),
    confianzaSocial: entre(0.3, 0.78),
    memoriaCap: Math.round(entre(60, 120)),
  };
}

export function crearVocablo(): Record<'peligro' | 'comida' | 'hallazgo' | 'templo', VocabloSimbolo> {
  return {
    peligro: { hue: (0.0 + entre(-0.06, 0.06) + 1) % 1, freq: entre(640, 780) },
    comida: { hue: (0.33 + entre(-0.06, 0.06) + 1) % 1, freq: entre(360, 480) },
    hallazgo: { hue: (0.14 + entre(-0.06, 0.06) + 1) % 1, freq: entre(520, 620) },
    templo: { hue: (0.76 + entre(-0.06, 0.06) + 1) % 1, freq: entre(460, 560) },
  };
}

export function pensar(
  w: RedNeuronal,
  x: number[],
  nhActivas: number = NH_MAX,
): { h: number[]; q: number[] } {
  const nH = Math.max(8, Math.min(NH_MAX, Math.round(nhActivas)));
  const h = new Array<number>(NH_MAX).fill(0);
  const q = new Array<number>(NO);

  for (let j = 0; j < nH; j++) {
    let s = w.b[j];
    const base = j * NI;
    for (let i = 0; i < NI; i++) {
      const xi = x[i];
      if (xi !== 0) s += w.a[base + i] * xi;
    }
    h[j] = Math.tanh(s);
  }

  for (let k = 0; k < NO; k++) {
    let s = w.d[k];
    const base = k * NH_MAX;
    for (let j = 0; j < nH; j++) s += w.c[base + j] * h[j];
    q[k] = s;
  }
  return { h, q };
}

export function aprender(
  w: RedNeuronal,
  x: number[],
  k: number,
  metaQ: number,
  tasa: number,
  nhActivas: number = NH_MAX,
): number {
  const nH = Math.max(8, Math.min(NH_MAX, Math.round(nhActivas)));
  const { h, q } = pensar(w, x, nH);
  const td = metaQ - q[k];
  const e = tope(td, -1.2, 1.2) * tasa;
  const kBase = k * NH_MAX;

  w.d[k] += e;
  for (let j = 0; j < nH; j++) {
    const hj = h[j];
    const ckj = w.c[kBase + j];
    const g = e * ckj * (1 - hj * hj);
    w.c[kBase + j] = tope(ckj + e * hj, -4, 4);
    w.b[j] = tope(w.b[j] + g, -4, 4);
    const aBase = j * NI;
    for (let i = 0; i < NI; i++) {
      const xi = x[i];
      if (xi !== 0) w.a[aBase + i] = tope(w.a[aBase + i] + g * xi, -4, 4);
    }
  }
  return Math.abs(td);
}

/** Entrena una red a partir de memorias reales grabadas en una tablilla/libro */
export function aprenderDeTablilla(
  w: RedNeuronal,
  memorias: MemoriaInscrita[],
  tasa: number,
  nhActivas: number,
) {
  for (const m of memorias) {
    if (m.x.length === NI && m.k >= 0 && m.k < NO) {
      aprender(w, m.x, m.k, m.metaQ, tasa * 0.85, nhActivas);
    }
  }
}

export function heredarRed(w: RedNeuronal, probMut = 0.1, fuerza = 0.14): RedNeuronal {
  const mutar = (arr: number[]) => arr.map((v) => (azar() < probMut ? tope(v + entre(-fuerza, fuerza), -4, 4) : v));
  return { a: mutar(w.a), b: mutar(w.b), c: mutar(w.c), d: mutar(w.d) };
}

export function heredarMeta(m: MetaGenoma): MetaGenoma {
  let nh = m.nhActivas;
  if (azar() < 0.24) nh += azar() < 0.45 ? -1 : 1;
  return {
    tasa: tope(m.tasa + entre(-0.008, 0.008), 0.01, 0.12),
    gamma: tope(m.gamma + entre(-0.03, 0.03), 0.6, 0.96),
    curio: tope(m.curio + entre(-0.03, 0.03), 0.04, 0.38),
    nhActivas: Math.max(10, Math.min(NH_MAX, nh)),
    plasticidad: tope(m.plasticidad + entre(-0.04, 0.04), 0.02, 0.5),
    confianzaSocial: tope(m.confianzaSocial + entre(-0.06, 0.06), 0.05, 0.95),
    memoriaCap: Math.round(tope(m.memoriaCap + entre(-12, 12), 40, 160)),
  };
}

export function heredarVocablo(
  v: Record<'peligro' | 'comida' | 'hallazgo' | 'templo', VocabloSimbolo>,
): Record<'peligro' | 'comida' | 'hallazgo' | 'templo', VocabloSimbolo> {
  const drift = (s: VocabloSimbolo): VocabloSimbolo => ({
    hue: (s.hue + entre(-0.025, 0.025) + 1) % 1,
    freq: tope(s.freq + entre(-18, 18), 220, 880),
  });
  return {
    peligro: drift(v.peligro),
    comida: drift(v.comida),
    hallazgo: drift(v.hallazgo),
    templo: drift(v.templo),
  };
}

export function heredarOpiniones(
  padreOpinion: Record<string, number>,
): { opinion: Record<string, number>; origen: Record<string, 'propia' | 'heredada' | 'social' | 'tablilla'> } {
  const opinion: Record<string, number> = {};
  const origen: Record<string, 'propia' | 'heredada' | 'social' | 'tablilla'> = {};
  for (const [k, val] of Object.entries(padreOpinion)) {
    if (azar() < 0.85) {
      opinion[k] = val;
      origen[k] = 'heredada';
    }
  }
  return { opinion, origen };
}

export function ajustarMetaAprendizaje(
  meta: MetaGenoma,
  errorTD: number,
  errorMedioAnterior: number,
): number {
  const errorMedio = errorMedioAnterior * 0.92 + errorTD * 0.08;
  const p = meta.plasticidad;
  if (errorTD > errorMedio * 1.35 + 0.15) {
    meta.tasa = tope(meta.tasa + 0.002 * p, 0.01, 0.12);
    meta.curio = tope(meta.curio + 0.003 * p, 0.04, 0.38);
    if (errorTD > 0.95 && azar() < 0.025 * p && meta.nhActivas < NH_MAX) meta.nhActivas += 1;
  } else {
    meta.tasa = tope(meta.tasa - 0.0005 * p, 0.01, 0.12);
    meta.curio = tope(meta.curio - 0.0008 * p, 0.04, 0.38);
  }
  return errorMedio;
}
