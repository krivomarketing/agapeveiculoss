"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CARS } from "@/lib/data";
import { WaLink } from "./wa-link";
import { useApp } from "./app-provider";
import { createHero, loadAssets, renderThumbs, type HeroHandle, type ViewKey } from "@/lib/car-scene";

const COLORS: [string, string][] = [
  ["Branco", "#ffffff"], ["Preto", "#0d0e10"], ["Azul", "#1d3a86"], ["Grafite", "#4a4e55"], ["Vermelho", "#a3161c"],
];
const VIEWS: [ViewKey, string][] = [["front", "Frente"], ["side", "Lado"], ["rear", "Traseira"]];

/* base = celular (texto no fluxo, abaixo do carro); scrolly: = computador (texto sobre a cena) */
const cap =
  "scrolly:absolute scrolly:left-[clamp(20px,7vw,110px)] scrolly:top-[17%] scrolly:max-w-[440px] scrolly:pointer-events-none scrolly:opacity-0 scrolly:translate-y-5 transition-[opacity,transform] duration-[600ms] ease-soft [text-shadow:0_1px_18px_#0008]";
const capOn = "scrolly:!pointer-events-auto scrolly:!translate-y-0 scrolly:!opacity-100";
const capMore = `hidden scrolly:block ${cap}`;
const capH = "mb-3 text-[clamp(32px,4.6vw,60px)] font-extralight";
const capP = "mb-6 max-w-[360px] text-[17px] font-light";
const tool =
  "pill border-[#fff6] bg-[#0a1536aa] text-white aria-pressed:!border-[#fff6] aria-pressed:!bg-white aria-pressed:!text-navy";

