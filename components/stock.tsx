"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { brl, CARS, inst, km, link, norm } from "@/lib/data";
import { useApp } from "./app-provider";
import { Reveal } from "./reveal";

const CATS = ["Todos", "SUV", "Sedã", "Hatch", "Salvos"];

export function Stock() {
  const { favs, toggleFav, shots, setSimCar } = useApp();
  const [q, setQ] = useState("");
  const [max, setMax] = useState(180000);
  const [cat, setCat] = useState("Todos");
  const [openId, setOpenId] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => { if (openId != null && !dlg.current?.open) dlg.current?.showModal(); }, [openId]);

  const words = norm(q).split(/\s+/);
  const list = CARS.filter(
    (c) =>
      (cat === "Todos" || (cat === "Salvos" ? favs.has(c.id) : c.t === cat)) &&
      c.p <= max &&
      words.every((w) => norm(c.n + " " + c.t + " " + c.g).includes(w)),
  );
  const count = (c: string) => (c === "Todos" ? CARS.length : c === "Salvos" ? favs.size : CARS.filter((x) => x.t === c).length);
  const open = CARS.find((c) => c.id === openId);

  const simulate = (id: number) => {
    setSimCar(id);
    document.getElementById("parcelas")?.scrollIntoView();
  };

  return (
    <section id="estoque" className="px-4 py-16 md:px-6 md:py-[72px]">
      <div className="mx-auto max-w-[1180px]">
        <Reveal as="h2" className="mb-7 text-center text-[clamp(26px,3.6vw,40px)]">Explore o estoque</Reveal>

        <div className="mb-[18px] grid grid-cols-1 items-end gap-3.5 bg-white px-[26px] py-[22px] md:grid-cols-[2fr_1.4fr] md:gap-7">
          <div>
            <label htmlFor="q" className="mb-1.5 block text-xs uppercase tracking-[.08em] text-mute">Marca ou modelo</label>
            <input
              type="search" id="q" placeholder="Ex.: SUV turbo" value={q} onChange={(e) => setQ(e.target.value)}
              className="h-11 w-full appearance-none rounded-none border-0 border-b border-navy bg-transparent text-[18px] outline-offset-2"
            />
          </div>
          <div>
            <label htmlFor="max" className="mb-1.5 block text-xs uppercase tracking-[.08em] text-mute">
              Até <b>{brl(max)}</b>
            </label>
            <input
              type="range" id="max" min={60000} max={180000} step={5000} value={max}
              onChange={(e) => setMax(+e.target.value)} className="h-7 w-full accent-navy"
            />
          </div>
        </div>

        <div className="mb-2.5 flex flex-wrap justify-center gap-2">
          {CATS.map((c) => (
            <button key={c} className="pill" aria-pressed={c === cat} onClick={() => setCat(c)}>{c} {count(c)}</button>
          ))}
        </div>
        <p className="mb-[22px] text-center text-sm text-mute" aria-live="polite">{list.length + (list.length === 1 ? " carro" : " carros")}</p>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-[18px]">
          {list.length ? (
            <>
              {list.map((c, i) => (
                <article key={c.id} className="flex animate-card-in flex-col bg-white" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="relative">
                    <button
                      className="group relative block aspect-[16/10] w-full overflow-visible [background:linear-gradient(#fff_55%,#ececec)]"
                      aria-label={`Ampliar ${c.n}`}
                      onClick={() => setOpenId(c.id)}
                    >
                      {c.m ? (
                        <>
                          {shots[c.id] && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={shots[c.id]} alt={`Imagem ilustrativa de ${c.n}`} className="h-full w-full object-cover transition-transform duration-500 ease-soft group-hover:scale-105" />
                          )}
                          <span className="absolute bottom-2.5 left-3 text-[11px] uppercase tracking-[.08em] text-mute">Imagem ilustrativa</span>
                        </>
                      ) : (
                        <em className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy text-xs font-[inherit] not-italic uppercase tracking-[.14em] text-white">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/logo.png" alt="" className="h-auto w-[46%] opacity-55 transition-transform duration-500 ease-soft group-hover:scale-105" />
                          Foto em breve
                        </em>
                      )}
                    </button>
                    <button
                      className={`absolute right-2.5 top-2.5 z-[2] size-[42px] text-[22px] transition-transform duration-200 aria-pressed:scale-[1.2] ${c.m ? "" : "text-white"}`}
                      aria-pressed={favs.has(c.id)}
                      aria-label={`Salvar ${c.n}`}
                      onClick={() => toggleFav(c.id)}
                    >
                      {favs.has(c.id) ? "♥" : "♡"}
                    </button>
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 px-5 pb-5 pt-[18px]">
                    <h3 className="text-xl font-normal">{c.n}</h3>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {[c.y, `${km(c.km)} km`, c.g].map((x) => <i key={x} className="bg-mist px-2.5 py-1 not-italic">{x}</i>)}
                    </div>
                    <p className="text-[26px] font-light">
                      {brl(c.p)}
                      <small className="block text-[13px] text-mute">ou 30% de entrada e 48x de {brl(inst(c.p * 0.7, 48))}*</small>
                    </p>
                    <div className="mt-auto grid grid-cols-2 gap-2">
                      <button className="btn px-2 text-xs hover:!border-navy hover:!bg-navy hover:!text-white" onClick={() => simulate(c.id)}>Simular</button>
                      <a
                        className="btn solid px-2 text-xs" target="_blank" rel="noopener"
                        href={link(`Olá! Tenho interesse no ${c.n} ${c.y}, ${brl(c.p)}. Ainda está disponível?`)}
                      >Tenho interesse</a>
                    </div>
                  </div>
                </article>
              ))}
              <p className="col-span-full text-xs text-mute">*Exemplo com taxa de 1,8% ao mês, sujeito a análise de crédito.</p>
            </>
          ) : (
            <div className="col-span-full p-10 text-center">
              <p>Nenhum carro com esse filtro.</p><br />
              <a className="btn solid" target="_blank" rel="noopener" href={link("Olá! Procuro um carro que não achei no site: ")}>Pedir para a loja procurar</a>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={dlg}
        onClose={() => setOpenId(null)}
        className="m-auto w-[min(560px,94vw)] border-0 bg-white p-0 text-ink backdrop:bg-[#000b]"
      >
        {open && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {shots[open.id] && <img src={shots[open.id]} alt="" className="block w-full" />}
            <div className="p-[22px]">
              <h3 className="mb-2.5">{open.n}</h3>
              <p>{open.y}, {km(open.km)} km, {open.g}</p>
              <p className="my-3 text-[26px] font-light">{brl(open.p)}</p>
              <div className="grid grid-cols-2 gap-2">
                <button className="btn" onClick={() => dlg.current?.close()}>Fechar</button>
                <a className="btn solid" target="_blank" rel="noopener" href={link(`Olá! Quero ver o ${open.n} ${open.y}.`)}>Tenho interesse</a>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
