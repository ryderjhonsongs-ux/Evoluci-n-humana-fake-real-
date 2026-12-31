// ===== MUNDO FÍSICO PURO (CERO GUION, CERO ÁRBOL DE TECNOLOGÍAS, CERO DADOS) =====
// Todo fenómeno emerge de: termodinámica real, propiedades continuas, fluidos,
// torque mecánico, inducción eléctrica, lógica booleana 0/1, tablillas de memoria real
// y evolución morfológica desde cavernícola feo hasta humano moderno.

import {
  ajustarMetaAprendizaje,
  aprender,
  aprenderDeTablilla,
  azar,
  crearCuerpoCavernicola,
  crearMetaGenoma,
  crearRed,
  crearVocablo,
  entre,
  heredarCuerpo,
  heredarMeta,
  heredarOpiniones,
  heredarRed,
  heredarVocablo,
  pensar,
  tope,
} from './brain';
import {
  actualizarEnergiaYCircuitos,
  actualizarTermodinamica,
  clasificarEtapaObservada,
} from './physics';
import {
  ACCIONES,
  Accion,
  alturaTerreno,
  BIOMAS,
  biomaDe,
  Clima,
  Cosa,
  crearMaterial,
  Criatura,
  CUEVA_POS,
  esAgua,
  esAnimal,
  esFijo,
  Estacion,
  EventoMundo,
  FenomenoObservado,
  MejorGenoma,
  MemoriaInscrita,
  MuestraEvolucion,
  MundoGuardado,
  PropiedadesMaterial,
  reiniciarTipos,
  REPARTO_INICIAL,
  ResumenMundo,
  RetoTemplo,
  rioX,
  SenalEmitida,
  TEMPLO_POS,
  TipoCompuerta,
  TipoEvento,
  TIPOS,
  VERBO_ACCION,
} from './types';

export { ACCIONES, BIOMAS, TIPOS, biomaDe, TEMPLO_POS, CUEVA_POS, alturaTerreno, rioX, pensar };

const MIN_POBLACION = 6;
const MAX_EVENTOS = 320;
const RADIO_PERCEPCION = 14.0;
const ESTACIONES: Estacion[] = ['primavera', 'verano', 'otono', 'invierno'];
const COMPUERTAS: TipoCompuerta[] = ['AND', 'OR', 'NOT', 'MEM'];

const rasgos = (t: PropiedadesMaterial, esNada: boolean): number[] => [
  t.color[0],
  t.color[1],
  t.color[2],
  t.dureza,
  t.peso,
  t.filo,
  t.calor,
  t.fibra,
  t.arde,
  t.olor,
  t.animal ? 1 : 0,
  esNada ? 1 : 0,
];

function nuevoReto(aciertos = 0, intentos = 0): RetoTemplo {
  const reglas = [
    () => {
      const a = Math.floor(azar() * 3);
      const b = (a + 1 + Math.floor(azar() * 2)) % 3;
      return { seq: [a, b, a] as [number, number, number], resp: b, nombre: 'Alternancia A·B·A → B' };
    },
    () => {
      const a = Math.floor(azar() * 3);
      return { seq: [a, (a + 1) % 3, (a + 2) % 3] as [number, number, number], resp: a, nombre: 'Ciclo 0·1·2 → 0' };
    },
    () => {
      const a = Math.floor(azar() * 3);
      return { seq: [a, a, (a + 1) % 3] as [number, number, number], resp: (a + 1) % 3, nombre: 'Paridad A·A·B → B' };
    },
  ];
  const r = reglas[Math.floor(azar() * reglas.length)]();
  return { secuencia: r.seq, respuesta: r.resp, nombreRegla: r.nombre, aciertos, intentos, cambiaEn: 60 };
}

export class Mundo {
  t = 0;
  id = 1;
  estacion: Estacion = 'primavera';
  clima: Clima = 'despejado';
  private proxClima = 32;
  eventos: EventoMundo[] = [];
  cosas: Cosa[] = [];
  seres: Criatura[] = [];
  senales: SenalEmitida[] = [];
  fenomenos: Record<string, FenomenoObservado> = {};
  vidas: number[] = [];
  muertes = 0;
  genMax = 1;
  nombres = 0;
  tempMaxHistorica = 22;
  mejor: MejorGenoma | null = null;
  creados: Record<string, PropiedadesMaterial> = {};
  historia: MuestraEvolucion[] = [];
  porVolver: Array<{ cuando: number; tipo: string; b: number }> = [];
  templo: RetoTemplo = nuevoReto();
  senalesTotales = 0;
  intercambiosTotales = 0;
  conflictosTotales = 0;
  maxPobAdaptativo = 24;
  torqueTotal = 0;
  voltajeTotal = 0;
  bitsActivos = 0;
  enlacesLogicos = 0;
  private proxMuestra = 15;
  private proxLinaje = 1;
  private proxPropagacion = 5;

  constructor(guardado?: Partial<MundoGuardado> | null) {
    reiniciarTipos(guardado?.creados);
    if (guardado) {
      this.t = guardado.t ?? 0;
      this.estacion = guardado.estacion ?? 'primavera';
      this.clima = guardado.clima ?? 'despejado';
      this.fenomenos = guardado.fenomenos ?? {};
      this.vidas = guardado.vidas ?? [];
      this.muertes = guardado.muertes ?? 0;
      this.genMax = guardado.genMax ?? 1;
      this.nombres = guardado.nombres ?? 0;
      this.tempMaxHistorica = guardado.tempMaxHistorica ?? 22;
      this.mejor = guardado.mejor ?? null;
      this.creados = guardado.creados ?? {};
      this.historia = guardado.historia ?? [];
      this.senalesTotales = guardado.senalesTotales ?? 0;
      this.intercambiosTotales = guardado.intercambiosTotales ?? 0;
      this.conflictosTotales = guardado.conflictosTotales ?? 0;
      this.templo.aciertos = guardado.temploAciertos ?? 0;
      this.templo.intentos = guardado.temploIntentos ?? 0;
      this.proxMuestra = this.t + 15;
    }

    if (guardado?.cosas?.length && guardado?.criaturas?.length) {
      this.cosas = guardado.cosas;
      this.seres = guardado.criaturas;
      let maxId = 1;
      for (const c of this.cosas) if (c.id > maxId) maxId = c.id;
      for (const s of this.seres) {
        if (s.id > maxId) maxId = s.id;
        if (!s.cuerpo) s.cuerpo = crearCuerpoCavernicola();
        if (!s.opinionOrigen) s.opinionOrigen = {};
        if (!s.vocablo) s.vocablo = crearVocablo();
        if (!s.meta) s.meta = crearMetaGenoma();
      }
      this.id = maxId + 1;
      this.asegurarTemplo();
      return;
    }

    for (const [tipo, n, b] of REPARTO_INICIAL) {
      for (let i = 0; i < n; i++) this.poner(tipo, b);
    }
    this.asegurarTemplo();

    // Generación 1: cavernícolas feos, encorvados, peludos, explorando el mundo desde cero
    for (let i = 0; i < 14; i++) {
      const usarMejor = Boolean(this.mejor && i < 8);
      const bx = i < 6 ? entre(-11, 11) : i < 11 ? entre(-12, 14) : entre(17, 30);
      const bz = entre(-12, 12);
      this.nacer(usarMejor ? this.mejor : null, bx, bz);
    }
  }

  private asegurarTemplo() {
    const offsets: Array<[string, number, number]> = [
      ['pilar_a', TEMPLO_POS.x - 3.6, TEMPLO_POS.z - 2.2],
      ['pilar_b', TEMPLO_POS.x, TEMPLO_POS.z + 3.2],
      ['pilar_c', TEMPLO_POS.x + 3.6, TEMPLO_POS.z - 2.2],
    ];
    for (const [tipo, x, z] of offsets) {
      if (!this.cosas.some((c) => c.tipo === tipo)) this.poner(tipo, null, x, z);
    }
  }