export function Hero() {
  const { setShots } = useApp();
  const stage = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const handle = useRef<HeroHandle | null>(null);

  const [chapter, setChapter] = useState(0);
  const [view, setView] = useState<ViewKey | null>(null);
  const [lights, setLights] = useState(false);
  const [color, setColor] = useState(0);
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    let dead = false;
    let h: HeroHandle | null = null;
    loadAssets()
      .then((A) => {
        if (dead) return;
        h = createHero({
          A,
          canvas: canvas.current!,
          stage: stage.current!,
          top: top.current!,
          photo: photo.current!,
          shade: shade.current!,
          bar: bar.current!,
          onChapter: (i) => { setChapter(i); setView(null); },
        });
        handle.current = h;
        setShots(renderThumbs(A, CARS));
      })
      .catch((e) => { console.error(e); if (!dead) setNoGL(true); });
    return () => { dead = true; h?.dispose(); handle.current = null; };
  }, [setShots]);

  const pickView = (v: ViewKey) => { setView(v); handle.current?.setView(v); };
  const toggleLights = () => { const n = !lights; setLights(n); handle.current?.setLights(n); };
  const pickColor = (i: number) => { setColor(i); handle.current?.setColor(COLORS[i][1]); };

  return (
    <section id="topo" ref={top} className="relative bg-deep p-0 text-white scrolly:h-[400vh]">
      <div
        ref={stage}
        className={`flex h-svh min-h-[520px] flex-col overflow-hidden pt-[72px] transition-[filter] duration-500 land:grid land:min-h-0 land:grid-cols-[1.25fr_1fr] land:grid-rows-[1fr_auto] scrolly:sticky scrolly:top-0 scrolly:block scrolly:pt-0 ${noGL ? "nogl" : ""} ${lights ? "brightness-[.88]" : ""}`}
        style={{
          background:
            "radial-gradient(48% 20% at 62% 66%,#3552a666,#0000),linear-gradient(#070e26 0,#0f1d4a 62%,#0a1536 66%,#050a1c 100%)",
        }}
      >
        {/* área do carro: no celular ocupa o que sobra da tela, sem texto por cima */}
        <div className="relative min-h-0 flex-1 land:row-span-2 scrolly:absolute scrolly:inset-0">
          <div
            ref={photo}
            role="img"
            aria-label="Fachada da Ágape Veículos"
            className="absolute inset-0 [-webkit-mask:linear-gradient(#000_72%,#0000)] [mask:linear-gradient(#000_72%,#0000)] scrolly:top-[72px] scrolly:[-webkit-mask:none] scrolly:[mask:none]"
          >
            <Image src="/loja.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[center_30%]" />
            <div
              className="absolute inset-0 hidden scrolly:block"
              style={{
                background:
                  "radial-gradient(52% 58% at 6% 76%,#0a1536f5 45%,#0a153600),linear-gradient(#0a153600 55%,#0a153699),linear-gradient(90deg,#0a1536cc,#0a153600 42%)",
              }}
            />
          </div>
          <canvas ref={canvas} aria-label="Carro em 3D. Arraste para girar." className="absolute inset-x-0 top-0 h-[calc(100%-28px)] w-full scrolly:h-full cursor-grab touch-pan-y active:cursor-grabbing" />
          <div
            ref={shade}
            className="pointer-events-none absolute inset-0 hidden [background:linear-gradient(90deg,#0a1536d9,#0a153600_54%),linear-gradient(#0a153600_55%,#0a1536e6)] scrolly:block"
          />
          <p className={`pointer-events-none absolute inset-x-0 bottom-1.5 text-center text-[11px] uppercase tracking-[.14em] opacity-70 [text-shadow:0_1px_8px_#000] scrolly:hidden ${noGL ? "hidden" : ""}`}>
            ‹ Arraste para girar 360° ›
          </p>
        </div>

        <div className={`${cap} scrolly:!bottom-[100px] scrolly:!top-auto px-5 pt-4 text-center land:self-end land:pr-6 scrolly:px-0 scrolly:pt-0 scrolly:text-left ${chapter === 0 ? capOn : ""}`}>
          <h1 className="mb-2 text-balance text-[clamp(23px,6.6vw,32px)] font-light scrolly:mb-3 scrolly:text-[clamp(28px,2.9vw,40px)]">Escolha o seu e venha ver de perto</h1>
          <p className="mb-4 text-[14px] font-light opacity-80 scrolly:mb-6 scrolly:max-w-[360px] scrolly:text-[17px] scrolly:opacity-100">Compra, venda, troca e financiamento.</p>
          <a className="btn w-full max-w-[360px] scrolly:w-auto" href="#estoque">Ver estoque</a>
        </div>
        <div className={`${capMore} ${chapter === 1 ? capOn : ""}`}>
          <h3 className={capH}>Olhe de perto</h3>
          <p className={capP}>Gire o carro, mude o ângulo e acenda os faróis.</p>
          <WaLink className="btn" msg="Olá! Quero agendar uma visita para ver o carro de perto.">Agendar visita</WaLink>
        </div>
        <div className={`${capMore} ${chapter === 2 ? capOn : ""}`}>
          <h3 className={capH}>Cabe o que você leva?</h3>
          <p className={capP}>Diga o que precisa carregar e a gente indica o carro.</p>
          <WaLink className="btn" msg="Olá! Preciso de um carro com bom porta-malas. Podem me indicar?">Pedir indicação</WaLink>
        </div>
        <div className={`${capMore} ${chapter === 3 ? capOn : ""}`}>
          <h3 className={capH}>Agora é com você</h3>
          <p className={capP}>Escolha no estoque, simule a parcela e chame com o carro já selecionado.</p>
          <a className="btn" href="#estoque">Escolher meu carro</a>
        </div>

        <div className={`absolute right-[22px] top-20 hidden text-right text-xs uppercase tracking-[.1em] opacity-85 [text-shadow:0_1px_8px_#000] ${noGL ? "" : "scrolly:block"}`}>
          Arraste para girar
        </div>
        <div className="absolute right-[22px] top-[100px] hidden text-[11px] opacity-75 [text-shadow:0_1px_8px_#000] scrolly:block">
          Carros e preços de exemplo
        </div>
        <a href="#estoque" className="absolute bottom-20 right-[22px] hidden text-xs uppercase tracking-[.1em] underline-offset-[5px] scrolly:block">
          Pular para o estoque
        </a>

        <div
          role="group"
          aria-label="Controles do carro"
          className={`flex items-center justify-center gap-3 px-3 pb-[max(18px,env(safe-area-inset-bottom))] pt-4 land:col-start-2 scrolly:absolute scrolly:bottom-[22px] scrolly:left-1/2 scrolly:w-max scrolly:max-w-[94vw] scrolly:-translate-x-1/2 scrolly:flex-wrap scrolly:gap-2 scrolly:p-0 ${noGL ? "hidden" : ""}`}
        >
          {VIEWS.map(([k, label]) => (
            <button key={k} className={`${tool} hidden scrolly:block`} aria-pressed={view === k} onClick={() => pickView(k)}>{label}</button>
          ))}
          <span className="flex gap-2.5 scrolly:order-1 scrolly:gap-2">
            {COLORS.map(([name, hex], i) => (
              <button
                key={hex}
                className="size-8 rounded-full border-2 border-[#fff5] aria-pressed:border-white aria-pressed:shadow-[inset_0_0_0_2px_#000] scrolly:size-7"
                style={{ background: hex }}
                aria-label={`Cor ${name}`}
                aria-pressed={color === i}
                onClick={() => pickColor(i)}
              />
            ))}
          </span>
          <button className={tool} aria-pressed={lights} onClick={toggleLights}>Faróis</button>
        </div>
        <div ref={bar} className="absolute bottom-0 left-0 hidden h-[3px] w-0 bg-warm scrolly:block" />
      </div>
    </section>
  );
}
