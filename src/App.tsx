// ===== INTERFAZ PRINCIPAL: VIDA ARTIFICIAL CON FÍSICA REAL (CERO GUION) =====

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Pause,
  Play,
  RotateCcw,
  Target,
  Upload,
} from 'lucide-react';
import { CircuitosPanel, FisicaPanel, TablillasPanel } from './components/EmergentPanels';
import { EvolutionCharts } from './components/EvolutionCharts';
import { WorldViewport } from './scene/WorldViewport';
import {
  ACCIONES,
  Criatura,
  EventoMundo,
  MundoGuardado,
  ResumenMundo,
  TipoEvento,
  TIPOS,
} from './sim/types';
import { Mundo, pensar } from './sim/world';

const STORAGE_KEY = 'vida-fisica-emergente-v4';

type Pestana = 'diario' | 'ser' | 'fisica' | 'tablillas' | 'circuitos' | 'evo';

const SIMBOLO_TEMPLO = ['A (Rojo)', 'B (Azul)', 'C (Oro)'];

const ETIQUETA_ESTACION: Record<string, string> = {
  primavera: 'Primavera',
  verano: 'Verano',
  otono: 'Otoño',
  invierno: 'Invierno',
};

const ETIQUETA_CLIMA: Record<string, string> = {
  despejado: 'Despejado',
  lluvia: 'Lluvia',
  nieve: 'Nevada',
  sequia: 'Sequía',
  tormenta: 'Tormenta',
};

const CLASE_EVENTO: Record<TipoEvento, string> = {
  fisica: 'text-orange-300 font-medium',
  circuito: 'text-teal-300 font-medium',
  muere: 'text-rose-300',
  aprende: 'text-sky-300',
  nace: 'text-emerald-300',
  come: 'text-slate-200',
  hace: 'text-slate-100',
  social: 'text-cyan-300',
  senal: 'text-indigo-300',
  templo: 'text-violet-300',
  clima: 'text-blue-200',
};

const FILTROS: Array<{ id: '' | TipoEvento; label: string }> = [
  { id: '', label: 'Todo' },
  { id: 'fisica', label: 'Física' },
  { id: 'circuito', label: 'Circuito' },
  { id: 'aprende', label: 'Aprende' },
  { id: 'hace', label: 'Hace' },
  { id: 'social', label: 'Social' },
  { id: 'templo', label: 'Templo' },
  { id: 'clima', label: 'Clima' },
  { id: 'nace', label: 'Nace' },
  { id: 'muere', label: 'Muere' },
];