  guardar(incluirInstantanea = true): MundoGuardado {
    return {
      version: 4,
      t: this.t,
      estacion: this.estacion,
      clima: this.clima,
      fenomenos: this.fenomenos,
      vidas: this.vidas,
      muertes: this.muertes,
      genMax: this.genMax,
      nombres: this.nombres,
      tempMaxHistorica: this.tempMaxHistorica,
      mejor: this.mejor,
      creados: this.creados,
      historia: this.historia,
      senalesTotales: this.senalesTotales,
      intercambiosTotales: this.intercambiosTotales,
      conflictosTotales: this.conflictosTotales,
      temploAciertos: this.templo.aciertos,
      temploIntentos: this.templo.intentos,
      ...(incluirInstantanea ? { criaturas: this.seres, cosas: this.cosas } : {}),
    };
  }

  anotar(tipo: TipoEvento, texto: string, ser?: Criatura) {
    this.eventos.push({ t: this.t, tipo, texto, id: ser?.id });
    if (this.eventos.length > MAX_EVENTOS) this.eventos.splice(0, this.eventos.length - MAX_EVENTOS);
  }

  registrarFenomeno(clave: string, texto: string, ser?: Criatura, temp?: number) {
    if (this.fenomenos[clave]) return;
    this.fenomenos[clave] = {
      clave,
      texto,
      por: ser?.nombre ?? 'Física',
      gen: ser?.gen ?? this.genMax,
      t: this.t,
      temp,
    };
    if (ser) {
      ser.hallazgos++;
      ser.logro += 0.65;
      // Refuerzo intrínseco inmediato por sorpresa física real (sin guion)
      if (ser.prev) {
        const err = aprender(ser.red, ser.prev.x, ser.prev.k, 0.85, ser.meta.tasa, ser.meta.nhActivas);
        ser.errorMedio = ser.errorMedio * 0.9 + err * 0.1;
      }
      this.emitirSenal(ser, 'hallazgo', texto);
    }
    this.anotar('fisica', `Fenómeno físico: ${texto}${temp ? ` (${Math.round(temp)} °C)` : ''}`, ser);
  }

  poner(tipo: string, b: number | null | undefined, x?: number, z?: number, extra?: Partial<Cosa>): Cosa {
    const B = BIOMAS[b ?? 1];
    let px = x ?? entre(B.x0 + 1.5, B.x1 - 1.5);
    let pz = z ?? entre(-22, 22);
    if (x === undefined) {
      let intentos = 0;
      while (intentos < 6 && (esAgua(px, pz) || Math.hypot(px - TEMPLO_POS.x, pz - TEMPLO_POS.z) < 5.5)) {
        px = entre(B.x0 + 1.5, B.x1 - 1.5);
        pz = entre(-22, 22);
        intentos++;
      }
      // Arena naturalmente junto al río
      if (tipo === 'arena') px = rioX(pz) + (azar() < 0.5 ? -3.1 : 3.1);
    }
    const esCalor = tipo === 'fuego' || tipo === 'horno';
    const c: Cosa = {
      id: this.id++,
      tipo,
      x: tope(px, -43.5, 43.5),
      z: tope(pz, -23.5, 23.5),
      casa: b,
      vida: 1,
      dir: entre(0, Math.PI * 2),
      dura: esCalor ? 90 : 0,
      temp: extra?.temp ?? (tipo === 'horno' ? 350 : tipo === 'fuego' ? 320 : 18),
      combustible: extra?.combustible ?? (esCalor ? 95 : 0),
      aislamiento: extra?.aislamiento ?? (tipo === 'horno' ? 0.92 : TIPOS[tipo]?.aislamiento ?? 0.2),
      torque: extra?.torque ?? 0,
      voltaje: extra?.voltaje ?? 0,
      bit: extra?.bit ?? 0,
      compuerta: extra?.compuerta,
      conexiones: extra?.conexiones ?? [],
      memorias: extra?.memorias,
      opiniones: extra?.opiniones,
      nivel: extra?.nivel ?? (tipo === 'refugio' ? 1 : 0),
      progreso: extra?.progreso ?? 0,
      nutrientes: extra?.nutrientes ?? (tipo === 'tierra' || tipo === 'cultivo' ? entre(0.65, 1.0) : undefined),
      humedad: extra?.humedad ?? (tipo === 'tierra' || tipo === 'cultivo' ? 0.65 : undefined),
      plantaTipo: extra?.plantaTipo,
      creador: extra?.creador,
      domesticado: extra?.domesticado,
      duenoId: extra?.duenoId,
    };
    this.cosas.push(c);
    return c;
  }

  quitar(c: Cosa) {
    const i = this.cosas.indexOf(c);
    if (i < 0) return;
    this.cosas.splice(i, 1);
    if (
      c.casa !== undefined &&
      c.casa !== null &&
      !TIPOS[c.tipo]?.estructura &&
      c.tipo !== 'cultivo' &&
      c.tipo !== 'fuego'
    ) {
      this.porVolver.push({ cuando: this.t + entre(16, 36), tipo: c.tipo, b: c.casa });
    }
  }

  emitirSenal(s: Criatura, categoria: 'peligro' | 'comida' | 'hallazgo' | 'templo', textoCorto?: string) {
    if (s.esperaSenal > 0) return;
    s.esperaSenal = 4.2;
    this.senalesTotales++;
    const simb = s.vocablo[categoria];
    s.senalActiva = { hue: simb.hue, tiempo: 2.2, cat: categoria };
    this.senales.push({
      id: this.id++,
      emisorId: s.id,
      emisorNombre: s.nombre,
      categoria,
      hue: simb.hue,
      freq: simb.freq,
      x: s.x,
      z: s.z,
      t: this.t,
      vida: 0,
      maxVida: 3.0,
    });
    if (this.senales.length > 26) this.senales.shift();
    if (textoCorto) this.anotar('senal', `${s.nombre} señala [${categoria}]: ${textoCorto}`, s);
  }

  nacer(padre: Criatura | MejorGenoma | null, x?: number, z?: number): Criatura {
    const n = ++this.nombres;
    const cult = padre?.opinion ? heredarOpiniones(padre.opinion) : { opinion: {}, origen: {} };
    const pSer = padre as Criatura | null;
    const presionCog = padre
      ? ((padre.meta.nhActivas - 12) / 9) +
        (pSer?.tablillasLeidas ?? 0) * 0.28 +
        (pSer?.aciertosTemplo ?? 0) * 0.22 +
        (pSer?.circuitosCreados ?? 0) * 0.3 +
        Math.min(1, (pSer?.hallazgos ?? 0) * 0.14)
      : 0;
    const tieneRopaOCasa = Boolean(
      pSer?.tieneRopa ||
        this.cosas.some(
          (o) =>
            (o.tipo === 'refugio' ||
              o.tipo === 'horno' ||
              o.tipo === 'cultivo' ||
              o.tipo === 'tablilla' ||
              o.tipo === 'generador' ||
              o.tipo === 'nodo_logico' ||
              o.tipo === 'fuego') &&
            Math.hypot(o.x - (x ?? 0), o.z - (z ?? 0)) < 14,
        ),
    );
    const s: Criatura = {
      id: this.id++,
      nombre: 'H' + n,
      gen: padre ? padre.gen + 1 : 1,
      linaje: padre ? padre.linaje : this.proxLinaje++,
      x: tope(x ?? entre(-10, 10), -43, 43),
      z: tope(z ?? entre(-12, 12), -22, 22),
      dir: entre(0, Math.PI * 2),
      red: padre ? heredarRed(padre.red) : crearRed(),
      meta: padre ? heredarMeta(padre.meta) : crearMetaGenoma(),
      cuerpo: padre ? heredarCuerpo(padre.cuerpo, presionCog, tieneRopaOCasa) : crearCuerpoCavernicola(),
      vocablo: padre ? heredarVocablo(padre.vocablo) : crearVocablo(),
      hambre: 0.26,
      frio: 0,
      salud: 1,
      edad: 0,
      mano: null,
      tieneRopa: false,
      montura: null,
      plan: null,
      prev: null,
      memoria: [],
      veces: {},
      opinion: cult.opinion,
      opinionOrigen: cult.origen,
      hijos: 0,
      hallazgos: 0,
      aciertosTemplo: 0,
      haciendo: 'mirando alrededor',
      logro: 0,
      espera: 6,
      esperaSocial: 2,
      esperaSenal: 0,
      errorMedio: 0.25,
      tablillasLeidas: 0,
      circuitosCreados: 0,
    };
    this.genMax = Math.max(this.genMax, s.gen);
    this.seres.push(s);
    this.anotar('nace', `Nace ${s.nombre} (gen ${s.gen}, postura ${Math.round(s.cuerpo.postura * 100)}%)`, s);
    return s;
  }

