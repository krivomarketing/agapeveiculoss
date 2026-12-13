"use client";

import { useEffect, useRef, useState } from "react";
import { brl, CARS, inst, link } from "@/lib/data";
import { useApp } from "./app-provider";
import { Reveal } from "./reveal";

const label = "mb-2 mt-[22px] block text-xs uppercase tracking-[.1em] opacity-70";

/* anima o valor da parcela de um número ao outro em 400ms */
function useTween(target: number) {
  const [shown, setShown] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    const from = cur.current, t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 400));
      cur.current = from + (target - from) * k;
      setShown(cur.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export function Simulator() {
  const { simCar, setSimCar } = useApp();
  const [pc, setPc] = useState(30);
  const [n, setN] = useState(48);
  const [tradeIn, setTradeIn] = useState(0);

  const c = CARS.find((x) => x.id === simCar)!;
  const d = (c.p * pc) / 100;
  const t = Math.min(tradeIn, c.p - d);
  const f = c.p - d - t;
  const v = inst(f, n);
  const shown = useTween(v);

  return (
    <section id="parcelas" className="bg-navy px-4 py-16 text-white md:px-6 md:py-[72px]">
      <div className="mx-auto max-w-[1180px]">
        <Reveal as="h2" className="mb-7 text-center text-[clamp(26px,3.6vw,40px)]">Quanto fica por mês</Reveal>
        <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-2 md:gap-14">
          <div>
            <label htmlFor="sc" className={label}>Carro</label>
            <select
              id="sc" value={simCar} onChange={(e) => setSimCar(+e.target.value)}
              className="h-12 w-full rounded-none border border-[#5a6a99] bg-navy px-3"
            >
              {CARS.map((x) => <option key={x.id} value={x.id}>{x.n} ({brl(x.p)})</option>)}
            </select>
            <label htmlFor="down" className={label}>Entrada: <b>{pc}% ({brl(d)})</b></label>
            <input type="range" id="down" min={0} max={80} step={5} value={pc} onChange={(e) => setPc(+e.target.value)} className="h-7 w-full accent-white" />
            <label className={label}>Prazo em meses</label>
            <div className="flex flex-wrap gap-2">
              {[24, 36, 48, 60].map((m) => (
                <button
                  key={m} className="pill !border-[#5a6a99] aria-pressed:!border-white aria-pressed:!bg-white aria-pressed:!text-navy"
                  aria-pressed={m === n} onClick={() => setN(m)}
                >{m}</button>
              ))}
            </div>
            <label htmlFor="trade" className={label}>Seu usado na troca (valor que você imagina)</label>
            <input type="range" id="trade" min={0} max={80000} step={2000} value={tradeIn} onChange={(e) => setTradeIn(+e.target.value)} className="h-7 w-full accent-white" />
            <b>{brl(tradeIn)}</b>
          </div>
          <div className="md:border-l md:border-[#34467c] md:pl-12">
            <p>{n} parcelas de aproximadamente</p>
            <p className="text-[clamp(44px,7vw,84px)] font-extralight leading-[1.1] tabular-nums" aria-live="polite">{brl(shown)}</p>
            <div className="mb-2 mt-5 h-1.5 bg-[#34467c]">
              <i className="block h-full bg-warm transition-[width] duration-[400ms] ease-soft" style={{ width: `${(100 * (d + t)) / c.p}%` }} />
            </div>
            <p>Entrada e troca: {brl(d + t)}. A financiar: {brl(f)}.</p>
            <p className="mb-6 mt-3.5 text-[13px] opacity-65">
              Simulação com taxa de exemplo de 1,8% ao mês. A parcela real depende da análise de crédito e do banco.
            </p>
            <a
              className="btn" target="_blank" rel="noopener"
              href={link(`Olá! Simulei o ${c.n} ${c.y}: entrada ${brl(d)}, usado na troca ${brl(t)}, ${n}x de cerca de ${brl(v)}. Podemos conversar?`)}
            >Enviar simulação no WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