const formatearHora = (t: number) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function cargarGuardadoLocal(): Partial<MundoGuardado> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<MundoGuardado>) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const mundoRef = useRef<Mundo>(null as unknown as Mundo);
  if (!mundoRef.current) {
    mundoRef.current = new Mundo(cargarGuardadoLocal());
  }

  const [vel, setVel] = useState(1);
  const velRef = useRef(1);
  velRef.current = vel;

  const [elegido, setElegido] = useState<number | null>(null);
  const elegidoRef = useRef<number | null>(null);
  elegidoRef.current = elegido;

  const [seguir, setSeguir] = useState(false);
  const seguirRef = useRef(false);
  seguirRef.current = seguir;

  const [eco, setEco] = useState(false);
  const ecoRef = useRef(false);
  ecoRef.current = eco;

  const [pest, setPest] = useState<Pestana>('diario');
  const [filtro, setFiltro] = useState<'' | TipoEvento>('');
  const [panelAbierto, setPanelAbierto] = useState(true);
  const panelAbiertoRef = useRef(true);
  panelAbiertoRef.current = panelAbierto;
  const [confirmReset, setConfirmReset] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [, setTickUI] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const mostrarAviso = useCallback((msg: string) => {
    setAviso(msg);
    window.setTimeout(() => setAviso((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const syncUI = useCallback(() => {
    setTickUI((n) => (n + 1) % 100000);
  }, []);

  useEffect(() => {
    const guardarLocal = () => {
      try {
        const snap = mundoRef.current.guardar(false);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
      } catch {
        // cuota excedida
      }
    };
    const timer = window.setInterval(guardarLocal, 12000);
    window.addEventListener('pagehide', guardarLocal);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', guardarLocal);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') setPanelAbierto((v) => !v);
      else if (e.key === ' ') {
        e.preventDefault();
        setVel((v) => (v === 0 ? 1 : 0));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const seleccionarCriatura = useCallback((id: number) => {
    setElegido(id);
    setPest('ser');
    setPanelAbierto(true);
    setTickUI((n) => n + 1);
  }, []);

  const exportarJSON = () => {
    try {
      const data = JSON.stringify(mundoRef.current.guardar(true));
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vida-fisica-gen${mundoRef.current.genMax}.json`;
      a.click();
      URL.revokeObjectURL(url);
      mostrarAviso('Mundo exportado a JSON');
    } catch {
      mostrarAviso('No se pudo exportar');
    }
  };

  const importarJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<MundoGuardado>;
        mundoRef.current = new Mundo(parsed);
        setElegido(null);
        setSeguir(false);
        syncUI();
        mostrarAviso('Mundo y física cargados');
      } catch {
        mostrarAviso('Archivo JSON inválido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const reiniciarMundo = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3200);
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignorar
    }
    mundoRef.current = new Mundo(null);
    setElegido(null);
    setSeguir(false);
    setConfirmReset(false);
    syncUI();
    mostrarAviso('Mundo reiniciado desde cavernícolas');
  };

  const mundo = mundoRef.current;
  const resumen: ResumenMundo = mundo.resumen();
  const sel: Criatura | undefined = elegido !== null ? mundo.seres.find((s) => s.id === elegido) : undefined;
  const eventosFiltrados: EventoMundo[] = mundo.eventos
    .filter((e) => !filtro || e.tipo === filtro)
    .slice(-70)
    .reverse();

  const creenciasComer = (() => {
    if (!sel) return [];
    const idxComer = ACCIONES.indexOf('comer');
    return Object.keys(TIPOS)
      .filter((k) => !TIPOS[k].fijo && !k.includes('+'))
      .slice(0, 14)
      .map((k) => {
        const x = mundo.entrada(sel, {
          id: -1,
          tipo: k,
          x: sel.x,
          z: sel.z,
          vida: 1,
          dir: 0,
          dura: 0,
          temp: resumen.temperaturaAmb,
        });
        const q = pensar(sel.red, x, sel.meta.nhActivas).q[idxComer];
        return { k, nombre: TIPOS[k].nombre, q, op: sel.opinion[k], orig: sel.opinionOrigen[k] };
      })
      .sort((a, b) => b.q - a.q);
  })();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0c1118] text-slate-100 select-none">
      <WorldViewport
        mundoRef={mundoRef}
        velRef={velRef}
        elegidoRef={elegidoRef}
        seguirRef={seguirRef}
        ecoRef={ecoRef}
        panelAbiertoRef={panelAbiertoRef}
        onSelect={seleccionarCriatura}
        onSyncUI={syncUI}
      />

      {/* Barra superior: solo métricas físicas reales y estado observado */}
      <header className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto bg-[#0e141d]/92 border border-white/12 rounded-lg px-3.5 py-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="font-semibold text-sm tracking-tight" style={{ color: resumen.colorEtapa }}>
            {resumen.etapaObservada}
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-200">
            {formatearHora(resumen.t)} {resumen.noche ? 'Noche' : 'Día'}
          </span>
          <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-slate-300 hidden sm:inline">
            {ETIQUETA_ESTACION[resumen.estacion]} · {ETIQUETA_CLIMA[resumen.clima]} ({resumen.temperaturaAmb} °C)
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-emerald-300">Vivos {resumen.vivos}</span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-sky-300">Gen {resumen.genMax}</span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-orange-300">T° {resumen.tempMaxHistorica}°C</span>
          <span className="text-slate-600 hidden md:inline" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-cyan-300 hidden md:inline">
            {resumen.voltajeTotal.toFixed(1)} V · {resumen.bitsActivos} bits
          </span>
          <span className="text-slate-600 hidden lg:inline" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-violet-300 hidden lg:inline">
            Postura {Math.round(resumen.posturaMedia * 100)}%
          </span>
        </div>

        <div className="pointer-events-auto hidden xl:flex items-center gap-2 bg-[#0e141d]/88 border border-white/12 rounded-lg px-3 py-2 text-[11px] text-slate-300">
          <span>Izq: Nieve y Menas</span>
          <span className="text-slate-600">·</span>
          <span>Centro: Río y Arcilla</span>
          <span className="text-slate-600">·</span>
          <span>Der: Silicio y Templo</span>
        </div>
      </header>

      {aviso && (
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-[#182230]/95 border border-sky-400/40 rounded-md px-3 py-1.5 text-xs text-sky-100">
          {aviso}
        </div>
      )}

      {/* Dock inferior plegable */}
      <section className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(97vw,1120px)] flex flex-col items-center">
        <button
          onClick={() => setPanelAbierto((v) => !v)}
          className="mb-1 flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#0e141d]/92 border border-white/15 border-b-0 text-[11px] font-medium text-slate-200 hover:bg-[#1a2433] transition-colors cursor-pointer"
        >
          {panelAbierto ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{panelAbierto ? 'Ocultar panel' : 'Mostrar panel'}</span>
        </button>

        <div className="w-full bg-[#0e141d]/95 border border-white/14 rounded-xl overflow-hidden shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 px-2.5 py-1.5 border-b border-white/10">
            <nav className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  ['diario', 'Diario'],
                  ['ser', 'Humanoide'],
                  ['fisica', 'Física'],
                  ['tablillas', 'Tablillas'],
                  ['circuitos', 'Circuitos'],
                  ['evo', 'Evolución'],
                ] as Array<[Pestana, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    setPest(id);
                    setPanelAbierto(true);
                  }}
                  className={`px-2 py-1 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    pest === id ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                onClick={() => setVel((v) => (v === 0 ? 1 : 0))}
                className={`px-2 py-1 rounded-md text-xs flex items-center shrink-0 cursor-pointer ${
                  vel === 0 ? 'bg-amber-600 text-white' : 'bg-white/8 text-slate-200 hover:bg-white/15'
                }`}
                title="Pausa / Reanudar (Espacio)"
              >
                {vel === 0 ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              {[1, 5, 25, 100, 500, 1000].map((v) => (
                <button
                  key={v}
                  onClick={() => setVel(v)}
                  className={`px-2 py-1 rounded-md font-mono text-[11px] sm:text-xs tabular-nums shrink-0 cursor-pointer ${
                    vel === v
                      ? v >= 500
                        ? 'bg-violet-600 text-white'
                        : 'bg-sky-600 text-white'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                  title={v >= 500 ? 'Modo turbo headless (pausa el dibujo 3D continuo para acelerar generaciones)' : `Velocidad ×${v}`}
                >
                  ×{v}
                </button>
              ))}
              <button
                onClick={() => setSeguir((s) => !s)}
                className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  seguir ? 'bg-sky-600 text-white' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                }`}
                title="Seguir al humanoide seleccionado"
              >
                <Target className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Seguir</span>
              </button>
              <button
                onClick={() => setEco((x) => !x)}
                className={`px-2 py-1 rounded-md text-[11px] sm:text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  eco ? 'bg-emerald-700 text-white' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                }`}
                title="Modo bajo consumo adaptativo (reduce población y presupuesto de CPU para móviles lentos)"
              >
                Eco
              </button>
              <button
                onClick={exportarJSON}
                className="px-2 py-1 rounded-md bg-white/8 text-slate-300 hover:bg-white/15 shrink-0 cursor-pointer"
                title="Guardar JSON"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-1 rounded-md bg-white/8 text-slate-300 hover:bg-white/15 shrink-0 cursor-pointer"
                title="Cargar JSON"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input ref={fileInputRef} type="file" accept="application/json" onChange={importarJSON} className="hidden" />
              <button
                onClick={reiniciarMundo}
                className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  confirmReset
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/8 text-slate-300 hover:bg-rose-900/60 hover:text-rose-200'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{confirmReset ? '¿Seguro?' : 'Reiniciar'}</span>
              </button>
            </div>
          </div>

          {panelAbierto && (
            <div className="max-h-[29vh] sm:max-h-[255px] overflow-y-auto px-3 py-2 text-xs">
              {pest === 'diario' && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1 pb-1">
                    {FILTROS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFiltro(f.id)}
                        className={`px-2 py-1 rounded text-[11px] whitespace-nowrap cursor-pointer ${
                          filtro === f.id ? 'bg-white/20 text-white font-medium' : 'text-slate-400 hover:bg-white/8 hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {eventosFiltrados.length === 0 ? (
                    <p className="text-slate-400 py-4">Aún no hay eventos para este filtro.</p>
                  ) : (
                    <div className="divide-y divide-white/6">
                      {eventosFiltrados.map((e, idx) => (
                        <button
                          key={`${e.t}-${idx}`}
                          onClick={() => {
                            if (e.id && mundo.seres.some((s) => s.id === e.id)) seleccionarCriatura(e.id);
                          }}
                          className={`w-full text-left py-1.5 flex items-baseline gap-2.5 hover:bg-white/5 px-1 rounded ${
                            e.id && mundo.seres.some((s) => s.id === e.id) ? 'cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                            {formatearHora(e.t)}
                          </span>
                          <span className={CLASE_EVENTO[e.tipo]}>{e.texto}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {pest === 'ser' && (
                <div>
                  {!sel ? (
                    <p className="text-slate-400 py-4">
                      {elegido !== null
                        ? 'Este humanoide murió. Toca otro en el mundo o desde el Diario.'
                        : 'Toca un cavernícola o humanoide en el mundo 3D para inspeccionar su cuerpo evolutivo, red neuronal y opiniones.'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-semibold text-white">{sel.nombre}</span>
                          <span className="text-slate-400 font-mono tabular-nums text-[11px]">
                            Gen {sel.gen} · Linaje #{sel.linaje}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {Math.round(sel.edad)} s · Hijos {sel.hijos} · Ahora: <span className="text-white">{sel.haciendo}</span>
                          <br />
                          Mano: <span className="text-amber-200">{sel.mano ? TIPOS[sel.mano]?.nombre ?? sel.mano : 'nada'}</span>
                          {' · '}Montura: <span className="text-cyan-200">{sel.montura ?? 'ninguna'}</span>
                        </p>
                        <div className="space-y-1.5 pt-1">
                          <Barra label="Hambre" valor={sel.hambre} color="#f59e0b" />
                          <Barra label="Frío" valor={sel.frio} color="#38bdf8" />
                          <Barra label="Salud" valor={sel.salud} color="#22c55e" />
                        </div>
                      </div>

                      <div className="space-y-2 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4">
                        <p className="font-medium text-slate-200">Morfología evolutiva</p>
                        <div className="space-y-1">
                          <Barra label="Postura erguida" valor={sel.cuerpo.postura} color="#38bdf8" />
                          <Barra label="Bóveda craneal" valor={sel.cuerpo.craneo} color="#a78bfa" />
                          <Barra label="Vello corporal" valor={sel.cuerpo.vello} color="#a16207" />
                          <Barra label="Mandíbula / ceño" valor={sel.cuerpo.mandibula} color="#d97706" />
                        </div>
                        <p className="font-medium text-slate-200 pt-1">Red y aprendizaje</p>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono tabular-nums text-[11px] text-slate-300">
                          <span>Tasa: {sel.meta.tasa.toFixed(3)}</span>
                          <span>Neuronas: {sel.meta.nhActivas}/22</span>
                          <span>Tablillas leídas: {sel.tablillasLeidas}</span>
                          <span>Circuitos: {sel.circuitosCreados}</span>
                          <span>Ropa: {sel.tieneRopa ? 'Sí' : 'No'}</span>
                          <span>Templo: {sel.aciertosTemplo}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4">
                        <p className="font-medium text-slate-200">Lo que su red cree al comer</p>
                        <div className="max-h-40 overflow-y-auto divide-y divide-white/6">
                          {creenciasComer.map((item) => (
                            <div key={item.k} className="py-1 flex items-baseline justify-between gap-2 text-[11px]">
                              <span className="text-slate-200 truncate">{item.nombre}</span>
                              <span className="font-mono tabular-nums text-slate-400 shrink-0">
                                {item.q.toFixed(2)}{' '}
                                {item.op === 1 ? (
                                  <span className="text-emerald-300">({item.orig === 'propia' ? 'nutre' : item.orig})</span>
                                ) : item.op === -1 ? (
                                  <span className="text-rose-300">({item.orig === 'propia' ? 'daña' : item.orig})</span>
                                ) : (
                                  <span className="text-slate-500">(supos.)</span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-1 border-t border-white/8 text-[10px] text-violet-200/90 flex items-center justify-between">
                          <span>Templo: {resumen.templo.secuencia.map((n) => SIMBOLO_TEMPLO[n]).join(' → ')}</span>
                          <span className="font-mono tabular-nums">{resumen.templo.aciertos}/{resumen.templo.intentos}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {pest === 'fisica' && <FisicaPanel resumen={resumen} fenomenos={mundo.fenomenos} />}
              {pest === 'tablillas' && <TablillasPanel cosas={mundo.cosas} />}
              {pest === 'circuitos' && <CircuitosPanel cosas={mundo.cosas} resumen={resumen} />}
              {pest === 'evo' && <EvolutionCharts vidas={mundo.vidas} historia={mundo.historia} />}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Barra({ label, valor, color }: { label: string; valor: number; color: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(valor * 100)));
  return (
    <div>
      <div className="flex justify-between text-[11px] mb-0.5">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono tabular-nums text-slate-200">{pct}%</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-sm overflow-hidden">
        <div className="h-full rounded-sm" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