  percibir(s: Criatura): Array<Cosa | null> {
    const cerca: Record<string, { c: Cosa; d: number }> = {};
    for (const c of this.cosas) {
      const d = Math.hypot(c.x - s.x, c.z - s.z);
      if (d < RADIO_PERCEPCION && (!cerca[c.tipo] || d < cerca[c.tipo].d)) cerca[c.tipo] = { c, d };
    }
    return [null, ...Object.values(cerca).map((o) => o.c)];
  }

  entrada(s: Criatura, c: Cosa | null): number[] {
    const tipoObj = c ? TIPOS[c.tipo] ?? TIPOS.nada : TIPOS.nada;
    const tipoMano = s.mano ? TIPOS[s.mano] ?? TIPOS.nada : TIPOS.nada;
    const peligro = this.cosas.some((o) => o.tipo === 'lobo' && Math.hypot(o.x - s.x, o.z - s.z) < 6.5) ? 1 : 0;

    let senPeligro = 0;
    let senComida = 0;
    for (const sen of this.senales) {
      if (sen.emisorId === s.id) continue;
      const d = Math.hypot(sen.x - s.x, sen.z - s.z);
      const alcance = this.voltajeTotal > 0.5 ? 50 : 16;
      if (d < alcance) {
        const peso = (1 - d / alcance) * s.meta.confianzaSocial;
        if (sen.categoria === 'peligro') senPeligro = Math.max(senPeligro, peso);
        else senComida = Math.max(senComida, peso);
      }
    }

    const cercaRefugio = this.cosas.some((o) => o.tipo === 'refugio' && Math.hypot(o.x - s.x, o.z - s.z) < 5) ? 1 : 0;
    const cercaHorno = this.cosas.some((o) => o.tipo === 'horno' && Math.hypot(o.x - s.x, o.z - s.z) < 6) ? 1 : 0;
    const cercaOtro = this.seres.some((o) => o.id !== s.id && Math.hypot(o.x - s.x, o.z - s.z) < 5) ? 1 : 0;
    const enTemplo = Math.hypot(s.x - TEMPLO_POS.x, s.z - TEMPLO_POS.z) < TEMPLO_POS.radio + 4;
    const idxEst = ESTACIONES.indexOf(this.estacion) / 3;
    const aguaCerca = esAgua(s.x, s.z) || Math.abs(s.x - rioX(s.z)) < 4 ? 1 : 0;
    const tempNorm = c ? tope(c.temp / 1400, 0, 1) : 0;
    const voltNorm = c ? tope(c.voltaje ?? 0, 0, 1) : 0;

    return [
      ...rasgos(tipoObj, !c),
      ...rasgos(tipoMano, !s.mano),
      s.hambre,
      s.frio,
      1 - s.salud,
      peligro,
      senPeligro,
      senComida,
      cercaRefugio,
      cercaHorno,
      cercaOtro,
      enTemplo ? (this.templo.secuencia[0] + 1) / 3 : 0,
      enTemplo ? (this.templo.secuencia[1] + 1) / 3 : 0,
      enTemplo ? (this.templo.secuencia[2] + 1) / 3 : 0,
      idxEst,
      aguaCerca,
      tempNorm,
      voltNorm,
    ];
  }

  posible(s: Criatura, c: Cosa | null, a: Accion): boolean {
    const t = c?.tipo;
    const M = s.mano ? TIPOS[s.mano] : null;
    switch (a) {
      case 'comer':
        return c ? !esFijo(t!) : Boolean(s.mano);
      case 'recoger':
        return Boolean(c) && !esFijo(t!);
      case 'golpear':
        return Boolean(c) && t !== 'fuego' && t !== 'tierra' && t !== 'cultivo' && t !== 'pozo';
      case 'frotar':
        return Boolean(c) && Boolean(s.mano) && !esAnimal(t!) && t !== 'cultivo';
      case 'unir':
        return Boolean(c) && Boolean(s.mano) && !esAnimal(t!);
      case 'quedarse':
      case 'alejarse':
        return Boolean(c);
      case 'explorar':
      case 'cavar':
        return !c;
      case 'sembrar':
        return Boolean(c && (c.tipo === 'tierra' || c.tipo === 'cultivo'));
      case 'regar':
        return Boolean(c && c.tipo === 'cultivo');
      case 'apilar':
        return Boolean(c && (c.tipo === 'fuego' || c.tipo === 'piedra' || c.tipo === 'rama' || c.tipo === 'refugio' || c.tipo === 'horno'));
      case 'tejer':
        return Boolean(s.mano === 'liana' || s.mano === 'piel_animal' || (c && (c.tipo === 'liana' || c.tipo === 'piel_animal')));
      case 'domesticar':
        return Boolean(c && TIPOS[c.tipo]?.domesticable && !c.domesticado);
      case 'montar':
        return Boolean(c && c.domesticado && !s.montura);
      case 'escribir':
        return s.memoria.length > 4 && Boolean(c && (c.tipo === 'piedra' || c.tipo === 'ceramica' || c.tipo === 'arcilla' || c.tipo === 'tablilla'));
      case 'leer':
        return Boolean(c && c.tipo === 'tablilla');
      case 'intercambiar':
      case 'ensenar':
        return !c && this.seres.some((o) => o.id !== s.id && Math.hypot(o.x - s.x, o.z - s.z) < 6);
      case 'curar':
        return s.mano === 'hierba_med' || Boolean(c && c.tipo === 'hierba_med');
      case 'cablear':
        // Solo posible físicamente si posee o tiene cerca un material conductor real (cobre, cristal, hierro, acero, bobina)
        return Boolean(M && M.conductividad >= 0.5) || Boolean(c && (TIPOS[c.tipo]?.conductividad ?? 0) >= 0.5);
      case 'programar':
        // Solo posible físicamente si existe un nodo lógico energizado cerca o muy alta capacidad neuronal
        return this.cosas.some((o) => o.tipo === 'nodo_logico' && (o.voltaje ?? 0) > 0.15 && Math.hypot(o.x - s.x, o.z - s.z) < 8) || s.meta.nhActivas >= 20;
      default:
        return false;
    }
  }

  decidir(s: Criatura) {
    const op: Array<{ c: Cosa | null; a: Accion; k: number; x: number[]; clave: string; v: number }> = [];
    let mejorQ = -1e9;

    for (const c of this.percibir(s)) {
      const x = this.entrada(s, c);
      const { q } = pensar(s.red, x, s.meta.nhActivas);
      for (let k = 0; k < ACCIONES.length; k++) {
        const a = ACCIONES[k];
        if (!this.posible(s, c, a)) continue;
        const clave = `${a}|${c?.tipo ?? ''}|${s.mano ?? ''}`;
        // Curiosidad intrínseca muy alta (recompensa por probar físicas/combinaciones nuevas)
        const curiosidad = (0.48 + s.meta.curio * 0.45) / Math.sqrt(1 + (s.veces[clave] ?? 0));
        let sesgo = 0;
        if (a === 'comer') {
          const tc = c ? c.tipo : s.mano;
          if (tc && s.opinion[tc]) sesgo = s.opinion[tc] * (s.opinionOrigen[tc] === 'propia' ? 0.15 : s.meta.confianzaSocial * 0.24);
        }
        if (q[k] > mejorQ) mejorQ = q[k];
        op.push({ c, a, k, x, clave, v: q[k] + curiosidad + sesgo });
      }
    }
    if (op.length === 0) return;

    if (s.prev) {
      const metaQ = tope(s.logro + s.meta.gamma * (mejorQ > -1e8 ? mejorQ : 0), -2.2, 2.2);
      this.recordar(s, s.prev.x, s.prev.k, metaQ);
      s.logro = 0;
    }

    const e = azar() < s.meta.curio ? op[Math.floor(azar() * op.length)] : op.reduce((m, o) => (o.v > m.v ? o : m));
    s.veces[e.clave] = (s.veces[e.clave] ?? 0) + 1;
    s.prev = { x: e.x, k: e.k };
    s.plan = { ...e, paso: 0 };

    const nombreObj = e.c ? TIPOS[e.c.tipo]?.nombre ?? e.c.tipo : e.a === 'comer' && s.mano ? TIPOS[s.mano]?.nombre ?? s.mano : '';
    s.haciendo = `${VERBO_ACCION[e.a]}${nombreObj ? ' ' + nombreObj : ''}`;
    if (e.a === 'explorar') {
      s.plan.x2 = tope(s.x + entre(-14, 14), -43, 43);
      s.plan.z2 = tope(s.z + entre(-14, 14), -22, 22);
    }
  }

