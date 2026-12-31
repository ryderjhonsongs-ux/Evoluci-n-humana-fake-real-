// ===== PANELES EMERGENTES: FÍSICA REAL, TABLILLAS CULTURALES Y CIRCUITOS LÓGICOS =====

import { Cosa, FenomenoObservado, ResumenMundo, TIPOS } from '../sim/types';

function formatearTiempo(t: number) {
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
}

export function FisicaPanel({
  resumen,
  fenomenos,
}: {
  resumen: ResumenMundo;
  fenomenos: Record<string, FenomenoObservado>;
}) {
  const lista = Object.values(fenomenos).sort((a, b) => a.t - b.t);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 font-mono tabular-nums text-[11px]">
        <Celda label="T° máxima activa" value={`${resumen.tempMaxActiva} °C`} color="text-orange-300" />
        <Celda label="T° récord histórico" value={`${resumen.tempMaxHistorica} °C`} color="text-amber-300" />
        <Celda label="Hornos / Refugios" value={`${resumen.hornos} / ${resumen.refugios}`} color="text-slate-100" />
        <Celda label="Cultivos (nutr.)" value={`${resumen.cultivos} (${Math.round(resumen.nutrienteMedio * 100)}%)`} color="text-emerald-300" />
        <Celda label="Torque / Rotores" value={`${resumen.torqueTotal.toFixed(2)} (${resumen.rotores})`} color="text-cyan-300" />
        <Celda label="Voltaje / Gen." value={`${resumen.voltajeTotal.toFixed(2)} (${resumen.generadores})`} color="text-sky-300" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-[#161c26] border border-white/10 rounded-md px-3 py-2">
        <MorfBarra label="Postura erguida" valor={resumen.posturaMedia} color="#38bdf8" />
        <MorfBarra label="Capacidad craneal" valor={resumen.craneoMedio} color="#a78bfa" />
        <MorfBarra label="Vello corporal" valor={resumen.velloMedio} color="#a16207" />
        <MorfBarra label="Mandíbula / ceño" valor={resumen.mandibulaMedia} color="#d97706" />
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="font-medium text-slate-200">Fenómenos físicos observados ({lista.length})</span>
          <span className="text-[11px] text-slate-400">Sin guion: registrados solo al ocurrir por leyes físicas</span>
        </div>
        {lista.length === 0 ? (
          <p className="text-slate-400 py-3">
            Aún no ha ocurrido ninguna transformación crítica (ignición, cocción, horno, fundición, tablilla o circuito).
          </p>
        ) : (
          <div className="divide-y divide-white/6 max-h-36 overflow-y-auto bg-[#161c26] border border-white/10 rounded-md px-2.5">
            {lista.map((f) => (
              <div key={f.clave} className="py-1.5 flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                <span className="text-amber-200">{f.texto}</span>
                <span className="font-mono tabular-nums text-slate-400 shrink-0">
                  {f.temp ? `${Math.round(f.temp)} °C · ` : ''}
                  {f.por} (Gen {f.gen}) · {formatearTiempo(f.t)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TablillasPanel({ cosas }: { cosas: Cosa[] }) {
  const tablillas = cosas.filter((c) => c.tipo === 'tablilla');

  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-baseline justify-between">
        <span className="font-medium text-slate-200">Biblioteca física de tablillas ({tablillas.length})</span>
        <span className="text-[11px] text-slate-400">
          Cada tablilla almacena tuplas neuronales reales y opiniones grabadas por un humanoide
        </span>
      </div>

      {tablillas.length === 0 ? (
        <p className="text-slate-400 py-4">
          Ningún humanoide ha grabado conocimiento en piedra o arcilla todavía. Al usar «escribir» grabarán recuerdos reales que otros podrán «leer».
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {tablillas.map((tb) => {
            const ops = Object.entries(tb.opiniones ?? {});
            return (
              <div key={tb.id} className="bg-[#161c26] border border-amber-400/20 rounded-md p-2.5 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium text-amber-200">Tablilla #{tb.id}</span>
                  <span className="font-mono tabular-nums text-[10px] text-slate-400">
                    Autor: {tb.creador ?? 'desconocido'}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-[11px] text-slate-300">
                  Memorias MLP: <span className="text-sky-300">{tb.memorias?.length ?? 0}</span>
                  {' · '}Opiniones: <span className="text-emerald-300">{ops.length}</span>
                </div>
                {ops.length > 0 && (
                  <div className="text-[11px] text-slate-300 leading-relaxed max-h-16 overflow-y-auto">
                    {ops.slice(0, 6).map(([mat, val]) => (
                      <span key={mat} className="mr-2 whitespace-nowrap">
                        <span className={val > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                          {val > 0 ? '+' : '−'}
                        </span>
                        {TIPOS[mat]?.nombre ?? mat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CircuitosPanel({ cosas, resumen }: { cosas: Cosa[]; resumen: ResumenMundo }) {
  const nodos = cosas.filter((c) => c.tipo === 'nodo_logico');
  const gens = cosas.filter((c) => c.tipo === 'generador');
  const rotores = cosas.filter((c) => c.tipo === 'rotor');

  return (
    <div className="space-y-2.5 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums text-[11px]">
        <Celda label="Rotores (torque)" value={`${rotores.length} (${resumen.torqueTotal.toFixed(2)})`} color="text-cyan-300" />
        <Celda label="Generadores (V)" value={`${gens.length} (${resumen.voltajeTotal.toFixed(2)} V)`} color="text-sky-300" />
        <Celda label="Nodos / Enlaces" value={`${nodos.length} / ${resumen.enlacesLogicos}`} color="text-teal-300" />
        <Celda label="Bits en 1" value={resumen.bitsActivos} color="text-emerald-300" />
      </div>

      {nodos.length === 0 ? (
        <p className="text-slate-400 py-4">
          Aún no hay nodos lógicos físicos cableados. La red booleana (AND / OR / NOT / MEM) se forma cuando una criatura cablea conductores o cristales.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {nodos.map((nd) => {
            const on = nd.bit === 1;
            return (
              <div
                key={nd.id}
                className={`border rounded-md px-2.5 py-1.5 bg-[#161c26] ${
                  on ? 'border-teal-400/60' : 'border-white/10'
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-mono text-[11px] font-semibold text-slate-100">
                    {nd.compuerta ?? 'MEM'} #{nd.id}
                  </span>
                  <span className={`font-mono tabular-nums text-xs font-bold ${on ? 'text-teal-300' : 'text-slate-500'}`}>
                    {on ? '1' : '0'}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-[10px] text-slate-400 mt-0.5">
                  {(nd.voltaje ?? 0).toFixed(2)} V · {nd.conexiones?.length ?? 0} cables
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Celda({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="bg-[#161c26] border border-white/10 rounded-md px-2.5 py-1.5">
      <div className="text-slate-400 font-sans text-[10px]">{label}</div>
      <div className={`text-sm ${color}`}>{value}</div>
    </div>
  );
}

function MorfBarra({ label, valor, color }: { label: string; valor: number; color: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(valor * 100)));
  return (
    <div>
      <div className="flex justify-between mb-0.5">
        <span className="text-slate-300">{label}</span>
        <span className="font-mono tabular-nums text-slate-200">{pct}%</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-sm overflow-hidden">
        <div className="h-full rounded-sm" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
