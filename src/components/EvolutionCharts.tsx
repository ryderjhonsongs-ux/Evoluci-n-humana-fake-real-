// ===== GRÁFICOS DE EVOLUCIÓN BIOLÓGICA, MORFOLÓGICA Y TÉRMICA (SVG ligero) =====

import { MuestraEvolucion } from '../sim/types';

interface EvolutionChartsProps {
  vidas: number[];
  historia: MuestraEvolucion[];
}

export function EvolutionCharts({ vidas, historia }: EvolutionChartsProps) {
  const prom = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);

  const barras: number[] = [];
  for (let i = 0; i + 10 <= vidas.length; i += 10) barras.push(prom(vidas.slice(i, i + 10)));
  const maxBarra = Math.max(10, ...barras);

  const w = 320;
  const h = 76;

  const serie = (fn: (m: MuestraEvolucion) => number) =>
    historia
      .map((m, i) => {
        const x = historia.length > 1 ? (i / (historia.length - 1)) * w : w / 2;
        const y = h - fn(m) * (h - 12) - 6;
        return `${x.toFixed(1)},${Math.max(4, Math.min(h - 4, y)).toFixed(1)}`;
      })
      .join(' ');

  const puntosPostura = serie((m) => m.posturaMedia);
  const puntosCraneo = serie((m) => m.craneoMedio);
  const puntosVello = serie((m) => m.velloMedio);
  const puntosNh = serie((m) => (m.nhMedia - 10) / 14);
  const maxTemp = Math.max(200, ...historia.map((m) => m.tempMax));
  const puntosTemp = serie((m) => m.tempMax / maxTemp);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
      <div className="border border-white/10 rounded-lg p-3 bg-[#161c26]">
        <div className="flex items-baseline justify-between mb-2">
          <span className="font-medium text-slate-200">Vida media (c/10 muertes)</span>
          <span className="font-mono tabular-nums text-amber-300">
            Últ. 30: {prom(vidas.slice(-30))} s
          </span>
        </div>
        {barras.length === 0 ? (
          <p className="text-slate-400 py-5">
            Se necesitan 10 muertes para trazar la tendencia ({vidas.length}/10).
          </p>
        ) : (
          <div className="flex items-end gap-1 h-20 pt-2">
            {barras.map((val, idx) => (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center justify-end h-full"
                title={`Bloque ${idx + 1}: ${val} s`}
              >
                <div
                  className="w-full rounded-t bg-sky-500/85"
                  style={{ height: `${Math.max(6, (val / maxBarra) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border border-white/10 rounded-lg p-3 bg-[#161c26]">
        <div className="flex items-baseline justify-between mb-2 gap-1">
          <span className="font-medium text-slate-200">Evolución física</span>
          <span className="font-mono text-[10px] text-slate-400">
            <span className="text-sky-300">Post</span> · <span className="text-violet-300">Crán</span> ·{' '}
            <span className="text-amber-500">Vello</span>
          </span>
        </div>
        {historia.length < 2 ? (
          <p className="text-slate-400 py-5">Recolectando muestras cada 15 s…</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20 overflow-visible">
            <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={puntosPostura} />
            <polyline fill="none" stroke="#a78bfa" strokeWidth="2" points={puntosCraneo} />
            <polyline fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="4 2" points={puntosVello} />
          </svg>
        )}
      </div>

      <div className="border border-white/10 rounded-lg p-3 bg-[#161c26]">
        <div className="flex items-baseline justify-between mb-2 gap-1">
          <span className="font-medium text-slate-200">Cerebro y T° récord</span>
          <span className="font-mono text-[10px] text-slate-400">
            <span className="text-emerald-300">Neur</span> · <span className="text-orange-300">{Math.round(maxTemp)}°C</span>
          </span>
        </div>
        {historia.length < 2 ? (
          <p className="text-slate-400 py-5">Recolectando muestras cada 15 s…</p>
        ) : (
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20 overflow-visible">
            <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <polyline fill="none" stroke="#34d399" strokeWidth="2" points={puntosNh} />
            <polyline fill="none" stroke="#fb923c" strokeWidth="2" points={puntosTemp} />
          </svg>
        )}
      </div>
    </div>
  );
}