  recordar(s: Criatura, x: number[], k: number, metaQ: number) {
    const td = aprender(s.red, x, k, metaQ, s.meta.tasa, s.meta.nhActivas);
    s.errorMedio = ajustarMetaAprendizaje(s.meta, td, s.errorMedio);
    s.memoria.push({ x, k, metaQ });
    if (s.memoria.length > s.meta.memoriaCap) s.memoria.shift();
    const reps = Math.min(3, s.memoria.length);
    for (let i = 0; i < reps; i++) {
      const m = s.memoria[Math.floor(azar() * s.memoria.length)];
      aprender(s.red, m.x, m.k, m.metaQ, s.meta.tasa * 0.5, s.meta.nhActivas);
    }
  }

  private probarTemplo(s: Criatura, pilar: Cosa) {
    const idx = TIPOS[pilar.tipo]?.pilarIdx;
    if (idx === undefined) return;
    this.templo.intentos++;
    // Si existe una red lógica energizada cerca, ayuda físicamente al razonamiento lógico
    const ayudaCircuito = this.bitsActivos >= 2 ? 0.25 : 0;
    if (idx === this.templo.respuesta || (ayudaCircuito > 0 && azar() < ayudaCircuito)) {
      this.templo.aciertos++;
      s.aciertosTemplo++;
      s.salud = Math.min(1, s.salud + 0.2);
      s.frio = Math.max(0, s.frio - 0.25);
      s.logro += 1.0;
      this.anotar('templo', `${s.nombre} resuelve [${this.templo.nombreRegla}] en el Templo`, s);
      this.emitirSenal(s, 'templo', 'patrón resuelto');
      this.templo = nuevoReto(this.templo.aciertos, this.templo.intentos);
    } else {
      s.salud -= 0.06;
      s.logro -= 0.35;
      s.causa = 'prueba del Templo';
    }
  }

  ejecutar(s: Criatura, plan: NonNullable<Criatura['plan']>) {
    const { a, c } = plan;
    if (c && !this.cosas.includes(c)) return;
    const M = s.mano ? TIPOS[s.mano] : null;

    switch (a) {
      case 'comer': {
        const tipo = c ? c.tipo : s.mano;
        if (!tipo) return;
        const t = TIPOS[tipo];
        if (c) this.quitar(c);
        else s.mano = null;
        const antes = s.hambre;
        s.hambre = Math.max(0, s.hambre - t.nutre);
        s.salud = Math.min(1, s.salud + t.cura * 0.5 - t.veneno - (t.dureza > 0.3 ? 0.07 : 0));
        const gana = (antes - s.hambre) * 1.8 - t.veneno * 2.4 - (t.dureza > 0.3 ? 0.28 : 0) - (t.nutre ? 0 : 0.06);
        s.logro += gana;
        if (t.veneno > 0.1) {
          s.causa = `veneno (${t.nombre})`;
          this.emitirSenal(s, 'peligro', t.nombre);
        } else if (t.nutre > 0.35) {
          this.emitirSenal(s, 'comida', t.nombre);
        }
        const sabe = gana > 0.06 ? 1 : gana < -0.06 ? -1 : 0;
        if (sabe && (s.opinion[tipo] !== sabe || s.opinionOrigen[tipo] !== 'propia')) {
          s.opinion[tipo] = sabe;
          s.opinionOrigen[tipo] = 'propia';
          this.anotar('aprende', `${s.nombre} aprende: ${t.nombre} ${sabe > 0 ? 'nutre' : 'daña'}`, s);
        }
        break;
      }

      case 'recoger': {
        if (!c) return;
        if (s.mano) this.poner(s.mano, null, s.x + entre(-0.8, 0.8), s.z + entre(-0.8, 0.8));
        s.mano = c.tipo;
        this.quitar(c);
        break;
      }

      case 'golpear': {
        if (!c) return;
        const t = TIPOS[c.tipo];
        if (t.pilarIdx !== undefined) {
          this.probarTemplo(s, c);
          return;
        }
        const fuerza = 0.16 + (M ? M.peso * M.dureza * 0.95 : 0);
        const filo = M?.filo ?? 0;
        if (t.animal) {
          c.vida -= 0.16 + filo * 0.78 + (M ? M.peso * 0.44 : 0);
          if (c.tipo === 'lobo' && azar() < 0.45) {
            s.salud -= 0.12;
            s.logro -= 0.25;
            s.causa = 'un lobo';
            this.emitirSenal(s, 'peligro', 'lobo');
          }
          if (c.vida <= 0) {
            this.quitar(c);
            this.poner('carne', null, c.x, c.z);
            this.poner('piel_animal', null, c.x + entre(-0.7, 0.7), c.z + entre(-0.7, 0.7));
            s.logro += 0.34;
            this.anotar('hace', `${s.nombre} caza un ${t.nombre}`, s);
          }
        } else if (c.tipo === 'nuez' && fuerza > 0.34) {
          this.quitar(c);
          this.poner('semilla', null, c.x, c.z);
          s.logro += 0.2;
        } else if (c.tipo === 'piedra' && fuerza > 0.42 && azar() < 0.65) {
          this.quitar(c);
          this.poner('lasca', null, c.x, c.z);
          s.logro += 0.2;
          this.registrarFenomeno('lasca', 'fractura de piedra produce filo', s);
        } else if (c.tipo === 'arbusto' && azar() < 0.35 + filo * 0.5) {
          const cae = azar() < 0.55 ? 'rama' : azar() < 0.8 ? 'baya_roja' : 'nuez';
          this.poner(cae, null, c.x + entre(-1.8, 1.8), c.z + entre(-1.8, 1.8));
          s.logro += 0.1;
        }
        break;
      }

      case 'frotar': {
        if (!c || !M) return;
        if (TIPOS[c.tipo]?.pilarIdx !== undefined) {
          this.probarTemplo(s, c);
          return;
        }
        const t = TIPOS[c.tipo];
        // Fricción real: requiere material inflamable + dureza/fricción
        if (t.arde > 0.55 && (M.arde > 0.55 || M.dureza > 0.6) && azar() < 0.38) {
          this.quitar(c);
          s.mano = null;
          this.poner('fuego', null, s.x + Math.sin(s.dir) * 1.1, s.z + Math.cos(s.dir) * 1.1, { temp: 380, combustible: 85 });
          s.logro += 0.36 + s.frio * 0.65;
          this.registrarFenomeno('fuego', 'ignición por fricción', s, 380);
        }
        break;
      }

      case 'unir': {
        if (!c || !M || !s.mano) return;
        const manoTipo = s.mano;
        const t = TIPOS[c.tipo];
        // Alimentar fuego u horno con combustible o colocar material junto al fuego para cocinar/fundir
        if (c.tipo === 'fuego' || c.tipo === 'horno') {
          if (M.arde > 0.5) {
            c.combustible = (c.combustible ?? 0) + (manoTipo === 'carbon' ? 110 : 55);
            s.mano = null;
            s.logro += 0.2 + (c.tipo === 'horno' ? 0.25 : 0);
            this.anotar('hace', `${s.nombre} alimenta ${t.nombre} con ${M.nombre}`, s);
          } else {
            // Deposita el mineral/arcilla/arena/carne junto al horno/fuego para que la termodinámica actúe
            this.poner(manoTipo, null, c.x + entre(-1.2, 1.2), c.z + entre(-1.2, 1.2), { temp: c.temp * 0.3 });
            s.mano = null;
            s.logro += 0.16;
          }
          return;
        }
        // Bobina conductora real: unir cobre/cristal con hierro/piedra/cobre
        if (
          (manoTipo === 'cobre' || c.tipo === 'cobre' || manoTipo === 'cristal' || c.tipo === 'cristal') &&
          (manoTipo === 'hierro' || c.tipo === 'hierro' || manoTipo === 'acero' || c.tipo === 'acero')
        ) {
          this.quitar(c);
          s.mano = 'bobina';
          s.logro += 0.36;
          this.registrarFenomeno('bobina', 'enrollamiento de bobina conductora', s);
          return;
        }
        // Rueda / rotor mecánico: unir rama con piedra/hierro/acero cerca del río o en zona alta
        if (
          (manoTipo === 'rama' || c.tipo === 'rama') &&
          (M.dureza > 0.7 || t.dureza > 0.7) &&
          !this.cosas.some((o) => o.tipo === 'rotor' && Math.hypot(o.x - c.x, o.z - c.z) < 5)
        ) {
          if (Math.abs(c.x - rioX(c.z)) < 5.5 || azar() < 0.25) {
            this.quitar(c);
            s.mano = null;
            this.poner('rotor', null, c.x, c.z, { creador: s.nombre });
            s.logro += 0.35;
            this.registrarFenomeno('rotor', 'acoplamiento de rotor mecánico', s);
            return;
          }
        }
        // Generador por inducción: unir bobina con rotor
        if ((manoTipo === 'bobina' || M.conductividad >= 0.8) && c.tipo === 'rotor') {
          s.mano = null;
          this.poner('generador', null, c.x + 1.4, c.z, { creador: s.nombre });
          s.logro += 0.45;
          this.registrarFenomeno('generador', 'acoplamiento rotor + bobina (inducción Faraday)', s);
          return;
        }
        // Herramienta compuesta general (sin recetas mágicas)
        if (!esFijo(c.tipo) && !manoTipo.includes('+') && !c.tipo.includes('+') && M.peso + t.peso < 1.65) {
          const [ka, kb] = [manoTipo, c.tipo].sort();
          const A = TIPOS[ka];
          const B = TIPOS[kb];
          const k = `${ka}+${kb}`;
          if (!TIPOS[k]) {
            TIPOS[k] = this.creados[k] = crearMaterial(`unión ${A.nombre}/${B.nombre}`, {
              color: [(A.color[0] + B.color[0]) * 0.5, (A.color[1] + B.color[1]) * 0.5, (A.color[2] + B.color[2]) * 0.5],
              dureza: Math.min(1, Math.max(A.dureza, B.dureza) + 0.06),
              peso: Math.min(1, A.peso + B.peso * 0.65),
              filo: Math.min(1, Math.max(A.filo, B.filo) + 0.08),
              calor: Math.max(A.calor, B.calor),
              fibra: Math.max(A.fibra, B.fibra),
              conductividad: Math.max(A.conductividad, B.conductividad),
              transparencia: Math.max(A.transparencia, B.transparencia),
              aislamiento: Math.max(A.aislamiento, B.aislamiento),
              arde: Math.max(A.arde, B.arde),
              olor: Math.max(A.olor, B.olor),
              compuesto: true,
              partes: [ka, kb],
            });
          }
          this.quitar(c);
          s.mano = k;
          s.logro += 0.18;
          this.anotar('hace', `${s.nombre} fabrica ${TIPOS[k].nombre}`, s);
        }
        break;
      }

      case 'apilar': {
        if (!c) return;
        // FÍSICA CLAVE: apilar piedra/arcilla/cerámica sobre un fuego abierto crea un recinto aislado (HORNO)
        if (c.tipo === 'fuego' && (s.mano === 'piedra' || s.mano === 'arcilla' || s.mano === 'ceramica' || s.mano === null)) {
          const tempPrev = c.temp;
          const combPrev = c.combustible ?? 80;
          this.quitar(c);
          this.poner('horno', null, c.x, c.z, { temp: Math.max(420, tempPrev), combustible: combPrev + 60, aislamiento: 0.92, creador: s.nombre });
          s.mano = null;
          s.logro += 0.42;
          this.registrarFenomeno('horno', 'aislamiento de fuego con piedra (horno térmico)', s, Math.max(420, tempPrev));
        } else if (c.tipo === 'horno') {
          c.combustible = (c.combustible ?? 0) + 50;
          c.aislamiento = Math.min(0.98, (c.aislamiento ?? 0.92) + 0.02);
          s.logro += 0.15;
        } else if (c.tipo === 'rama' || c.tipo === 'refugio') {
          if (c.tipo === 'refugio') {
            c.nivel = Math.min(3, (c.nivel ?? 1) + 1);
            s.logro += 0.25 + s.frio * 0.3;
          } else {
            this.quitar(c);
            this.poner('refugio', null, c.x, c.z, { nivel: 1, creador: s.nombre });
            s.logro += 0.32 + s.frio * 0.45;
            this.registrarFenomeno('refugio', 'apilamiento estructural de refugio', s);
          }
        } else if (c.tipo === 'piedra') {
          this.poner('muro', null, c.x, c.z, { creador: s.nombre });
          this.quitar(c);
          s.logro += 0.2;
        }
        break;
      }

      case 'cavar': {
        if (esAgua(s.x, s.z)) return;
        const r = azar();
        if (r < 0.22 && !this.cosas.some((o) => o.tipo === 'pozo' && Math.hypot(o.x - s.x, o.z - s.z) < 6)) {
          this.poner('pozo', null, s.x, s.z);
          s.logro += 0.2;
        } else if (r < 0.46) {
          this.poner('arcilla', null, s.x, s.z);
        } else if (r < 0.68) {
          this.poner(biomaDe(s.x) === 0 ? 'mineral_hierro' : 'mineral_cobre', null, s.x, s.z);
        } else if (r < 0.84) {
          this.poner('arena', null, s.x, s.z);
        } else {
          this.poner('tierra', null, s.x, s.z, { nutrientes: 0.9, humedad: 0.55 });
        }
        s.logro += 0.14;
        break;
      }

      case 'sembrar': {
        if (!c) return;
        const plantaTipo = s.mano === 'fruto_azul' ? 'fruto_azul' : s.mano === 'baya_roja' ? 'baya_roja' : 'nuez';
        if (c.tipo === 'tierra') {
          c.tipo = 'cultivo';
          c.progreso = 0.12;
          c.nivel = 0;
          c.plantaTipo = plantaTipo;
          c.creador = s.nombre;
          s.logro += 0.3;
          this.registrarFenomeno('cultivo', 'germinación intencional en suelo fértil', s);
        } else {
          c.nutrientes = Math.min(1, (c.nutrientes ?? 0.5) + 0.25);
          s.logro += 0.12;
        }
        break;
      }

      case 'regar': {
        if (!c || c.tipo !== 'cultivo') return;
        c.humedad = 1;
        c.nutrientes = Math.min(1, (c.nutrientes ?? 0.5) + 0.1);
        c.progreso = Math.min(1, (c.progreso ?? 0) + 0.16);
        s.logro += 0.2;
        break;
      }

      case 'tejer': {
        s.mano = 'ropa';
        s.tieneRopa = true;
        s.logro += 0.28 + s.frio * 0.35;
        this.registrarFenomeno('ropa', 'tejido aislante de fibras/piel', s);
        break;
      }

      case 'domesticar': {
        if (!c || !TIPOS[c.tipo]?.domesticable) return;
        c.domesticado = true;
        c.duenoId = s.id;
        s.logro += 0.34;
        this.registrarFenomeno('domesticacion', `vínculo doméstico con ${TIPOS[c.tipo].nombre}`, s);
        break;
      }

      case 'montar': {
        if (!c || !c.domesticado) return;
        s.montura = c.tipo === 'caballo' ? 'caballo' : 'cabra';
        s.logro += 0.28;
        break;
      }

      case 'escribir': {
        // Graba memorias REALES de la red neuronal en una tablilla persistente del mundo
        const mejores: MemoriaInscrita[] = [...s.memoria]
          .sort((a1, b1) => Math.abs(b1.metaQ) - Math.abs(a1.metaQ))
          .slice(0, 6);
        if (mejores.length === 0) return;
        this.poner('tablilla', null, s.x + entre(-0.7, 0.7), s.z + entre(-0.7, 0.7), {
          memorias: mejores,
          opiniones: { ...s.opinion },
          creador: s.nombre,
        });
        s.logro += 0.34;
        this.registrarFenomeno('escritura', 'registro externo de memoria en tablilla física', s);
        break;
      }

      case 'leer': {
        if (!c || c.tipo !== 'tablilla' || !c.memorias) return;
        aprenderDeTablilla(s.red, c.memorias, s.meta.tasa, s.meta.nhActivas);
        if (c.opiniones) {
          for (const [k, val] of Object.entries(c.opiniones)) {
            if (s.opinion[k] === undefined) {
              s.opinion[k] = val;
              s.opinionOrigen[k] = 'tablilla';
            }
          }
        }
        s.tablillasLeidas++;
        s.logro += 0.36;
        this.anotar('aprende', `${s.nombre} lee una tablilla de ${c.creador ?? 'ancestro'} y entrena su red`, s);
        break;
      }

      case 'intercambiar': {
        const otro = this.seres.find((o) => o.id !== s.id && Math.hypot(o.x - s.x, o.z - s.z) < 5.5);
        if (!otro || (!s.mano && !otro.mano)) return;
        const tmp = s.mano;
        s.mano = otro.mano;
        otro.mano = tmp;
        this.intercambiosTotales++;
        s.logro += 0.2;
        otro.logro += 0.2;
        break;
      }

      case 'ensenar': {
        const otro = this.seres.find((o) => o.id !== s.id && Math.hypot(o.x - s.x, o.z - s.z) < 5.5);
        if (!otro) return;
        const keys = Object.keys(s.opinion).filter((k) => otro.opinion[k] === undefined);
        if (keys.length > 0) {
          const k = keys[Math.floor(azar() * keys.length)];
          otro.opinion[k] = s.opinion[k];
          otro.opinionOrigen[k] = 'social';
          otro.vocablo.comida.hue = (otro.vocablo.comida.hue * 0.8 + s.vocablo.comida.hue * 0.2) % 1;
          this.intercambiosTotales++;
          s.logro += 0.16;
          otro.logro += 0.16;
        }
        break;
      }

      case 'curar': {
        s.salud = Math.min(1, s.salud + 0.36);
        if (s.mano === 'hierba_med') s.mano = null;
        s.logro += 0.24;
        break;
      }

      case 'cablear': {
        // Crea un nodo lógico booleano REAL y lo conecta físicamente a nodos vecinos
        const ya = this.cosas.find((o) => o.tipo === 'nodo_logico' && Math.hypot(o.x - s.x, o.z - s.z) < 2.5);
        if (ya) {
          const vec = this.cosas.find((o) => o.tipo === 'nodo_logico' && o.id !== ya.id && !(ya.conexiones ?? []).includes(o.id) && Math.hypot(o.x - ya.x, o.z - ya.z) < 11);
          if (vec) {
            ya.conexiones = [...(ya.conexiones ?? []), vec.id];
            s.logro += 0.38;
            this.anotar('circuito', `${s.nombre} cablea enlace lógico #${ya.id}↔#${vec.id}`, s);
          }
          return;
        }
        const compuerta = COMPUERTAS[Math.floor(azar() * COMPUERTAS.length)];
        const vecinos = this.cosas
          .filter((o) => o.tipo === 'nodo_logico' && Math.hypot(o.x - s.x, o.z - s.z) < 11)
          .slice(0, 2)
          .map((o) => o.id);
        this.poner('nodo_logico', null, s.x, s.z, { compuerta, conexiones: vecinos, creador: s.nombre });
        s.circuitosCreados++;
        s.logro += 0.38;
        this.registrarFenomeno('nodo_logico', `creación de compuerta lógica ${compuerta}`, s);
        break;
      }

      case 'programar': {
        s.meta.tasa = tope(s.meta.tasa + entre(-0.006, 0.01), 0.015, 0.11);
        s.meta.gamma = tope(s.meta.gamma + 0.012, 0.72, 0.96);
        s.meta.plasticidad = tope(s.meta.plasticidad + 0.02, 0.05, 0.5);
        if (s.meta.nhActivas < 22) s.meta.nhActivas += 1;
        s.logro += 0.42;
        this.registrarFenomeno('auto_mod', 'auto-modificación de hiperparámetros y arquitectura neuronal', s);
        break;
      }

      case 'quedarse': {
        if (c && TIPOS[c.tipo]?.pilarIdx !== undefined) this.probarTemplo(s, c);
        break;
      }
    }
  }

  morir(s: Criatura, causa: string) {
    const idx = this.seres.indexOf(s);
    if (idx < 0) return;
    this.seres.splice(idx, 1);
    this.muertes++;
    if (s.prev) this.recordar(s, s.prev.x, s.prev.k, -1.6);
    this.vidas.push(Math.round(s.edad));
    if (this.vidas.length > 260) this.vidas.shift();

    const nota = s.edad + s.hijos * 65 + s.hallazgos * 50 + s.aciertosTemplo * 70 + s.tablillasLeidas * 30 + s.circuitosCreados * 45;
    if (!this.mejor || nota >= this.mejor.nota * 0.88) {
      this.mejor = {
        red: s.red,
        meta: s.meta,
        cuerpo: { ...s.cuerpo },
        opinion: { ...s.opinion },
        vocablo: {
          peligro: { ...s.vocablo.peligro },
          comida: { ...s.vocablo.comida },
          hallazgo: { ...s.vocablo.hallazgo },
          templo: { ...s.vocablo.templo },
        },
        gen: s.gen,
        linaje: s.linaje,
        nota,
      };
    }
    this.anotar('muere', `${s.nombre} muere por ${causa} (${Math.round(s.edad)} s)`, s);
  }

  private actualizarClimaYEstacion() {
    const est = ESTACIONES[Math.floor(this.t / 70) % 4];
    if (est !== this.estacion) {
      this.estacion = est;
      this.anotar('clima', `Estación: ${est}`);
    }
    if (this.t >= this.proxClima) {
      this.proxClima = this.t + entre(30, 52);
      const r = azar();
      const nuevo: Clima =
        this.estacion === 'invierno'
          ? r < 0.45 ? 'nieve' : r < 0.65 ? 'tormenta' : 'despejado'
          : this.estacion === 'verano'
            ? r < 0.38 ? 'sequia' : r < 0.55 ? 'tormenta' : 'despejado'
            : r < 0.42 ? 'lluvia' : r < 0.55 ? 'tormenta' : 'despejado';
      if (nuevo !== this.clima) {
        this.clima = nuevo;
        this.anotar('clima', `Clima: ${nuevo}`);
      }
    }
  }

  paso(dt: number) {
    this.t += dt;
    const noche = (this.t % 120) > 80;
    this.actualizarClimaYEstacion();

    const baseTemp =
      this.estacion === 'invierno' ? 2 : this.estacion === 'verano' ? 28 : this.estacion === 'otono' ? 14 : 19;
    const tempAmb = noche ? baseTemp - 8 : baseTemp;
    const llueve = this.clima === 'lluvia' || this.clima === 'tormenta';

    // 1. Termodinámica y transiciones de fase reales con crédito causal al humanoide más cercano
    const cambiosFase = actualizarTermodinamica(this.cosas, dt, tempAmb, llueve);
    for (const cf of cambiosFase) {
      if (cf.temp && cf.temp > this.tempMaxHistorica) this.tempMaxHistorica = cf.temp;
      let autor: Criatura | undefined;
      if (cf.x !== undefined && cf.z !== undefined) {
        let mejorD = 8;
        for (const s of this.seres) {
          const d = Math.hypot(s.x - cf.x, s.z - cf.z);
          if (d < mejorD) {
            mejorD = d;
            autor = s;
          }
        }
      }
      if (autor) {
        autor.logro += 0.4;
        autor.hallazgos++;
        if (autor.prev) {
          aprender(autor.red, autor.prev.x, autor.prev.k, 0.55, autor.meta.tasa, autor.meta.nhActivas);
        }
      }
      this.registrarFenomeno(`fase_${cf.a}`, `${cf.de} → ${cf.a}`, autor, cf.temp);
    }
    for (const c of this.cosas) {
      if (c.temp > this.tempMaxHistorica) this.tempMaxHistorica = c.temp;
    }

    // 2. Mecánica, inducción electromagnética (Faraday) y red lógica booleana real
    const bitsAntes = this.bitsActivos;
    const ener = actualizarEnergiaYCircuitos(this.cosas, dt, this.clima === 'tormenta', llueve);
    this.torqueTotal = ener.torqueTotal;
    this.voltajeTotal = ener.voltajeTotal;
    this.bitsActivos = ener.bitsActivos;
    this.enlacesLogicos = ener.enlaces;
    if (this.bitsActivos > bitsAntes) {
      const nodoOn = this.cosas.find((c) => c.tipo === 'nodo_logico' && c.bit === 1);
      if (nodoOn) {
        const testigo = this.seres.find((s) => Math.hypot(s.x - nodoOn.x, s.z - nodoOn.z) < 9);
        if (testigo) testigo.logro += 0.25;
      }
    }

    // Reto del templo
    this.templo.cambiaEn -= dt;
    if (this.templo.cambiaEn <= 0) this.templo = nuevoReto(this.templo.aciertos, this.templo.intentos);

    // Regeneración con escasez real: las bayas silvestres se agotan si hay muchos recolectores o en invierno
    const factorEst = this.estacion === 'invierno' ? 0.28 : this.estacion === 'primavera' ? 1.15 : 0.78;
    const presionPob = Math.max(0.45, 1 - Math.max(0, this.seres.length - 10) * 0.035);
    for (let i = this.porVolver.length - 1; i >= 0; i--) {
      const r = this.porVolver[i];
      if (this.t >= r.cuando) {
        this.porVolver.splice(i, 1);
        const esSilvestre = r.tipo === 'baya_roja' || r.tipo === 'fruto_azul' || r.tipo === 'nuez';
        const prob = esSilvestre ? factorEst * presionPob : Math.min(1, factorEst + 0.15);
        if (azar() < prob) this.poner(r.tipo, r.b);
        else r.cuando = this.t + 16;
      }
    }

    // Ondas de señal
    for (let i = this.senales.length - 1; i >= 0; i--) {
      const sn = this.senales[i];
      sn.vida += dt;
      if (sn.vida >= sn.maxVida) this.senales.splice(i, 1);
    }

    // Propagación de incendios en sequía
    this.proxPropagacion -= dt;
    if (this.proxPropagacion <= 0) {
      this.proxPropagacion = 5;
      if (this.clima === 'sequia') {
        const fuego = this.cosas.find((o) => o.tipo === 'fuego');
        if (fuego && this.cosas.filter((o) => o.tipo === 'fuego').length < 6) {
          const comb = this.cosas.find((o) => (o.tipo === 'arbusto' || o.tipo === 'rama') && Math.hypot(o.x - fuego.x, o.z - fuego.z) < 5.5);
          if (comb && azar() < 0.35) {
            this.poner('fuego', null, comb.x, comb.z, { temp: 360, combustible: 70 });
            this.quitar(comb);
            this.anotar('clima', 'Incendio propagado por sequía');
          }
        }
      }
    }

    // Apagar fuegos/hornos sin combustible, crecer cultivos y mover fauna
    for (const c of [...this.cosas]) {
      if ((c.tipo === 'fuego' || c.tipo === 'horno') && (c.combustible ?? 0) <= 0) {
        if (c.tipo === 'fuego') this.quitar(c);
        else c.temp = Math.max(tempAmb, c.temp - 8 * dt);
      } else if (c.tipo === 'cultivo') {
        const cercaAgua = esAgua(c.x, c.z) || this.cosas.some((o) => o.tipo === 'pozo' && Math.hypot(o.x - c.x, o.z - c.z) < 9);
        c.humedad = tope((c.humedad ?? 0.6) + ((llueve || cercaAgua) ? 0.03 : this.clima === 'sequia' ? -0.028 : -0.005) * dt, 0.05, 1);
        c.progreso = Math.min(1, (c.progreso ?? 0) + (noche ? 0.008 : 0.022) * (c.humedad ?? 0.6) * (c.nutrientes ?? 0.6) * factorEst * dt);
        c.nivel = c.progreso < 0.4 ? 0 : c.progreso < 0.88 ? 1 : 2;
        if (c.progreso >= 1) {
          const fruto = c.plantaTipo ?? 'baya_roja';
          this.poner(fruto, null, c.x + entre(-1.2, 1.2), c.z + entre(-1.2, 1.2));
          c.nutrientes = Math.max(0.15, (c.nutrientes ?? 0.6) - 0.2);
          c.progreso = 0.22;
          c.nivel = 0;
        }
      } else if (esAnimal(c.tipo)) {
        const v = c.tipo === 'lobo' ? 1.65 : c.domesticado ? 0.7 : 1.05;
        c.dir += entre(-1, 1) * dt * 1.9;
        if (c.tipo === 'lobo') {
          const fuego = this.cosas.find((f) => (f.tipo === 'fuego' || f.tipo === 'horno') && f.temp > 120 && Math.hypot(f.x - c.x, f.z - c.z) < 6.5);
          const ref = this.cosas.find((r) => (r.tipo === 'refugio' || r.tipo === 'muro') && Math.hypot(r.x - c.x, r.z - c.z) < 5);
          const presa = this.seres.find((s) => Math.hypot(s.x - c.x, s.z - c.z) < 7.5 && !this.cosas.some((r) => r.tipo === 'refugio' && Math.hypot(r.x - s.x, r.z - s.z) < 4.5));
          if (fuego) c.dir = Math.atan2(c.x - fuego.x, c.z - fuego.z);
          else if (ref) c.dir = Math.atan2(c.x - ref.x, c.z - ref.z);
          else if (presa) {
            c.dir = Math.atan2(presa.x - c.x, presa.z - c.z);
            if (Math.hypot(presa.x - c.x, presa.z - c.z) < 1.25) {
              presa.salud -= 0.1 * dt;
              presa.logro -= 0.24 * dt;
              presa.causa = 'un lobo';
              this.emitirSenal(presa, 'peligro', 'lobo');
            }
          }
        }
        const B = BIOMAS[c.casa ?? 1];
        c.x += Math.sin(c.dir) * v * dt;
        c.z += Math.cos(c.dir) * v * dt;
        if (c.x < B.x0 + 1 || c.x > B.x1 - 1 || Math.abs(c.z) > 22.5) {
          c.dir += Math.PI;
          c.x = tope(c.x, B.x0 + 1, B.x1 - 1);
          c.z = tope(c.z, -22.5, 22.5);
        }
      }
    }

    // Actualizar cada humano/cavernícola
    const enCueva = (s: Criatura) => Math.hypot(s.x - CUEVA_POS.x, s.z - CUEVA_POS.z) < 4.5;
    for (const s of [...this.seres]) {
      s.edad += dt;
      s.esperaSocial = Math.max(0, s.esperaSocial - dt);
      s.esperaSenal = Math.max(0, s.esperaSenal - dt);
      if (s.senalActiva) {
        s.senalActiva.tiempo -= dt;
        if (s.senalActiva.tiempo <= 0) s.senalActiva = null;
      }
      s.hambre = Math.min(1, s.hambre + (s.montura ? 0.0056 : 0.0072) * dt);

      const protegido =
        enCueva(s) ||
        this.cosas.some((c) => ((c.tipo === 'fuego' || c.tipo === 'horno') && c.temp > 100 || c.tipo === 'refugio') && Math.hypot(c.x - s.x, c.z - s.z) < 4.8);
      const antesFrio = s.frio;
      const b = biomaDe(s.x);
      // El vello cavernícola y la ropa protegen realmente del frío; invierno/nieve/tormenta exigen fuego y refugio
      const aislBio = 1 - s.cuerpo.vello * 0.28 - (s.tieneRopa ? 0.48 : 0);
      const climaFrio =
        (this.estacion === 'invierno' ? 0.014 : 0) +
        (this.clima === 'nieve' ? 0.012 : this.clima === 'tormenta' ? 0.008 : 0);
      const frioBase =
        b === 0
          ? noche ? 0.032 : 0.018
          : b === 2
            ? noche ? -0.008 : -0.025
            : noche ? 0.01 : -0.018;
      const deltaFrio = protegido ? -0.11 : (frioBase + climaFrio) * Math.max(0.24, aislBio);
      s.frio = tope(s.frio + deltaFrio * dt, 0, 1);
      s.logro -= (s.frio - antesFrio) * 0.78 + 0.0042 * dt * (s.hambre > 0.6 ? 3.2 : 1);

      if (s.hambre >= 1) { s.salud -= 0.026 * dt; s.causa = 'hambre'; }
      if (s.frio >= 1) { s.salud -= 0.03 * dt; s.causa = 'frío'; }
      if (s.hambre < 0.5 && s.frio < 0.5) s.salud = Math.min(1, s.salud + 0.01 * dt);
      if (s.salud <= 0) { this.morir(s, s.causa ?? 'heridas'); continue; }
      if (s.edad > 420) { this.morir(s, 'vejez'); continue; }

      if ((s.espera -= dt) <= 0 && s.edad > 34 && s.hambre < 0.48 && s.salud > 0.66 && this.seres.length < this.maxPobAdaptativo) {
        s.espera = 40;
        s.hambre += 0.24;
        s.hijos++;
        this.nacer(s, s.x + entre(-1, 1), s.z + entre(-1, 1));
      }

      if (!s.plan) this.decidir(s);
      const p = s.plan;
      if (!p) continue;
      p.paso += dt;
      const vel = s.montura === 'caballo' ? 5.1 : s.montura === 'cabra' ? 4.2 : 3.0 + s.cuerpo.postura * 0.6;

      if (p.a === 'alejarse' && p.c) {
        const d = Math.atan2(s.x - p.c.x, s.z - p.c.z);
        s.dir = d;
        s.x = tope(s.x + Math.sin(d) * vel * dt, -43, 43);
        s.z = tope(s.z + Math.cos(d) * vel * dt, -22.5, 22.5);
        if (p.paso > 1.5) s.plan = null;
        continue;
      }

      const destino = p.a === 'explorar' ? { x: p.x2 ?? s.x, z: p.z2 ?? s.z } : p.c;
      if (destino) {
        const dx = destino.x - s.x;
        const dz = destino.z - s.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 1.15) {
          s.dir = Math.atan2(dx, dz);
          s.x = tope(s.x + (dx / dist) * vel * dt, -43, 43);
          s.z = tope(s.z + (dz / dist) * vel * dt, -22.5, 22.5);
          if (p.paso > 8.5) s.plan = null;
          continue;
        }
      }

      p.listo = (p.listo ?? 0) + dt;
      if (p.listo > (p.a === 'quedarse' ? 2.4 : 0.5)) {
        this.ejecutar(s, p);
        s.plan = null;
      }
    }

    while (this.seres.length < MIN_POBLACION) this.nacer(this.mejor);

    if (this.t >= this.proxMuestra) {
      this.proxMuestra = this.t + 15;
      const sum = this.resumen();
      this.historia.push({
        t: Math.round(this.t),
        vidaMedia: sum.vidaMedia,
        genMax: sum.genMax,
        vivos: sum.vivos,
        posturaMedia: sum.posturaMedia,
        craneoMedio: sum.craneoMedio,
        velloMedio: sum.velloMedio,
        nhMedia: sum.nhMedia,
        tempMax: Math.round(this.tempMaxHistorica),
        voltajeMax: sum.voltajeTotal,
        bitsActivos: sum.bitsActivos,
      });
      if (this.historia.length > 90) this.historia.shift();
    }
  }

  resumen(): ResumenMundo {
    const prom = (arr: number[]) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0);
    const n = Math.max(1, this.seres.length);
    const linajes = new Set<number>();
    let sp = 0; let sc = 0; let sv = 0; let sm = 0; let snh = 0; let st = 0;
    for (const s of this.seres) {
      linajes.add(s.linaje);
      sp += s.cuerpo.postura;
      sc += s.cuerpo.craneo;
      sv += s.cuerpo.vello;
      sm += s.cuerpo.mandibula;
      snh += s.meta.nhActivas;
      st += s.meta.tasa;
    }
    const tierras = this.cosas.filter((c) => c.tipo === 'tierra' || c.tipo === 'cultivo');
    const nutr = tierras.length ? tierras.reduce((a, c) => a + (c.nutrientes ?? 0.6), 0) / tierras.length : 0.7;
    const tempMaxActiva = this.cosas.reduce((m, c) => Math.max(m, c.temp), 0);
    const hayMetales = this.cosas.some((c) => c.tipo === 'cobre' || c.tipo === 'hierro') || this.seres.some((s) => s.mano === 'cobre' || s.mano === 'hierro');
    const hayAceroOVidrio = this.cosas.some((c) => c.tipo === 'acero' || c.tipo === 'vidrio') || this.seres.some((s) => s.mano === 'acero' || s.mano === 'vidrio');
    const tablillas = this.cosas.filter((c) => c.tipo === 'tablilla').length;
    const nodosLogicos = this.cosas.filter((c) => c.tipo === 'nodo_logico').length;
    const noche = (this.t % 120) > 80;
    const baseTemp = this.estacion === 'invierno' ? 2 : this.estacion === 'verano' ? 28 : this.estacion === 'otono' ? 14 : 19;

    const clas = clasificarEtapaObservada({
      tempMaxHistorica: this.tempMaxHistorica,
      hayCultivos: this.cosas.some((c) => c.tipo === 'cultivo'),
      hayRopa: this.seres.some((s) => s.tieneRopa),
      hayMetales,
      hayAceroOVidrio,
      hayTablillas: tablillas > 0,
      torqueTotal: this.torqueTotal,
      voltajeTotal: this.voltajeTotal,
      nodosLogicos,
      bitsActivos: this.bitsActivos,
      posturaMedia: sp / n,
      hayAutoModRed: Boolean(this.fenomenos.auto_mod),
    });

    return {
      t: this.t,
      noche,
      estacion: this.estacion,
      clima: this.clima,
      temperaturaAmb: noche ? baseTemp - 8 : baseTemp,
      tempMaxActiva: Math.round(tempMaxActiva),
      tempMaxHistorica: Math.round(this.tempMaxHistorica),
      etapaObservada: clas.etapa,
      colorEtapa: clas.color,
      vivos: this.seres.length,
      muertes: this.muertes,
      genMax: this.genMax,
      vidaMedia: prom(this.vidas.slice(-30)),
      fenomenosCount: Object.keys(this.fenomenos).length,
      hornos: this.cosas.filter((c) => c.tipo === 'horno').length,
      refugios: this.cosas.filter((c) => c.tipo === 'refugio').length,
      cultivos: this.cosas.filter((c) => c.tipo === 'cultivo').length,
      tablillas,
      rotores: this.cosas.filter((c) => c.tipo === 'rotor').length,
      generadores: this.cosas.filter((c) => c.tipo === 'generador').length,
      nodosLogicos,
      enlacesLogicos: this.enlacesLogicos,
      torqueTotal: this.torqueTotal,
      voltajeTotal: this.voltajeTotal,
      bitsActivos: this.bitsActivos,
      nutrienteMedio: Number(nutr.toFixed(2)),
      posturaMedia: Number((sp / n).toFixed(2)),
      craneoMedio: Number((sc / n).toFixed(2)),
      velloMedio: Number((sv / n).toFixed(2)),
      mandibulaMedia: Number((sm / n).toFixed(2)),
      senalesTotales: this.senalesTotales,
      intercambios: this.intercambiosTotales,
      conflictos: this.conflictosTotales,
      linajesActivos: linajes.size,
      nhMedia: Number((snh / n).toFixed(1)),
      tasaMedia: Number((st / n).toFixed(4)),
      templo: { ...this.templo },
    };
  }
}
